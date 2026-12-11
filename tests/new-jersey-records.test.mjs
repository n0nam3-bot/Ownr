import test from "node:test";
import assert from "node:assert/strict";
import {
  NJ_PARCEL_SOURCE,
  NJ_DCA_PERMIT_SOURCE,
  buildNewJerseyParcelWhere,
  buildNewJerseyPermitWhere,
  parseNewJerseyAddress,
  searchNewJerseyPropertyAddress,
} from "../src/lib/jurisdictions/new-jersey/records.mjs";

function parcelFeature(overrides = {}) {
  return {
    attributes: {
      OBJECTID: 55,
      PAMS_PIN: "0202.00120.00004",
      PCL_MUN: "0202",
      PCLBLOCK: "00120",
      PCLLOT: "00004",
      PCLQCODE: "",
      PIN_NODUP: "0202001200004",
      GIS_PIN: "0202001200004",
      CD_CODE: "0202",
      PROP_CLASS: "2",
      COUNTY: "BERGEN",
      MUN_NAME: "FORT LEE BORO",
      PROP_LOC: "123 MAIN ST",
      ZIP5: "07024",
      YR_CONSTR: 1980,
      DWELL: 24,
      COMM_DWELL: 0,
      PCLLASTUPD: 1790000000000,
      ...overrides,
    },
  };
}

