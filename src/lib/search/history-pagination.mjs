import { searchNycHpdAddress } from "../jurisdictions/nyc/hpd.mjs";
import { searchNycDobAddress } from "../jurisdictions/nyc/dob.mjs";
import {
  explainHpdComplaintStatus,
  explainHpdCurrentStatus,
  explainHpdRentImpairing,
  explainHpdViolationClass,
  humanizeAgencyText,
  simplifyDobRecordStatus,
  summarizeHpdComplaintCategory,
  summarizeHpdViolation,
} from "../jurisdictions/nyc/plain-language.mjs";
import { publicDateTimestamp } from "../date-format.mjs";
import { createNycSocrataFetch, getDobPageSourceAvailability, getHpdPageSourceAvailability, RECORD_PAGE_SIZE, MAX_HISTORY_OFFSET } from "./socrata-paging.mjs";
import { stripSubaddressDetails } from "../geocoding/subaddress-normalize.mjs";

function groupComplaintProblems(problems) {
  const groups = new Map();
  for (const problem of problems) {
    const key = problem.complaintId ?? `problem:${problem.problemId ?? `${problem.receivedDate}-${problem.majorCategory}`}`;
    const group = groups.get(key) ?? {
      key,
      complaintId: problem.complaintId,
      receivedDate: problem.receivedDate,
      categories: new Set(),
      statuses: new Set(),
      descriptions: new Set(),
      apartments: new Set(),
    };
    if (problem.receivedDate && (!group.receivedDate || publicDateTimestamp(problem.receivedDate) > publicDateTimestamp(group.receivedDate))) {
      group.receivedDate = problem.receivedDate;
    }
    const category = [problem.majorCategory, problem.minorCategory].filter(Boolean).join(" / ");
    if (category) group.categories.add(category);
    if (problem.problemStatus) group.statuses.add(problem.problemStatus);
    if (problem.statusDescription) group.descriptions.add(problem.statusDescription);
    if (problem.apartment) group.apartments.add(problem.apartment);
    groups.set(key, group);
  }
  return [...groups.values()].sort((a, b) => publicDateTimestamp(b.receivedDate) - publicDateTimestamp(a.receivedDate));
}

function hpdViolationRecord(violation) {
  return {
    key: `hpd-violation-${violation.id ?? `${violation.description}-${violation.inspectionDate}`}`,
    variant: "condition",
    title: violation.classCode ? `Housing-code violation — Class ${violation.classCode}` : "Housing-code violation",
    status: violation.status === "Open" ? "HPD still lists this as open" : violation.status === "Closed" ? "HPD marked this closed" : "Status not provided",
    severity: violation.status === "Open" && ["B", "C"].includes(violation.classCode ?? "") ? "hazard" : violation.status === "Open" ? "open" : violation.status === "Closed" ? "closed" : undefined,
    summary: summarizeHpdViolation(violation.description),
    context: [
      explainHpdViolationClass(violation.classCode, violation.description === "HPD violation record" ? "" : violation.description),
      explainHpdCurrentStatus(violation.currentStatus),
      violation.rentImpairing ? explainHpdRentImpairing() : null,
    ].filter(Boolean).join(" "),
    officialText: [violation.id ? `HPD violation ID: ${violation.id}` : null, violation.description].filter(Boolean).join(" · "),
    date: violation.inspectionDate,
    dateLabel: "Inspection date",
    apartment: violation.apartment,
    tag: violation.rentImpairing ? "Serious safety flag" : null,
  };
}

function hpdComplaintRecords(problems) {
  return groupComplaintProblems(problems).map((complaint) => {
    const outcome = explainHpdComplaintStatus([...complaint.statuses], [...complaint.descriptions]);
    return {
      key: `hpd-complaint-${complaint.key}`,
      variant: "condition",
      title: [...complaint.categories].map(summarizeHpdComplaintCategory).join("; ") || "Reported housing problem",
      status: outcome.status,
      summary: outcome.summary,
      officialText: [complaint.complaintId ? `HPD complaint ID: ${complaint.complaintId}` : null, ...complaint.categories, ...complaint.statuses, ...complaint.descriptions].filter(Boolean).join(" · "),
      date: complaint.receivedDate,
      dateLabel: "Reported to HPD",
      apartment: [...complaint.apartments].join(", ") || null,
    };
  });
}

function compactDetail(label, value) {
  return value ? { label, value } : null;
}

