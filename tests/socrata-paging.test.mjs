import test from "node:test";
import assert from "node:assert/strict";
import {
  createNycSocrataFetch,
  readDobSourceTotals,
  readHpdSummaryTotals,
  RECORD_PAGE_SIZE,
  MAX_HISTORY_OFFSET,
  getHpdPageSourceAvailability,
  getDobPageSourceAvailability,
} from "../src/lib/search/socrata-paging.mjs";

function response(rows, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => rows };
}

test("initial Socrata requests are reduced to the first 25 newest rows per source", async () => {
  const urls = [];
  const paging = createNycSocrataFetch({ fetchImpl: async (input) => { urls.push(new URL(input)); return response([]); } });
  await paging.fetchImpl("https://data.cityofnewyork.us/resource/wvxf-dwi5.json?$where=buildingid%20in%20(123)&$limit=5000", {});
  await paging.fetchImpl("https://data.cityofnewyork.us/resource/855j-jady.json?$limit=750", {});
  const violation = urls[0];
  const safety = urls[1];
  assert.equal(violation.searchParams.get("$limit"), String(RECORD_PAGE_SIZE));
  assert.equal(violation.searchParams.get("$offset"), "0");
  assert.equal(violation.searchParams.get("$order"), "inspectiondate DESC,violationid ASC");
  assert.equal(safety.searchParams.get("$limit"), String(RECORD_PAGE_SIZE));
  assert.equal(safety.searchParams.get("$order"), "violation_issue_date DESC,violation_number ASC");
  assert.equal(paging.capturedRequests.size, 2);
});

test("a page request targets only the requested source and uses stable source-side offset ordering", async () => {
  const urls = [];
  const paging = createNycSocrataFetch({
    mode: "page",
    source: "hpd_violations",
    offset: 75,
    buildingId: "123",
    fetchImpl: async (input) => { urls.push(new URL(input)); return response([]); },
  });
  await paging.fetchImpl("https://data.cityofnewyork.us/resource/wvxf-dwi5.json?$limit=5000&$where=buildingid%20in%20(123)", {});
  await paging.fetchImpl("https://data.cityofnewyork.us/resource/ygpa-z7cr.json?$limit=5000", {});
  assert.equal(urls[0].searchParams.get("$limit"), "25");
  assert.equal(urls[0].searchParams.get("$offset"), "75");
  assert.equal(urls[0].searchParams.get("$order"), "inspectiondate DESC,violationid ASC");
  assert.match(urls[0].searchParams.get("$where") ?? "", /buildingid = 123/);
  assert.equal(urls[1].searchParams.get("$limit"), "0");
  assert.equal(urls[1].searchParams.has("$offset"), false);
  assert.deepEqual([...paging.capturedRequests.keys()], ["wvxf-dwi5"]);
});

test("page offsets are bounded and never accept values past the configured source cap", () => {
  const paging = createNycSocrataFetch({ mode: "page", source: "dob_complaints", offset: MAX_HISTORY_OFFSET + 25, fetchImpl: async () => response([]) });
  assert.equal(paging.offset, 0);
});

test("DOB aggregate totals are counted separately from the 25-row first page", async () => {
  const requestUrls = [];
  const paging = createNycSocrataFetch({ fetchImpl: async (input) => { requestUrls.push(new URL(input)); return response([]); } });
  await paging.fetchImpl("https://data.cityofnewyork.us/resource/eabe-havv.json?$where=bin%20%3D%20%271234567%27&$limit=750", {});
  const totals = await readDobSourceTotals(paging, {
    fetchImpl: async (input) => {
      const url = new URL(input);
      assert.equal(url.searchParams.get("$select"), "count(*) as total");
      assert.equal(url.searchParams.get("$where"), "bin = '1234567'");
      return response([{ total: "1897" }]);
    },
  });
  assert.equal(totals.get("eabe-havv"), 1897);
});

