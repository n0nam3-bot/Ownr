import test from "node:test";
import assert from "node:assert/strict";
import { searchNycDobPropertyRecords, DOB_PROPERTY_DATASETS } from "../src/lib/jurisdictions/nyc/dob-property-records.mjs";

const input = "350 Fifth Avenue, Manhattan, NY 10118";
const BIN = "1234567";

function makeFetch(options = {}) {
  const calls = [];
  const attempts = new Map();
  const fixtures = {
    "rbx6-tga4": [{ job_filing_number: "M00012345-I1", work_permit: "M00012345", sequence_number: "1", filing_reason: "Initial", house_no: "350", street_name: "FIFTH AVENUE", borough: "MANHATTAN", bin: BIN, block: "835", lot: "1", work_type: "A1", job_description: "Interior renovation", approved_date: "2025-01-02T00:00:00.000", issued_date: "2025-01-04T00:00:00.000", expired_date: "2026-01-04T00:00:00.000", permit_status: "Permit Issued" }],
    "ipu4-2q9a": [{ borough: "MANHATTAN", bin__: BIN, house__: "350", street_name: "FIFTH AVENUE", job__: "104567890", job_type: "A1", block: "835", lot: "1", work_type: "OT", permit_status: "ISSUED", filing_status: "APPROVED", permit_type: "EW", permit_sequence__: "1", filing_date: "2019-01-01T00:00:00.000", issuance_date: "2019-01-03T00:00:00.000", expiration_date: "2020-01-03T00:00:00.000", permit_si_no: "123456" }],
    "bs8b-p36w": [{ job_number: "104567890", job_type: "A1", c_o_issue_date: "2018-04-02T00:00:00.000", bin_number: BIN, borough: "MANHATTAN", house_number: "350", street_name: "FIFTH AVENUE", block: "835", lot: "1", application_status_raw: "Issued", filing_status_raw: "Complete", issue_type: "Final" }],
    "pkdm-hqz6": [{ job_filing_name: "M00012345-I1-CO", job_type: "A1", bin: BIN, block: "835", lot: "1", submitted_date: "2025-02-01T00:00:00.000", c_of_o_status: "CO Issued", c_of_o_sequence: "1", c_of_o_filing_type: "Final", c_of_o_issuance_date: "2025-02-05T00:00:00.000", house_no: "999", street_name: "FILER ROAD", zip_code: "10001" }],
  };
  const fetchImpl = async (url) => {
    const parsed = new URL(url);
    const dataset = parsed.pathname.split("/").at(-1).replace(".json", "");
    const key = `${dataset}|${parsed.searchParams.get("$select")}`;
    calls.push({ dataset, params: Object.fromEntries(parsed.searchParams.entries()) });
    const count = (parsed.searchParams.get("$select") ?? "").includes("count(*)");
    const attempt = (attempts.get(key) ?? 0) + 1;
    attempts.set(key, attempt);
    if (options.timeoutDataset === dataset) {
      const error = new Error("timed out"); error.name = "TimeoutError"; throw error;
    }
    if (options.retry429Dataset === dataset && !count && attempt === 1) return new Response("rate limited", { status: 429 });
    if (options.failDataDataset === dataset && !count) return new Response("down", { status: 503 });
    if (options.queensOnlyDataset === dataset && !count) {
      return Response.json([{ ...fixtures[dataset][0], borough: "QUEENS" }]);
    }
    if (options.numericOrdinalDataset === dataset && !count) {
      return Response.json([{ ...fixtures[dataset][0], street_name: "5 AVENUE" }]);
    }
    if (count) return Response.json([{ total: String(options.countOverrides?.[dataset] ?? fixtures[dataset].length) }]);
    return Response.json(fixtures[dataset] ?? []);
  };
  return { fetchImpl, calls, attempts };
}

test("queries four separate DOB permit and certificate sources and maps records", async () => {
  const fake = makeFetch();
  const result = await searchNycDobPropertyRecords(input, { buildingBins: [BIN], fetchImpl: fake.fetchImpl });
  assert.equal(result.status, "success");
  assert.equal(result.permits.length, 2);
  assert.equal(result.certificates.length, 2);
  assert.equal(result.sources.dobNowPermits.recordCount, 1);
  assert.equal(result.sources.dobBisPermits.recordCount, 1);
  assert.equal(result.permits[0].title, "Work permit M00012345");
  assert.equal(result.certificates[0].kind, "DOB NOW Certificate of Occupancy");
  for (const dataset of Object.values(DOB_PROPERTY_DATASETS)) {
    assert.ok(fake.calls.some((call) => call.dataset === dataset.id), `expected query for ${dataset.id}`);
  }
});

test("orders each source at the agency before requesting the first 25 rows", async () => {
  const fake = makeFetch();
  await searchNycDobPropertyRecords(input, { buildingBins: [BIN], fetchImpl: fake.fetchImpl });
  for (const source of Object.values(DOB_PROPERTY_DATASETS)) {
    const dataCall = fake.calls.find((call) => call.dataset === source.id && !call.params.$select.includes("count(*)"));
    assert.equal(dataCall.params.$limit, "25");
    assert.equal(dataCall.params.$order, source.order);
    assert.ok(dataCall.params.$where);
  }
});