function dobComplaintRecords(records) {
  const categoryLabels = {
    "01": "Construction or plumbing accident reported",
    "03": "Nearby building protection issue reported",
    "04": "After-hours work reported",
    "05": "Work without a permit reported",
    "1V": "Electrical enforcement work order",
    "1W": "Plumbing enforcement work order",
    "1X": "Construction enforcement work order",
    "1Z": "DOB enforcement work order",
  };
  const dispositionLabels = {
    I1: "DOB marked the complaint as unsubstantiated based on department records.",
    I2: "No violation was warranted at the time of inspection.",
    I3: "A compliance inspection was performed.",
    A1: "Building violations were served.",
    A2: "A criminal court summons was served.",
    A3: "A full stop-work order was served.",
    A8: "An OATH violation was served.",
    A9: "OATH and DOB violations were served.",
    L1: "A partial stop-work order was issued.",
    L2: "The stop-work order was fully lifted.",
    L3: "The stop-work order was partly lifted.",
    J2: "The complaint was resolved through a periodic inspection.",
    C1: "The inspector could not get access on the first attempt.",
    C2: "The inspector could not get access on the second attempt.",
  };
  return records.complaints.map((row) => {
    const category = row.category?.trim().toUpperCase() ?? "";
    const disposition = row.dispositionCode?.trim().toUpperCase() ?? "";
    const dispositionText = dispositionLabels[disposition] ?? (disposition ? `DOB response code ${disposition}; meaning not confirmed` : null);
    return {
      key: `dob-complaint-${row.id ?? `${row.dateEntered}-${row.category}`}`,
      variant: "dob",
      kind: "Complaint",
      title: row.id ? `Complaint #${row.id}` : "Complaint record",
      status: simplifyDobRecordStatus(row.status),
      date: row.dateEntered,
      dateLabel: "Reported",
      summary: categoryLabels[category] ?? (category ? `DOB complaint category ${category}` : "Complaint category not provided"),
      details: [
        compactDetail("Inspection date", row.inspectionDate),
        compactDetail("DOB response date", row.dispositionDate),
        compactDetail("DOB response", dispositionText),
        compactDetail("Assigned unit", row.unit),
        compactDetail("Agency category code", category || null),
      ].filter(Boolean),
    };
  });
}

function dobEnforcementRecords(records) {
  const legacy = records.legacyViolations.map((row) => ({
    key: `legacy-${row.id ?? row.violationNumber ?? row.issueDate}`,
    variant: "dob",
    kind: "Civil penalty",
    title: row.violationNumber ? `Violation #${row.violationNumber}` : "Civil penalty record",
    date: row.issueDate,
    dateLabel: "Issued",
    summary: row.description ? undefined : "DOB did not publish a description for this record.",
    description: row.description ?? undefined,
    details: [
      compactDetail("Violation type code", row.violationType),
      compactDetail("ECB number", row.ecbNumber),
      compactDetail("Disposition date", row.dispositionDate),
      compactDetail("Disposition notes", row.dispositionComments),
    ].filter(Boolean),
  }));
  const safety = records.safetyViolations.map((row) => ({
    key: `safety-${row.id ?? row.issueDate}`,
    variant: "dob",
    kind: "Safety violation",
    title: row.violationNumber ? `Violation #${row.violationNumber}` : "Safety violation record",
    status: simplifyDobRecordStatus(row.status),
    date: row.issueDate,
    dateLabel: "Issued",
    summary: row.remarks ? undefined : row.violationType ? `Violation type: ${humanizeAgencyText(row.violationType)}` : "DOB did not publish a description for this record.",
    description: row.remarks ?? undefined,
    details: [
      compactDetail("Violation type", row.remarks ? row.violationType : null),
      compactDetail("Device type", row.deviceType),
      compactDetail("Compliance cycle ends", row.cycleEndDate),
    ].filter(Boolean),
  }));
  const ecb = records.ecbViolations.map((row) => ({
    key: `ecb-${row.id ?? row.issueDate}`,
    variant: "dob",
    kind: "OATH/ECB summons",
    title: row.violationNumber ? `Summons #${row.violationNumber}` : "Summons record",
    status: simplifyDobRecordStatus(row.status),
    date: row.issueDate,
    dateLabel: "Issued",
    summary: [row.violationType ? humanizeAgencyText(row.violationType) : null, row.severity ? `Severity: ${humanizeAgencyText(row.severity)}` : null].filter(Boolean).join(" · ") || undefined,
    details: [
      compactDetail("Related DOB violation number", row.dobViolationNumber),
      compactDetail("Served date", row.servedDate),
      compactDetail("Hearing date", row.hearingDate),
    ].filter(Boolean),
  }));
  return [...legacy, ...safety, ...ecb].sort((a, b) => publicDateTimestamp(b.date) - publicDateTimestamp(a.date));
}