function permitRow(overrides = {}) {
  return {
    comu: "0202",
    treasurycode: "0202",
    muniname: "FORT LEE",
    munitype: "BORO",
    county: "BERGEN",
    recordid: "R-100",
    block: "00120",
    lot: "00004",
    permitno: "P-1234",
    status: "C",
    permitstatusdesc: "Certificate Issued",
    permitdate: "2025-03-10T00:00:00.000",
    certdate: "2025-04-02T00:00:00.000",
    permittype: "04",
    permittypedesc: "New",
    ...overrides,
  };
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function mockFetch({ parcels = [parcelFeature()], permits = [permitRow()], failPermits = false } = {}) {
  const calls = [];
  const fetchImpl = async (input, options = {}) => {
    const url = new URL(String(input));
    calls.push({ url, options });
    if (url.origin === new URL(NJ_PARCEL_SOURCE.queryUrl).origin) {
      return jsonResponse({ features: parcels });
    }
    if (url.origin === new URL(NJ_DCA_PERMIT_SOURCE.apiUrl).origin) {
      if (failPermits) return jsonResponse({ message: "Unavailable" }, 503);
      return jsonResponse(permits);
    }
    throw new Error(`Unexpected source URL: ${url}`);
  };
  return { fetchImpl, calls };
}

test("parses NJ address, municipality, ZIP, and drops unit suffix", () => {
  const parsed = parseNewJerseyAddress("123 Main Street Apt 4B, Fort Lee, NJ 07024");
  assert.equal(parsed.houseNumber, "123");
  assert.equal(parsed.municipality, "FORT LEE");
  assert.equal(parsed.zip, "07024");
  assert.deepEqual(parsed.streetVariants, ["MAIN STREET", "MAIN ST"]);
  assert.equal(parsed.displayAddress, "123 Main Street, FORT LEE, NJ 07024");
});

test("requires municipality and a New Jersey street address", () => {
  assert.equal(parseNewJerseyAddress("123 Main Street"), null);
  assert.equal(parseNewJerseyAddress("Fort Lee, NJ 07024"), null);
  assert.equal(parseNewJerseyAddress("123 Main Street, Bergen County, NJ"), null);
});

test("builds escaped address query from actual property-location field", () => {
  const where = buildNewJerseyParcelWhere({
    houseNumber: "12",
    municipality: "O'FALLON",
    streetVariants: ["KING'S ROAD", "KING'S RD"],
  });
  assert.match(where, /O''FALLON/);
  assert.match(where, /PROP_LOC/);
  assert.match(where, /KING''S ROAD/);
  assert.doesNotMatch(where, /OWNER_NAME|ST_ADDRESS|CITY_STATE|ZIP5/);
});

test("joins permits using Treasury MOD-IV code, block, and lot, not DCA comu", () => {
  const where = buildNewJerseyPermitWhere([{
    parcelId: "0202001200004",
    municipalityCode: "0202",
    block: "00120",
    lot: "00004",
  }]);
  assert.match(where, /treasurycode = '0202'/);
  assert.match(where, /block = '00120'/);
  assert.match(where, /lot = '00004'/);
  assert.doesNotMatch(where, /comu/);
});

test("returns parcel and DCA certificate history with provenance and source status intact", async () => {
  const { fetchImpl, calls } = mockFetch({
    permits: [
      permitRow({ recordid: "R-100", status: "C", permitdate: "2025-03-10T00:00:00.000" }),
      permitRow({ recordid: "R-101", permitno: "P-1235", status: "P", permitstatusdesc: "Permit Issued", permitdate: "2025-02-10T00:00:00.000", certdate: null }),
    ],
  });
  const result = await searchNewJerseyPropertyAddress("123 Main Street, Fort Lee, NJ 07024", { fetchImpl });
  assert.equal(result.status, "partial");
  assert.equal(result.region, "new_jersey");
  assert.equal(result.properties.length, 1);
  assert.equal(result.properties[0].parcelId, "0202001200004");
  assert.equal(result.properties[0].county, "BERGEN");
  assert.equal(result.permits.length, 2);
  assert.equal(result.permits[0].sourceStatus, "C");
  assert.equal(result.permits[0].statusDescription, "Certificate Issued");
  assert.equal(result.permits[1].sourceStatus, "P");
  assert.equal(result.permits[1].statusDescription, "Permit Issued");
  assert.equal(result.sources.njDcaPermits.status, "retrieved");
  assert.equal(result.conditionHistory.complaintsAvailableInline, false);
  assert.equal(result.conditionHistory.confirmedViolationsAvailableInline, false);
  assert.equal(result.conditionHistory.inspectionsAvailableInline, false);
  assert.ok(result.permits[0].sourceUrl.includes("recordid"));
  const parcelCall = calls.find((call) => call.url.origin === new URL(NJ_PARCEL_SOURCE.queryUrl).origin);
  assert.ok(parcelCall);
  assert.doesNotMatch(parcelCall.url.searchParams.get("outFields"), /OWNER_NAME|ST_ADDRESS|CITY_STATE|ZIP5/);
  const permitCall = calls.find((call) => call.url.origin === new URL(NJ_DCA_PERMIT_SOURCE.apiUrl).origin);
  assert.match(permitCall.url.searchParams.get("$where"), /treasurycode/);
  assert.doesNotMatch(permitCall.url.searchParams.get("$where"), /comu/);
});


test("keeps Jersey City municipality intact and prefers GIS_PIN over duplicate PIN_NODUP marker", async () => {
  assert.equal(parseNewJerseyAddress("50 Newark Avenue, Jersey City, NJ 07302").municipality, "JERSEY CITY");
  const { fetchImpl } = mockFetch({
    parcels: [parcelFeature({ PIN_NODUP: "XXXNLL", GIS_PIN: "GIS-0202-00120-00004" })],
  });
  const result = await searchNewJerseyPropertyAddress("123 Main Street, Fort Lee, NJ 07024", { fetchImpl });
  assert.equal(result.properties[0].parcelId, "GIS-0202-00120-00004");
});

test("does not turn an unavailable DCA feed into a zero-record claim", async () => {
  const { fetchImpl } = mockFetch({ failPermits: true });
  const result = await searchNewJerseyPropertyAddress("123 Main Street, Fort Lee, NJ 07024", { fetchImpl });
  assert.equal(result.status, "partial");
  assert.equal(result.properties.length, 1);
  assert.equal(result.permits.length, 0);
  assert.equal(result.sources.njDcaPermits.status, "unavailable");
  assert.ok(result.sources.njDcaPermits.error);
});

test("reports a parcel no-match without implying no building history", async () => {
  const { fetchImpl } = mockFetch({ parcels: [] });
  const result = await searchNewJerseyPropertyAddress("123 Main Street, Fort Lee, NJ 07024", { fetchImpl });
  assert.equal(result.status, "not_found");
  assert.equal(result.properties.length, 0);
  assert.equal(result.permits.length, 0);
  assert.equal(result.sources.njginParcels.status, "retrieved");
  assert.ok(result.limitations.some((text) => text.includes("does not establish that no permit")));
});

test("reports unavailable parcel lookup without querying permits", async () => {
  let calls = 0;
  const result = await searchNewJerseyPropertyAddress("123 Main Street, Fort Lee, NJ 07024", {
    fetchImpl: async () => { calls += 1; throw new Error("network down"); },
  });
  assert.equal(result.status, "source_unavailable");
  assert.equal(result.sources.njginParcels.status, "unavailable");
  assert.equal(calls, 1);
});

test("parses NJ building-level searches after unit, suite, and floor removal", () => {
  const apartment = parseNewJerseyAddress("475 Grand Ave, Apt 2A, Palisades Park, NJ 07650");
  const suite = parseNewJerseyAddress("475 Grand Ave, Suite 200, Palisades Park, NJ 07650");
  const floor = parseNewJerseyAddress("475 Grand Ave, 2nd Floor, Palisades Park, NJ 07650");
  const mobileFloor = parseNewJerseyAddress("475 Grand Ave Floor 3 Palisades Park NJ 07650");
  assert.equal(apartment?.municipality, "PALISADES PARK");
  assert.equal(suite?.municipality, "PALISADES PARK");
  assert.equal(floor?.municipality, "PALISADES PARK");
  assert.equal(mobileFloor?.municipality, "PALISADES PARK");
  assert.equal(floor?.displayAddress, "475 Grand Ave, PALISADES PARK, NJ 07650");
});

test("parses a free-form NJ address without commas or a unit being supplied", () => {
  const withoutZip = parseNewJerseyAddress("475 Grand Ave Palisades Park NJ");
  const withZip = parseNewJerseyAddress("475 Grand Ave Palisades Park NJ 07650");
  assert.equal(withoutZip.municipality, "PALISADES PARK");
  assert.equal(withZip.municipality, "PALISADES PARK");
  assert.equal(withZip.zip, "07650");
  assert.deepEqual(withZip.streetVariants, ["GRAND AVENUE", "GRAND AVE"]);
});

test("municipality query tolerates official borough suffixes but post-filters exact town", async () => {
  const calls = [];
  const palisades = parcelFeature({
    OBJECTID: 56,
    MUN_NAME: "PALISADES PARK BORO",
    PROP_LOC: "475 GRAND AVE",
    CD_CODE: "0245",
    PCLBLOCK: "00110",
    PCLLOT: "00004",
    GIS_PIN: "0245001100004",
  });
  const leonia = parcelFeature({
    OBJECTID: 57,
    MUN_NAME: "LEONIA BORO",
    PROP_LOC: "475 GRAND AVE",
    CD_CODE: "0231",
    PCLBLOCK: "00080",
    PCLLOT: "00010",
    GIS_PIN: "0231000800010",
  });
  const fetchImpl = async (input) => {
    const url = new URL(String(input));
    calls.push(url);
    if (url.origin === new URL(NJ_PARCEL_SOURCE.queryUrl).origin) {
      if (url.searchParams.get("where").includes("MUN_NAME")) return jsonResponse({ features: [] });
      return jsonResponse({ features: [leonia, palisades] });
    }
    if (url.origin === new URL(NJ_DCA_PERMIT_SOURCE.apiUrl).origin) return jsonResponse([]);
    throw new Error(`Unexpected source URL: ${url}`);
  };
  const result = await searchNewJerseyPropertyAddress("475 Grand Ave Palisades Park NJ 07650", { fetchImpl });
  assert.equal(result.status, "partial");
  assert.equal(result.properties.length, 1);
  assert.equal(result.properties[0].municipality, "PALISADES PARK BORO");
  assert.equal(result.properties[0].block, "00110");
  assert.equal(calls.filter((url) => url.origin === new URL(NJ_PARCEL_SOURCE.queryUrl).origin).length, 2);
  assert.match(calls[0].searchParams.get("where"), /MUN_NAME/);
  assert.doesNotMatch(calls[0].searchParams.get("where"), /OWNER_NAME|ST_ADDRESS|CITY_STATE/);
});

test("never substitutes a similarly numbered parcel from another municipality", async () => {
  const leonia = parcelFeature({
    MUN_NAME: "LEONIA BORO",
    PROP_LOC: "475 GRAND AVE",
    CD_CODE: "0231",
    GIS_PIN: "0231000800010",
  });
  const fetchImpl = async (input) => {
    const url = new URL(String(input));
    if (url.origin === new URL(NJ_PARCEL_SOURCE.queryUrl).origin) {
      return jsonResponse({ features: url.searchParams.get("where").includes("MUN_NAME") ? [] : [leonia] });
    }
    throw new Error(`Unexpected source URL: ${url}`);
  };
  const result = await searchNewJerseyPropertyAddress("475 Grand Ave Palisades Park NJ", { fetchImpl });
  assert.equal(result.status, "not_found");
  assert.equal(result.properties.length, 0);
  assert.equal(result.sources.njginParcels.status, "retrieved");
});

test("primary fuzzy municipality response is post-filtered before parcels are shown", async () => {
  const palisades = parcelFeature({ OBJECTID: 71, MUN_NAME: "PALISADES PARK BORO", PROP_LOC: "475 GRAND AVE", CD_CODE: "0245" });
  const leonia = parcelFeature({ OBJECTID: 72, MUN_NAME: "LEONIA BORO", PROP_LOC: "475 GRAND AVE", CD_CODE: "0231" });
  const fetchImpl = async (input) => {
    const url = new URL(String(input));
    if (url.origin === new URL(NJ_PARCEL_SOURCE.queryUrl).origin) return jsonResponse({ features: [leonia, palisades] });
    if (url.origin === new URL(NJ_DCA_PERMIT_SOURCE.apiUrl).origin) return jsonResponse([]);
    throw new Error(`Unexpected source URL: ${url}`);
  };
  const result = await searchNewJerseyPropertyAddress("475 Grand Ave Palisades Park NJ", { fetchImpl });
  assert.deepEqual(result.properties.map((property) => property.municipality), ["PALISADES PARK BORO"]);
});

test("free-form parser handles street names beginning with St without splitting too early", () => {
  const parsed = parseNewJerseyAddress("123 St Paul Ave Palisades Park NJ");
  assert.equal(parsed.street, "ST PAUL AVE");
  assert.equal(parsed.municipality, "PALISADES PARK");
});

test("retries a single transient DCA HTTP 503 and succeeds on the next request", async () => {
  let permitCalls = 0;
  const fetchImpl = async (input) => {
    const url = new URL(String(input));
    if (url.origin === new URL(NJ_PARCEL_SOURCE.queryUrl).origin) return jsonResponse({ features: [parcelFeature()] });
    if (url.origin === new URL(NJ_DCA_PERMIT_SOURCE.apiUrl).origin) {
      permitCalls += 1;
      return permitCalls === 1 ? jsonResponse({ message: "temporary" }, 503) : jsonResponse([permitRow()]);
    }
    throw new Error(`Unexpected source URL: ${url}`);
  };
  const result = await searchNewJerseyPropertyAddress("123 Main Street, Fort Lee, NJ 07024", { fetchImpl });
  assert.equal(permitCalls, 2);
  assert.equal(result.sources.njDcaPermits.status, "retrieved");
  assert.equal(result.permits.length, 1);
});