test("current DOB NOW Certificates of Occupancy are matched only by verified BIN", async () => {
  const fake = makeFetch();
  await searchNycDobPropertyRecords(input, { buildingBins: [BIN], fetchImpl: fake.fetchImpl });
  const dataCall = fake.calls.find((call) => call.dataset === "pkdm-hqz6" && !call.params.$select.includes("count(*)"));
  assert.match(dataCall.params.$where, /bin in \('1234567'\)/);
  assert.doesNotMatch(dataCall.params.$select, /house_no|street_name|zip_code|owner/);
});

test("does not query address-based DOB feeds without borough/ZIP or a verified BIN", async () => {
  const fake = makeFetch();
  const result = await searchNycDobPropertyRecords("350 Fifth Avenue", { fetchImpl: fake.fetchImpl });
  assert.equal(fake.calls.length, 0);
  assert.equal(result.sources.dobNowPermits.status, "not_searched");
  assert.equal(result.sources.dobNowCertificates.status, "not_searched");
  assert.equal(result.sources.dobNowPermits.countKnown, false);
});

test("rejects same house and street in a different borough even if a test service returns it", async () => {
  const fake = makeFetch({ queensOnlyDataset: "rbx6-tga4" });
  const result = await searchNycDobPropertyRecords(input, { fetchImpl: fake.fetchImpl });
  assert.equal(result.permits.some((record) => record.sourceKey === "dobNowPermits"), false);
});

test("source outages remain unavailable and do not erase records from other datasets", async () => {
  const fake = makeFetch({ failDataDataset: "rbx6-tga4" });
  const result = await searchNycDobPropertyRecords(input, { buildingBins: [BIN], fetchImpl: fake.fetchImpl });
  assert.equal(result.sources.dobNowPermits.status, "unavailable");
  assert.equal(result.sources.dobNowPermits.recordCount, 1);
  assert.equal(result.sources.dobNowPermits.countKnown, true);
  assert.equal(result.sources.dobBisPermits.status, "retrieved");
  assert.ok(result.permits.some((record) => record.sourceKey === "dobBisPermits"));
});

test("count outage leaves a retrieved page but keeps all-time count unknown", async () => {
  const fake = makeFetch();
  const original = fake.fetchImpl;
  const fetchImpl = async (url, init) => {
    const parsed = new URL(url);
    if (parsed.pathname.includes("rbx6-tga4") && (parsed.searchParams.get("$select") ?? "").includes("count(*)")) {
      return new Response("count outage", { status: 503 });
    }
    return original(url, init);
  };
  const result = await searchNycDobPropertyRecords(input, { buildingBins: [BIN], fetchImpl });
  assert.equal(result.sources.dobNowPermits.status, "retrieved");
  assert.equal(result.sources.dobNowPermits.countKnown, false);
  assert.equal(result.sources.dobNowPermits.loadedCount, 1);
  assert.equal(result.sources.dobNowPermits.recordCount, 1);
});

test("retries a rate-limited source request once", async () => {
  const fake = makeFetch({ retry429Dataset: "rbx6-tga4" });
  const result = await searchNycDobPropertyRecords(input, { buildingBins: [BIN], fetchImpl: fake.fetchImpl });
  const dataCall = fake.calls.filter((call) => call.dataset === "rbx6-tga4" && !call.params.$select.includes("count(*)"));
  assert.equal(dataCall.length, 2);
  assert.equal(result.sources.dobNowPermits.status, "retrieved");
});

test("does not retry source timeouts", async () => {
  const fake = makeFetch({ timeoutDataset: "rbx6-tga4" });
  const result = await searchNycDobPropertyRecords(input, { buildingBins: [BIN], fetchImpl: fake.fetchImpl });
  assert.equal(fake.calls.filter((call) => call.dataset === "rbx6-tga4").length, 2);
  assert.equal(result.sources.dobNowPermits.status, "unavailable");
  assert.match(result.sources.dobNowPermits.error, /timed out/i);
});

test("preserves DOB NOW and BIS source totals separately rather than combining counts", async () => {
  const fake = makeFetch({ countOverrides: { "rbx6-tga4": 420, "ipu4-2q9a": 310 } });
  const result = await searchNycDobPropertyRecords(input, { buildingBins: [BIN], fetchImpl: fake.fetchImpl });
  assert.equal(result.sources.dobNowPermits.recordCount, 420);
  assert.equal(result.sources.dobBisPermits.recordCount, 310);
  assert.equal("permitTotal" in result, false);
});


test("matches equivalent spelled-out and numeric ordinal street names without weakening borough matching", async () => {
  const fake = makeFetch({ numericOrdinalDataset: "rbx6-tga4" });
  const result = await searchNycDobPropertyRecords(input, { buildingBins: [BIN], fetchImpl: fake.fetchImpl });
  const dataCall = fake.calls.find((call) => call.dataset === "rbx6-tga4" && !call.params.$select.includes("count(*)"));
  assert.match(dataCall.params.$where, /upper\(street_name\) = '5 AVENUE'/);
  assert.match(dataCall.params.$where, /upper\(borough\) = 'MANHATTAN'/);
  assert.ok(result.permits.some((record) => record.sourceKey === "dobNowPermits"));
});