function hasMoreFromSource(records, sourceKey) {
  if (sourceKey === "dob_complaints") return records.complaints.length === RECORD_PAGE_SIZE;
  if (sourceKey === "dob_enforcement") {
    return records.legacyViolations.length === RECORD_PAGE_SIZE
      || records.safetyViolations.length === RECORD_PAGE_SIZE
      || records.ecbViolations.length === RECORD_PAGE_SIZE;
  }
  return false;
}

export async function getPropertyHistoryPage({ query, source, offset = 25, buildingId = null }) {
  const cleanedQuery = stripSubaddressDetails(String(query ?? "").trim()).slice(0, 220);
  if (cleanedQuery.length < 4 || !Number.isInteger(offset) || offset < RECORD_PAGE_SIZE || offset > MAX_HISTORY_OFFSET || offset % RECORD_PAGE_SIZE !== 0) {
    return { ok: false, status: 400, message: "The requested history page is invalid." };
  }

  if (source === "hpd_violations" || source === "hpd_complaints") {
    if (typeof buildingId !== "string" || !/^\d{1,12}$/.test(buildingId)) {
      return { ok: false, status: 400, message: "A verified HPD Building ID is required for this history page." };
    }
    const context = createNycSocrataFetch({ mode: "page", source, offset, buildingId });
    const result = await searchNycHpdAddress(cleanedQuery, { fetchImpl: context.fetchImpl });
    if (result.status !== "success") return { ok: false, status: 503, message: "HPD could not retrieve this history page. Please retry." };
    const pageSource = getHpdPageSourceAvailability(result.sources, source);
    if (!pageSource.available) return { ok: false, status: 503, message: "HPD could not retrieve this source page. No zero-history result was inferred; please retry or open the official source." };
    const property = result.results.find((item) => String(item.buildingId) === buildingId);
    if (!property) return { ok: false, status: 404, message: "The requested HPD building could not be re-matched to this address." };
    const records = source === "hpd_violations"
      ? property.violations.map(hpdViolationRecord)
      : hpdComplaintRecords(property.complaints);
    return {
      ok: true,
      records,
      hasMore: offset < MAX_HISTORY_OFFSET && (source === "hpd_violations" ? property.violations.length === RECORD_PAGE_SIZE : property.complaints.length === RECORD_PAGE_SIZE),
      sourceCapReached: offset >= MAX_HISTORY_OFFSET && (source === "hpd_violations" ? property.violations.length === RECORD_PAGE_SIZE : property.complaints.length === RECORD_PAGE_SIZE),
      nextOffset: offset + RECORD_PAGE_SIZE,
      pageSize: RECORD_PAGE_SIZE,
    };
  }

  if (source === "dob_complaints" || source === "dob_enforcement") {
    // ECB/OATH records are only associated with subject buildings through BINs
    // returned by HPD. Respondent addresses are never used as building matches.
    const lookupContext = createNycSocrataFetch({ mode: "lookup" });
    const hpd = await searchNycHpdAddress(cleanedQuery, { fetchImpl: lookupContext.fetchImpl });
    if (hpd.status !== "success") return { ok: false, status: 503, message: "Ownr could not verify the building number required to request DOB history." };
    const buildingBins = [...new Set(hpd.results.map((property) => property.bin).filter((value) => value && /^\d{7}$/.test(value)))];
    const pageContext = createNycSocrataFetch({ mode: "page", source, offset });
    const dob = await searchNycDobAddress(cleanedQuery, { buildingBins, fetchImpl: pageContext.fetchImpl });
    if (dob.status !== "success") return { ok: false, status: 503, message: "DOB could not retrieve this history page. Please retry." };
    const pageHealth = getDobPageSourceAvailability(dob.sources, source);
    if (pageHealth.allRequestedUnavailable) {
      return { ok: false, status: 503, message: "DOB could not retrieve this history page. No zero-history result was inferred; please retry or open the official source." };
    }
    const records = source === "dob_complaints" ? dobComplaintRecords(dob) : dobEnforcementRecords(dob);
    const partialWarning = pageHealth.unavailableCount
      ? `Some DOB enforcement sources were unavailable for this page (${pageHealth.unavailableKeys.join(", ")}). Available source rows are shown; unavailable records are not counted as zero. Use the corresponding official source link to check the missing dataset.`
      : undefined;
    const moreFromAvailableSources = hasMoreFromSource(dob, source);
    return {
      ok: true,
      records,
      hasMore: offset < MAX_HISTORY_OFFSET && moreFromAvailableSources,
      sourceCapReached: offset >= MAX_HISTORY_OFFSET && moreFromAvailableSources,
      nextOffset: offset + RECORD_PAGE_SIZE,
      warning: partialWarning,
      pageSize: RECORD_PAGE_SIZE,
    };
  }

  return { ok: false, status: 400, message: "This history source does not support additional pages." };
}