test("HPD grouped aggregates calculate open/hazard counts and distinct complaints", async () => {
  const paging = createNycSocrataFetch({ fetchImpl: async () => response([]) });
  await paging.fetchImpl("https://data.cityofnewyork.us/resource/wvxf-dwi5.json?$where=buildingid%20in%20(123)&$limit=5000", {});
  await paging.fetchImpl("https://data.cityofnewyork.us/resource/ygpa-z7cr.json?$where=building_id%20in%20(123)&$limit=5000", {});
  const totals = await readHpdSummaryTotals(paging, {
    fetchImpl: async (input) => {
      const url = new URL(input);
      if (url.pathname.endsWith("wvxf-dwi5.json")) {
        assert.match(url.searchParams.get("$group") ?? "", /buildingid,violationstatus,class,rentimpairing/);
        return response([
          { buildingid: "123", violationstatus: "Open", class: "B", rentimpairing: "Y", total: "7" },
          { buildingid: "123", violationstatus: "Closed", class: "A", rentimpairing: "N", total: "5" },
        ]);
      }
      assert.match(url.searchParams.get("$group") ?? "", /building_id,complaint_id/);
      return response([
        { building_id: "123", complaint_id: "C-1", problem_count: "3" },
        { building_id: "123", complaint_id: "C-2", problem_count: "1" },
        { building_id: "123", complaint_id: null, problem_count: "2" },
      ]);
    },
  });
  assert.equal(totals.violations.known, true);
  assert.equal(totals.violations.byBuilding.get("123").openViolations, 7);
  assert.equal(totals.violations.byBuilding.get("123").openClassBViolations, 7);
  assert.equal(totals.violations.byBuilding.get("123").openRentImpairingViolations, 7);
  assert.equal(totals.complaints.byBuilding.get("123").complaints, 4);
  assert.equal(totals.complaints.byBuilding.get("123").complaintProblems, 6);
});


test("initial HPD pages fetch 25 rows independently for each matched building", async () => {
  const urls = [];
  const paging = createNycSocrataFetch({
    fetchImpl: async (input) => {
      const url = new URL(input);
      urls.push(url);
      const where = url.searchParams.get("$where") ?? "";
      const id = where.match(/buildingid = (\d+)/)?.[1] ?? "0";
      return response([{ buildingid: id, violationid: `${id}-1` }]);
    },
  });
  const result = await paging.fetchImpl("https://data.cityofnewyork.us/resource/wvxf-dwi5.json?$where=buildingid%20in%20(123,456)&$limit=5000", {});
  assert.deepEqual(urls.map((url) => url.searchParams.get("$where")).sort(), ["buildingid = 123", "buildingid = 456"]);
  assert.deepEqual(await result.json(), [
    { buildingid: "123", violationid: "123-1" },
    { buildingid: "456", violationid: "456-1" },
  ]);
  assert.equal(paging.capturedRequests.get("wvxf-dwi5").searchParams.get("$where"), "buildingid in (123,456)");
});

test("HPD page cap is exactly 50,000 rows including the first page", () => {
  assert.equal(MAX_HISTORY_OFFSET, 49_975);
  assert.equal(createNycSocrataFetch({ mode: "page", offset: 49_975 }).offset, 49_975);
  assert.equal(createNycSocrataFetch({ mode: "page", offset: 50_000 }).offset, 0);
});


test("initial HPD address fallback discovers matched buildings before fetching each page", async () => {
  const urls = [];
  const paging = createNycSocrataFetch({
    fetchImpl: async (input) => {
      const url = new URL(input);
      urls.push(url);
      if (url.searchParams.has("$group")) {
        return response([{ building_id: "321" }, { building_id: "654" }]);
      }
      const where = url.searchParams.get("$where") ?? "";
      const id = where.match(/building_id = (\d+)/)?.[1] ?? "0";
      return response([{ building_id: id, problem_id: `${id}-p1` }]);
    },
  });
  const result = await paging.fetchImpl("https://data.cityofnewyork.us/resource/ygpa-z7cr.json?$where=house_number%20%3D%20%27475%27&$limit=5000", {});
  assert.equal(urls.length, 3);
  assert.equal(urls[0].searchParams.get("$group"), "building_id");
  assert.deepEqual(urls.slice(1).map((url) => url.searchParams.get("$where")).sort(), ["building_id = 321", "building_id = 654"]);
  assert.deepEqual(await result.json(), [
    { building_id: "321", problem_id: "321-p1" },
    { building_id: "654", problem_id: "654-p1" },
  ]);
});


