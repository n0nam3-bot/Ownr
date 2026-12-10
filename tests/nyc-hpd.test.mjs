import test from "node:test";
import assert from "node:assert/strict";
import { normalizeBorough, parseNycAddress } from "../src/lib/jurisdictions/nyc/address-normalize.mjs";
import { HPD_DATASETS, searchNycHpdAddress } from "../src/lib/jurisdictions/nyc/hpd.mjs";

function jsonResponse(rows) {
  return new Response(JSON.stringify(rows), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

function datasetIdFrom(input) {
  const url = new URL(input);
  return url.pathname.split("/").at(-1).replace(".json", "");
}

function building(overrides = {}) {
  return {
    buildingid: "200",
    boroid: "3",
    boro: "BROOKLYN",
    housenumber: "123",
    lowhousenumber: "123",
    highhousenumber: "123",
    streetname: "MAIN STREET",
    zip: "11201",
    block: "1234",
    lot: "56",
    bin: "3123456",
    communityboard: "2",
    managementprogram: null,
    dobbuildingclass: "C2",
    legalclassa: "12",
    legalclassb: "0",
    legalstories: "4",
    lifecycle: "Building",
    recordstatus: "Active",
    ...overrides,
  };
}



test("generic New York postal city is not normalized as Manhattan without a borough clue", () => {
  assert.equal(normalizeBorough("New York"), null);
  assert.equal(normalizeBorough("New York City"), null);
  assert.equal(normalizeBorough("New York County"), "MANHATTAN");
  assert.equal(normalizeBorough("2"), "BRONX");
});

test("HPD numeric borough IDs take precedence over generic or coded borough text", async () => {
  const fetchImpl = async (input) => {
    const url = new URL(input);
    const datasetId = datasetIdFrom(url);
    if (datasetId === HPD_DATASETS.buildings.id) return jsonResponse([building({ boro: "2", boroid: "2", zip: "10453" })]);
    if (datasetId === HPD_DATASETS.violations.id || datasetId === HPD_DATASETS.complaints.id) return jsonResponse([]);
    throw new Error(`Unexpected dataset: ${datasetId}`);
  };
  const result = await searchNycHpdAddress("123 Main St, Bronx, NY 10453", { fetchImpl });
  assert.equal(result.status, "success");
  assert.equal(result.results[0].borough, "Bronx");
});

test("HPD generic New York text without a borough ID or ZIP is not guessed as Manhattan", async () => {
  const fetchImpl = async (input) => {
    const datasetId = datasetIdFrom(input);
    if (datasetId === HPD_DATASETS.buildings.id) return jsonResponse([building({ boro: "NEW YORK", boroid: null, zip: null })]);
    if (datasetId === HPD_DATASETS.violations.id || datasetId === HPD_DATASETS.complaints.id) return jsonResponse([]);
    throw new Error(`Unexpected dataset: ${datasetId}`);
  };
  const result = await searchNycHpdAddress("123 Main St, Bronx, NY", { fetchImpl });
  assert.equal(result.results[0].borough, "Borough not confirmed");
});

test("HPD generic New York text uses Bronx ZIP when a numeric borough ID is missing", async () => {
  const fetchImpl = async (input) => {
    const datasetId = datasetIdFrom(input);
    if (datasetId === HPD_DATASETS.buildings.id) return jsonResponse([building({ boro: "NEW YORK", boroid: null, zip: "10453" })]);
    if (datasetId === HPD_DATASETS.violations.id || datasetId === HPD_DATASETS.complaints.id) return jsonResponse([]);
    throw new Error(`Unexpected dataset: ${datasetId}`);
  };
  const result = await searchNycHpdAddress("123 Main St, Bronx, NY 10453", { fetchImpl });
  assert.equal(result.results[0].borough, "Bronx");
});

test("direct condition-record fallback resolves generic New York borough text from Bronx ZIP", async () => {
  const fetchImpl = async (input) => {
    const url = new URL(input);
    const datasetId = datasetIdFrom(url);
    if (datasetId === HPD_DATASETS.buildings.id) return jsonResponse([]);
    if (datasetId === HPD_DATASETS.violations.id) return jsonResponse([]);
    if (datasetId === HPD_DATASETS.complaints.id) return jsonResponse([{
      problem_id: "913", complaint_id: "914", building_id: "915", borough: "BRONX",
      house_number: "123", street_name: "MAIN STREET", post_code: "10453", block: "4338", lot: "56",
      received_date: "2026-12-01", major_category: "HEAT/HOT WATER", minor_category: "NO HEAT",
    }]);
    throw new Error(`Unexpected dataset: ${datasetId}`);
  };
  const result = await searchNycHpdAddress("123 Main St, Bronx, NY 10453", { fetchImpl });
  assert.equal(result.status, "success");
  assert.equal(result.results[0].borough, "Bronx");
});

test("NYC address parser handles borough, ZIP, unit, and street suffix variants", () => {
  const parsed = parseNycAddress("123 Main Street Apt 4, Brooklyn, NY 11201");
  assert.ok(parsed);
  assert.equal(parsed.houseNumber, "123");
  assert.equal(parsed.streetName, "MAIN STREET");
  assert.deepEqual(parsed.streetVariants, ["MAIN STREET", "MAIN ST"]);
  assert.equal(parsed.borough, "BROOKLYN");
  assert.equal(parsed.zip, "11201");
});

test("generic New York postal city does not incorrectly force a Bronx address to Manhattan", () => {
  const commaAddress = parseNycAddress("123 Main Street, New York, NY 10453");
  assert.equal(commaAddress?.borough, "BRONX");
  assert.equal(commaAddress?.zip, "10453");

  const oneLineAddress = parseNycAddress("123 Main Street New York NY 10453");
  assert.equal(oneLineAddress?.borough, "BRONX");
  assert.equal(oneLineAddress?.streetName, "MAIN STREET");

  const manhattanAddress = parseNycAddress("123 Main Street, New York, NY 10013");
  assert.equal(manhattanAddress?.borough, "MANHATTAN");

  const ambiguous = parseNycAddress("123 Main Street, New York, NY");
  assert.equal(ambiguous?.borough, null);
});

test("NYC address parser supports hyphenated Queens numbers and HPD house qualifiers", () => {
  const queens = parseNycAddress("10-15 46th Avenue, Queens, NY 11101");
  assert.equal(queens?.houseNumber, "10-15");
  assert.equal(queens?.borough, "QUEENS");

  const brooklyn = parseNycAddress("22 FRONT Stagg Street, Brooklyn NY");
  assert.equal(brooklyn?.houseNumber, "22 FRONT");
  assert.equal(brooklyn?.streetName, "STAGG STREET");
});

test("NYC address parser rejects owner-name and parcel-only queries", () => {
  assert.equal(parseNycAddress("Acme Holdings LLC"), null);
  assert.equal(parseNycAddress("3012340056"), null);
  assert.equal(parseNycAddress("Main Street, Brooklyn"), null);
});

test("HPD connector starts with the jurisdiction building index and joins complaint and violation history by building ID", async () => {
  const requested = [];
  const fetchImpl = async (input) => {
    const url = new URL(input);
    requested.push(url);
    const datasetId = datasetIdFrom(url);
    if (datasetId === HPD_DATASETS.buildings.id) return jsonResponse([building()]);
    if (datasetId === HPD_DATASETS.violations.id) {
      return jsonResponse([
        { violationid: "900", buildingid: "200", class: "C", inspectiondate: "2026-10-10", novdescription: "REPAIR THE HEAT SYSTEM", violationstatus: "Open", currentstatus: "VIOLATION OPEN", rentimpairing: "Y" },
        { violationid: "901", buildingid: "200", class: "A", inspectiondate: "2025-01-10", novdescription: "REPAIR LEAK", violationstatus: "Close", currentstatus: "VIOLATION CLOSED" },
      ]);
    }
    if (datasetId === HPD_DATASETS.complaints.id) {
      return jsonResponse([
        {
          problem_id: "700",
          complaint_id: "600",
          building_id: "200",
          received_date: "2026-10-01",
          major_category: "HEAT/HOT WATER",
          minor_category: "NO HEAT",
          problem_status: "CLOSE",
          status_description: "No violation issued.",
        },
        {
          problem_id: "701",
          complaint_id: "600",
          building_id: "200",
          received_date: "2026-10-01",
          major_category: "HEAT/HOT WATER",
          minor_category: "NO HOT WATER",
          problem_status: "CLOSE",
          status_description: "No violation issued.",
        },
      ]);
    }
    throw new Error(`Unexpected dataset: ${datasetId}`);
  };

  const result = await searchNycHpdAddress("123 Main St, Brooklyn, NY 11201", { fetchImpl });
  assert.equal(result.status, "success");
  assert.equal(result.matchedBuildings, 1);
  assert.equal(result.results[0].address, "123 MAIN STREET");
  assert.equal(result.results[0].bbl, "3012340056");
  assert.equal(result.results[0].buildingProfile.sourceUrl, "https://data.cityofnewyork.us/d/kj4p-ruqc");
  assert.equal(result.results[0].buildingProfile.legalStories, "4");
  assert.equal(result.results[0].counts.openViolations, 1);
  assert.equal(result.results[0].counts.closedViolations, 1);
  assert.equal(result.results[0].counts.openClassCViolations, 1);
  assert.equal(result.results[0].counts.openClassBViolations, 0);
  assert.equal(result.results[0].counts.openRentImpairingViolations, 1);
  assert.equal(result.results[0].violations[0].rentImpairing, true);
  assert.equal(result.results[0].counts.complaints, 1);
  assert.equal(result.results[0].counts.complaintProblems, 2);
  assert.equal(result.sources.buildings.status, "retrieved");
  assert.equal(result.sources.violations.truncated, false);
  assert.equal(result.sources.complaints.truncated, false);
  assert.match(result.limitations.join(" "), /Complaints are public reports/);

  const buildingQuery = requested.find((url) => url.pathname.includes(HPD_DATASETS.buildings.id));
  const violationQuery = requested.find((url) => url.pathname.includes(HPD_DATASETS.violations.id));
  const complaintQuery = requested.find((url) => url.pathname.includes(HPD_DATASETS.complaints.id));
  assert.match(buildingQuery.searchParams.get("$where"), /boroid = 3/);
  assert.equal(requested.length, 3);
  assert.doesNotMatch(buildingQuery.searchParams.get("$select"), /registrationid/i);
  assert.doesNotMatch(violationQuery.searchParams.get("$select"), /registrationid/i);
  assert.match(violationQuery.searchParams.get("$where"), /buildingid in \(200\)/);
  assert.match(complaintQuery.searchParams.get("$where"), /building_id in \(200\)/);
  assert.match(violationQuery.searchParams.get("$select"), /rentimpairing/);
  assert.equal(violationQuery.searchParams.get("$limit"), "5000");
  assert.equal(complaintQuery.searchParams.get("$limit"), "5000");
});

test("the renter search shows conditions without querying registration or ownership contacts", async () => {
  const requested = [];
  const fetchImpl = async (input) => {
    const url = new URL(input);
    const datasetId = datasetIdFrom(url);
    requested.push(datasetId);
    if (datasetId === HPD_DATASETS.buildings.id) return jsonResponse([building()]);
    if (datasetId === HPD_DATASETS.violations.id) {
      return jsonResponse([{ violationid: "902", buildingid: "200", class: "B", violationstatus: "Open", inspectiondate: "2026-09-10", rentimpairing: "N" }]);
    }
    if (datasetId === HPD_DATASETS.complaints.id) {
      return jsonResponse([{ problem_id: "800", complaint_id: "801", building_id: "200", received_date: "2026-09-11", major_category: "PESTS" }]);
    }
    throw new Error(`Unexpected dataset: ${datasetId}`);
  };

  const result = await searchNycHpdAddress("123 Main St, Brooklyn, NY 11201", { fetchImpl });
  assert.equal(result.results.length, 1);
  assert.equal(result.results[0].counts.openViolations, 1);
  assert.equal(result.results[0].counts.openClassBViolations, 1);
  assert.equal(result.results[0].counts.openRentImpairingViolations, 0);
  assert.equal(result.results[0].counts.complaints, 1);
  assert.ok(requested.includes(HPD_DATASETS.violations.id));
  assert.ok(requested.includes(HPD_DATASETS.complaints.id));
  assert.ok(!requested.includes(HPD_DATASETS.registrations.id));
  assert.ok(!requested.includes(HPD_DATASETS.contacts.id));
});

test("daily complaint and violation datasets can find an address missed by the monthly building index", async () => {
  const requested = [];
  const fetchImpl = async (input) => {
    const datasetId = datasetIdFrom(input);
    requested.push(new URL(input));
    if (datasetId === HPD_DATASETS.buildings.id) return jsonResponse([]);
    if (datasetId === HPD_DATASETS.violations.id) {
      return jsonResponse([{
        violationid: "910",
        buildingid: "9100",
        boroid: "3",
        boro: "BROOKLYN",
        housenumber: "123",
        streetname: "MAIN STREET",
        zip: "11201",
        block: "1234",
        lot: "56",
        class: "B",
        rentimpairing: "Y",
        violationstatus: "Open",
        inspectiondate: "2026-12-01",
        novdescription: "REPAIR THE FRONT ENTRANCE DOOR",
      }]);
    }
    if (datasetId === HPD_DATASETS.complaints.id) {
      return jsonResponse([{
        problem_id: "911",
        complaint_id: "912",
        building_id: "9100",
        borough: "BROOKLYN",
        house_number: "123",
        street_name: "MAIN STREET",
        post_code: "11201",
        block: "1234",
        lot: "56",
        received_date: "2026-12-02",
        major_category: "DOORS/WINDOWS",
        minor_category: "DOOR LOCK",
      }]);
    }
    throw new Error(`Unexpected dataset: ${datasetId}`);
  };

  const result = await searchNycHpdAddress("123 Main St, Brooklyn, NY 11201", { fetchImpl });
  assert.equal(result.results.length, 1);
  assert.equal(result.results[0].buildingId, "9100");
  assert.equal(result.results[0].counts.openClassBViolations, 1);
  assert.equal(result.results[0].counts.openRentImpairingViolations, 1);
  assert.equal(result.results[0].counts.complaints, 1);
  assert.equal(result.sources.buildings.recordCount, 0);
  assert.equal(result.sources.violations.recordCount, 1);
  assert.equal(result.sources.complaints.recordCount, 1);
  assert.match(result.limitations.join(" "), /monthly HPD building index did not match/);
  const violationQuery = requested.find((url) => url.pathname.includes(HPD_DATASETS.violations.id));
  const complaintQuery = requested.find((url) => url.pathname.includes(HPD_DATASETS.complaints.id));
  assert.match(violationQuery.searchParams.get("$where"), /boroid = 3/);
  assert.match(complaintQuery.searchParams.get("$where"), /upper\(house_number\)/);
  assert.match(complaintQuery.searchParams.get("$where"), /upper\(borough\).*BROOKLYN/);
});


test("daily condition searches still return renter history when the monthly building index is unavailable", async () => {
  const fetchImpl = async (input) => {
    const datasetId = datasetIdFrom(input);
    if (datasetId === HPD_DATASETS.buildings.id) return new Response("temporarily unavailable", { status: 503 });
    if (datasetId === HPD_DATASETS.violations.id) {
      return jsonResponse([{
        violationid: "920",
        buildingid: "9200",
        boro: null,
        housenumber: null,
        streetname: null,
        zip: null,
        class: "C",
        violationstatus: "Open",
        inspectiondate: "2026-12-03",
        novdescription: "RESTORE HOT WATER",
        rentimpairing: "Y",
      }]);
    }
    if (datasetId === HPD_DATASETS.complaints.id) {
      return jsonResponse([{
        problem_id: "921",
        complaint_id: "922",
        building_id: "9200",
        borough: "QUEENS",
        house_number: "44-10",
        street_name: "MAIN STREET",
        post_code: "11355",
        block: "5000",
        lot: "12",
        received_date: "2026-12-04",
        major_category: "HEAT/HOT WATER",
      }]);
    }
    throw new Error(`Unexpected dataset: ${datasetId}`);
  };

  const result = await searchNycHpdAddress("44-10 Main St, Queens, NY 11355", { fetchImpl });
  assert.equal(result.results.length, 1);
  assert.equal(result.results[0].address, "44-10 MAIN STREET");
  assert.equal(result.results[0].borough, "Queens");
  assert.equal(result.results[0].zip, "11355");
  assert.equal(result.results[0].counts.openClassCViolations, 1);
  assert.equal(result.results[0].counts.openRentImpairingViolations, 1);
  assert.equal(result.sources.buildings.status, "unavailable");
  assert.equal(result.sources.violations.status, "retrieved");
  assert.equal(result.sources.complaints.status, "retrieved");
  assert.match(result.limitations.join(" "), /building index was unavailable/i);
});

test("an address lookup with no HPD building-index match returns no fabricated property", async () => {
  const requested = [];
  const fetchImpl = async (input) => {
    requested.push(datasetIdFrom(input));
    return jsonResponse([]);
  };
  const result = await searchNycHpdAddress("99 No Such Street, Manhattan, NY 10001", { fetchImpl });
  assert.equal(result.status, "success");
  assert.deepEqual(result.results, []);
  assert.equal(result.matchedBuildings, 0);
  assert.equal(result.sources.buildings.status, "retrieved");
  assert.equal(result.sources.violations.status, "retrieved");
  assert.equal(result.sources.complaints.status, "retrieved");
  assert.deepEqual(requested, [HPD_DATASETS.buildings.id, HPD_DATASETS.violations.id, HPD_DATASETS.complaints.id]);
  assert.match(result.limitations.join(" "), /No building ID linked to this address/);
});

test("secondary HPD source failures are reported as unavailable, not as verified zero counts", async () => {
  const fetchImpl = async (input) => {
    const datasetId = datasetIdFrom(input);
    if (datasetId === HPD_DATASETS.buildings.id) return jsonResponse([building({ buildingid: "300", registrationid: "200", boroid: "1", boro: "MANHATTAN", housenumber: "10", streetname: "EXAMPLE STREET", block: "100", lot: "1" })]);
    if (datasetId === HPD_DATASETS.violations.id) return new Response("Rate limited", { status: 429 });
    if (datasetId === HPD_DATASETS.complaints.id) return jsonResponse([]);
    throw new Error(`Unexpected dataset: ${datasetId}`);
  };

  const result = await searchNycHpdAddress("10 Example St, Manhattan, NY 10001", { fetchImpl });
  assert.equal(result.status, "success");
  assert.equal(result.sources.violations.status, "unavailable");
  assert.match(result.sources.violations.error, /rate-limited/i);
  assert.equal(result.sources.complaints.status, "retrieved");
});

test("condition sources mark the result as capped rather than implying complete history", async () => {
  const fetchImpl = async (input) => {
    const datasetId = datasetIdFrom(input);
    if (datasetId === HPD_DATASETS.buildings.id) return jsonResponse([building({ buildingid: "300", boroid: "1", boro: "MANHATTAN", housenumber: "10", streetname: "EXAMPLE STREET", block: "100", lot: "1" })]);
    if (datasetId === HPD_DATASETS.violations.id) {
      return jsonResponse(Array.from({ length: 5_000 }, (_, index) => ({
        violationid: String(index + 1),
        buildingid: "300",
        class: "A",
        violationstatus: "Open",
        inspectiondate: "2026-01-01",
      })));
    }
    if (datasetId === HPD_DATASETS.complaints.id) return jsonResponse([]);
    throw new Error(`Unexpected dataset: ${datasetId}`);
  };

  const result = await searchNycHpdAddress("10 Example St, Manhattan, NY 10001", { fetchImpl });
  assert.equal(result.sources.violations.recordCount, 5_000);
  assert.equal(result.sources.violations.truncated, true);
});
