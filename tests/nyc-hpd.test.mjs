import test from "node:test";
import assert from "node:assert/strict";
import { parseNycAddress } from "../src/lib/jurisdictions/nyc/address-normalize.mjs";
import { HPD_DATASETS, searchNycHpdAddress } from "../src/lib/jurisdictions/nyc/hpd.mjs";

function jsonResponse(rows) {
  return new Response(JSON.stringify(rows), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

test("NYC address parser handles borough, ZIP, unit, and street suffix variants", () => {
  const parsed = parseNycAddress("123 Main Street Apt 4, Brooklyn, NY 11201");
  assert.ok(parsed);
  assert.equal(parsed.houseNumber, "123");
  assert.equal(parsed.streetName, "MAIN STREET");
  assert.deepEqual(parsed.streetVariants, ["MAIN STREET", "MAIN ST"]);
  assert.equal(parsed.borough, "BROOKLYN");
  assert.equal(parsed.zip, "11201");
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

test("HPD connector joins registrations to contacts, violations, and complaints by source IDs", async () => {
  const requested = [];
  const fetchImpl = async (input) => {
    const url = new URL(input);
    requested.push(url);
    const datasetId = url.pathname.split("/").at(-1).replace(".json", "");
    if (datasetId === HPD_DATASETS.registrations.id) {
      return jsonResponse([
        {
          registrationid: "99",
          buildingid: "200",
          boroid: "3",
          boro: "BROOKLYN",
          housenumber: "123",
          streetname: "MAIN STREET",
          zip: "11201",
          block: "1234",
          lot: "56",
          bin: "3123456",
          communityboard: "2",
          lastregistrationdate: "2024-11-15T00:00:00.000",
          registrationenddate: "2025-11-15T00:00:00.000",
        },
        {
          registrationid: "100",
          buildingid: "200",
          boroid: "3",
          boro: "BROOKLYN",
          housenumber: "123",
          streetname: "MAIN STREET",
          zip: "11201",
          block: "1234",
          lot: "56",
          bin: "3123456",
          communityboard: "2",
          lastregistrationdate: "2026-11-15T00:00:00.000",
          registrationenddate: "2027-11-15T00:00:00.000",
        },
      ]);
    }
    if (datasetId === HPD_DATASETS.contacts.id) {
      return jsonResponse([
        { registrationcontactid: "0", registrationid: "99", type: "CorporateOwner", corporationname: "Former Holdings LLC" },
        { registrationcontactid: "1", registrationid: "100", type: "CorporateOwner", corporationname: "Example Holdings LLC" },
        { registrationcontactid: "3", registrationid: "100", type: "JointOwner", firstname: "Casey", lastname: "CoOwner" },
        { registrationcontactid: "2", registrationid: "100", type: "Agent", firstname: "Jordan", lastname: "Manager" },
      ]);
    }
    if (datasetId === HPD_DATASETS.violations.id) {
      return jsonResponse([
        { violationid: "900", buildingid: "200", class: "C", inspectiondate: "2026-10-10", novdescription: "REPAIR THE HEAT SYSTEM", violationstatus: "Open", currentstatus: "VIOLATION OPEN" },
        { violationid: "901", buildingid: "200", class: "A", inspectiondate: "2025-01-10", novdescription: "REPAIR LEAK", violationstatus: "Close", currentstatus: "VIOLATION CLOSED" },
      ]);
    }
    if (datasetId === HPD_DATASETS.complaints.id) {
      return jsonResponse([{
        problem_id: "700",
        complaint_id: "600",
        building_id: "200",
        received_date: "2026-10-01",
        major_category: "HEAT/HOT WATER",
        minor_category: "NO HEAT",
        problem_status: "CLOSE",
        status_description: "No violation issued.",
      }]);
    }
    throw new Error(`Unexpected dataset: ${datasetId}`);
  };

  const result = await searchNycHpdAddress("123 Main St, Brooklyn, NY 11201", { fetchImpl });
  assert.equal(result.status, "success");
  assert.equal(result.matchedBuildings, 1);
  assert.equal(result.results[0].bbl, "3012340056");
  assert.equal(result.results[0].registeredOwnerContacts[0].name, "Example Holdings LLC");
  assert.equal(result.results[0].registeredOwnerContacts[0].role, "Corporate Owner");
  assert.equal(result.results[0].registeredOwnerContacts[1].role, "Joint Owner");
  assert.equal(result.results[0].otherRegistrationContacts[0].role, "Agent");
  assert.equal(result.results[0].registration.registrationId, "100");
  assert.equal(result.results[0].registration.expirationDate, "2027-11-15T00:00:00.000");
  assert.equal(result.results[0].counts.openViolations, 1);
  assert.equal(result.results[0].counts.closedViolations, 1);
  assert.equal(result.results[0].counts.complaintProblems, 1);
  assert.match(result.limitations.join(" "), /Complaints are reports/);
  assert.equal(requested.length, 4);
  const contactQuery = requested.find((url) => url.pathname.includes(HPD_DATASETS.contacts.id));
  assert.match(contactQuery.searchParams.get("$where"), /registrationid in \(100\)/);
});

test("an address lookup with no HPD registration match returns no fabricated property", async () => {
  const fetchImpl = async () => jsonResponse([]);
  const result = await searchNycHpdAddress("99 No Such Street, Manhattan, NY 10001", { fetchImpl });
  assert.equal(result.status, "success");
  assert.deepEqual(result.results, []);
  assert.equal(result.matchedBuildings, 0);
  assert.equal(result.sources.contacts.status, "not_queried");
  assert.equal(result.sources.violations.status, "not_queried");
  assert.equal(result.sources.complaints.status, "not_queried");
});

test("secondary HPD source failures are reported as unavailable, not as verified zero counts", async () => {
  const fetchImpl = async (input) => {
    const url = new URL(input);
    const datasetId = url.pathname.split("/").at(-1).replace(".json", "");
    if (datasetId === HPD_DATASETS.registrations.id) {
      return jsonResponse([{
        registrationid: "200",
        buildingid: "300",
        boroid: "1",
        boro: "MANHATTAN",
        housenumber: "10",
        streetname: "EXAMPLE STREET",
        block: "100",
        lot: "1",
        lastregistrationdate: "2026-11-01T00:00:00.000",
      }]);
    }
    if (datasetId === HPD_DATASETS.contacts.id) return jsonResponse([]);
    if (datasetId === HPD_DATASETS.violations.id) return new Response("Rate limited", { status: 429 });
    if (datasetId === HPD_DATASETS.complaints.id) return jsonResponse([]);
    throw new Error(`Unexpected dataset: ${datasetId}`);
  };

  const result = await searchNycHpdAddress("10 Example St, Manhattan, NY 10001", { fetchImpl });
  assert.equal(result.status, "success");
  assert.equal(result.sources.violations.status, "unavailable");
  assert.match(result.sources.violations.error, /rate-limited/i);
  assert.equal(result.sources.complaints.status, "retrieved");
  assert.equal(result.results[0].counts.openViolations, 0);
});
