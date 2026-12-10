import test from "node:test";
import assert from "node:assert/strict";
import { DOB_DATASETS, searchNycDobAddress } from "../src/lib/jurisdictions/nyc/dob.mjs";

const address = "123 EAST 4 STREET, MANHATTAN, NY 10003";

function mockFetch(rowsById, options = {}) {
  const calls = [];
  const fetchImpl = async (url) => {
    const parsed = new URL(url);
    const id = parsed.pathname.split("/").at(-1).replace(".json", "");
    calls.push({ id, params: parsed.searchParams });
    if (options.failIds?.includes(id)) return new Response("unavailable", { status: 503 });
    return new Response(JSON.stringify(rowsById[id] ?? []), { status: 200, headers: { "Content-Type": "application/json" } });
  };
  return { fetchImpl, calls };
}

test("DOB connector targets official complaint and enforcement datasets", async () => {
  assert.equal(DOB_DATASETS.complaints.id, "eabe-havv");
  assert.equal(DOB_DATASETS.legacyViolations.id, "3h2n-5cm9");
  assert.equal(DOB_DATASETS.safetyViolations.id, "855j-jady");
  assert.equal(DOB_DATASETS.ecbViolations.id, "6bgk-3dad");

  const { fetchImpl, calls } = mockFetch({});
  const result = await searchNycDobAddress(address, { fetchImpl, buildingBins: ["1000001"] });
  assert.equal(result.status, "success");
  assert.equal(calls.length, 4);
  for (const call of calls) {
    assert.match(call.params.get("$where"), /bin in \('1000001'\)/);
    assert.equal(call.params.get("$limit"), "750");
  }
  const ecbCall = calls.find((call) => call.id === "6bgk-3dad");
  assert.doesNotMatch(ecbCall.params.get("$where"), /respondent_/i);
  assert.doesNotMatch(ecbCall.params.get("$select"), /respondent_(house_number|street|zip)/i);
});

test("DOB connector maps complaint records without treating them as verified violations", async () => {
  const { fetchImpl } = mockFetch({
    "eabe-havv": [{
      complaint_number: "2001234",
      status: "CLOSED",
      date_entered: "2026-11-01T00:00:00.000",
      complaint_category: "03",
      disposition_date: "2026-11-04T00:00:00.000",
      disposition_code: "A1",
      inspection_date: "2026-11-03T00:00:00.000",
      unit: "BEST",
      bin: "1000001",
      zip_code: "10003",
    }],
  });
  const result = await searchNycDobAddress(address, { fetchImpl, buildingBins: ["1000001"] });
  assert.equal(result.complaints.length, 1);
  assert.equal(result.complaints[0].status, "CLOSED");
  assert.equal(result.complaints[0].category, "03");
  assert.equal(result.complaints[0].dispositionCode, "A1");
  assert.match(result.limitations[0], /not proof/i);
});

test("DOB connector preserves separate source semantics for legacy, safety and ECB records", async () => {
  const { fetchImpl } = mockFetch({
    "3h2n-5cm9": [{ isn_dob_bis_viol: "old-1", violation_number: "V-1", violation_type_code: "B", issue_date: "2024-01-01", description: "Legacy description", disposition_date: null, bin: "1000001" }],
    "855j-jady": [{ violation_number: "safe-1", violation_type: "Boiler", violation_status: "ACTIVE", violation_issue_date: "2026-02-01T00:00:00", violation_remarks: "Safety remarks", bin: "1000001" }],
    "6bgk-3dad": [{ ecb_violation_number: "ecb-1", ecb_violation_status: "PENDING", dob_violation_number: "dob-1", severity: "HAZARDOUS", violation_type: "CONSTRUCTION", issue_date: "2026-03-01", hearing_date: "2026-04-01", bin: "1000001" }],
  });
  const result = await searchNycDobAddress(address, { fetchImpl, buildingBins: ["1000001"] });
  assert.equal(result.legacyViolations[0].description, "Legacy description");
  assert.equal(result.legacyViolations[0].dispositionDate, null);
  assert.equal(result.safetyViolations[0].status, "ACTIVE");
  assert.equal(result.ecbViolations[0].status, "PENDING");
  assert.equal(result.ecbViolations[0].severity, "HAZARDOUS");
});

test("DOB connector reports a failed source as unavailable without erasing other sources", async () => {
  const { fetchImpl } = mockFetch({
    "eabe-havv": [{ complaint_number: "2001234", status: "OPEN", bin: "1000001" }],
  }, { failIds: ["855j-jady"] });
  const result = await searchNycDobAddress(address, { fetchImpl, buildingBins: ["1000001"] });
  assert.equal(result.sources.dobComplaints.status, "retrieved");
  assert.equal(result.sources.dobSafetyViolations.status, "unavailable");
  assert.equal(result.complaints.length, 1);
  assert.equal(result.safetyViolations.length, 0);
});

test("DOB connector rejects malformed address input before calling public sources", async () => {
  let called = false;
  const result = await searchNycDobAddress("just a city", { fetchImpl: async () => { called = true; } });
  assert.equal(result.status, "invalid_query");
  assert.equal(called, false);
});


test("ECB summonses are matched only by the subject building BIN, never a respondent address", async () => {
  const { fetchImpl, calls } = mockFetch({});
  const result = await searchNycDobAddress(address, { fetchImpl });
  assert.equal(calls.length, 3);
  assert.equal(result.sources.dobEcbViolations.status, "not_searched");
  assert.match(result.sources.dobEcbViolations.error, /BIN/i);
  assert.ok(result.limitations.some((item) => /respondent addresses are not treated/i.test(item)));
});

test("DOB complaint and enforcement results sort compact and ISO dates newest first", async () => {
  const { fetchImpl } = mockFetch({
    "eabe-havv": [
      { complaint_number: "old", date_entered: "1994-06-09", bin: "1000001" },
      { complaint_number: "middle", date_entered: "2018-02-25T00:00:00.000", bin: "1000001" },
      { complaint_number: "new", date_entered: "Mar 3, 2018", bin: "1000001" },
    ],
    "3h2n-5cm9": [
      { violation_number: "old-penalty", issue_date: "19940609", bin: "1000001" },
      { violation_number: "new-penalty", issue_date: "20090101", bin: "1000001" },
    ],
  });
  const result = await searchNycDobAddress(address, { fetchImpl, buildingBins: ["1000001"] });
  assert.deepEqual(result.complaints.map((row) => row.id), ["new", "middle", "old"]);
  assert.deepEqual(result.legacyViolations.map((row) => row.violationNumber), ["new-penalty", "old-penalty"]);
});