test("lightweight HPD BIN lookup keeps the direct-address fallback discoverable", async () => {
  const urls = [];
  const paging = createNycSocrataFetch({
    mode: "lookup",
    fetchImpl: async (input) => {
      const url = new URL(input);
      urls.push(url);
      if (url.searchParams.has("$group")) return response([{ buildingid: "777" }]);
      return response([{ buildingid: "777", violationid: "v-1" }]);
    },
  });
  const result = await paging.fetchImpl("https://data.cityofnewyork.us/resource/wvxf-dwi5.json?$where=house_number%20%3D%20%27475%27&$limit=5000", {});
  assert.equal(urls.length, 2);
  assert.equal(urls[0].searchParams.get("$group"), "buildingid");
  assert.equal(urls[1].searchParams.get("$where"), "buildingid = 777");
  assert.equal(urls[1].searchParams.get("$limit"), "1");
  assert.deepEqual(await result.json(), [{ buildingid: "777", violationid: "v-1" }]);
});

test("HPD complaint pages are scoped to the verified building ID", async () => {
  const urls = [];
  const paging = createNycSocrataFetch({
    mode: "page",
    source: "hpd_complaints",
    offset: 25,
    buildingId: "987654",
    fetchImpl: async (input) => { urls.push(new URL(input)); return response([]); },
  });
  await paging.fetchImpl("https://data.cityofnewyork.us/resource/ygpa-z7cr.json?$where=building_id%20in%20(987654,123456)&$limit=5000", {});
  const url = urls[0];
  assert.equal(url.searchParams.get("$limit"), "25");
  assert.equal(url.searchParams.get("$offset"), "25");
  assert.equal(url.searchParams.get("$order"), "received_date DESC,problem_id ASC");
  assert.match(url.searchParams.get("$where") ?? "", /building_id = 987654/);
  assert.doesNotMatch(url.searchParams.get("$where") ?? "", /building_id = 123456/);
});

test("DOB enforcement pages request each enforcement dataset with a stable order and matching offset", async () => {
  const urls = [];
  const paging = createNycSocrataFetch({
    mode: "page",
    source: "dob_enforcement",
    offset: 50,
    fetchImpl: async (input) => { urls.push(new URL(input)); return response([]); },
  });
  for (const dataset of ["3h2n-5cm9", "855j-jady", "6bgk-3dad"]) {
    await paging.fetchImpl(`https://data.cityofnewyork.us/resource/${dataset}.json?$where=bin%20%3D%20%271234567%27&$limit=750`, {});
  }
  assert.equal(urls.length, 3);
  for (const url of urls) {
    assert.equal(url.searchParams.get("$limit"), "25");
    assert.equal(url.searchParams.get("$offset"), "50");
    assert.match(url.searchParams.get("$order") ?? "", /DESC,/);
    assert.equal(url.searchParams.get("$where"), "bin = '1234567'");
  }
  assert.deepEqual([...paging.capturedRequests.keys()].sort(), ["3h2n-5cm9", "6bgk-3dad", "855j-jady"]);
});


test("HPD page source availability prevents unavailable pages from becoming false zero results", () => {
  assert.deepEqual(
    getHpdPageSourceAvailability({ violations: { status: "unavailable" } }, "hpd_violations"),
    { available: false, status: "unavailable", key: "violations" },
  );
  assert.equal(getHpdPageSourceAvailability({ complaints: { status: "retrieved" } }, "hpd_complaints").available, true);
});

test("partial DOB enforcement pages retain available sources and identify unavailable datasets", () => {
  const health = getDobPageSourceAvailability({
    dobLegacyViolations: { status: "retrieved" },
    dobSafetyViolations: { status: "unavailable" },
    dobEcbViolations: { status: "not_searched" },
  }, "dob_enforcement");
  assert.equal(health.availableCount, 1);
  assert.deepEqual(health.unavailableKeys, ["dobSafetyViolations"]);
  assert.deepEqual(health.notSearchedKeys, ["dobEcbViolations"]);
  assert.equal(health.allRequestedUnavailable, false);
  const unavailable = getDobPageSourceAvailability({
    dobLegacyViolations: { status: "unavailable" },
    dobSafetyViolations: { status: "unavailable" },
    dobEcbViolations: { status: "not_searched" },
  }, "dob_enforcement");
  assert.equal(unavailable.allRequestedUnavailable, true);
  assert.equal(getDobPageSourceAvailability({}, "dob_complaints").allRequestedUnavailable, true);
});
