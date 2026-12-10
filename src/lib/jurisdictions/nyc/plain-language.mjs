const MAJOR_CATEGORY_LABELS = new Map([
  ["HEAT/HOT WATER", "Heat or hot water"],
  ["PAINT/PLASTER", "Paint or plaster"],
  ["DOOR/WINDOW", "Doors or windows"],
  ["ELECTRIC", "Electrical problem"],
  ["PLUMBING", "Plumbing or leaks"],
  ["ELEVATOR", "Elevator problem"],
  ["GENERAL", "General building condition"],
  ["APPLIANCES", "Appliance problem"],
  ["PESTS", "Pest problem"],
  ["STRUCTURAL", "Building structure"],
  ["UNSAFE", "Possible safety issue"],
]);

const DETAIL_LABELS = new Map([
  ["NO HEAT", "No heat"],
  ["NO HOT WATER", "No hot water"],
  ["NO HEAT AND NO HOT WATER", "No heat or hot water"],
  ["MOLD", "Mold"],
  ["MOLD OR MILDEW", "Mold or mildew"],
  ["PEELING PAINT", "Peeling paint"],
  ["LEAD PAINT", "Possible lead-paint issue"],
  ["WATER LEAK", "Water leak"],
  ["LEAK", "Leak"],
  ["ROACHES", "Cockroaches"],
  ["COCKROACHES", "Cockroaches"],
  ["MICE", "Mice"],
  ["RATS", "Rats"],
  ["NO WATER", "No running water"],
  ["BROKEN WINDOW", "Broken window"],
  ["WINDOW GUARDS", "Window guards"],
  ["SMOKE DETECTOR", "Smoke detector"],
  ["CARBON MONOXIDE DETECTOR", "Carbon-monoxide detector"],
  ["ELEVATOR", "Elevator"],
]);

function normalizeCode(value) {
  return typeof value === "string" ? value.trim().toUpperCase().replace(/[_]+/g, " ").replace(/\s+/g, " ") : "";
}

function hasAny(text, pattern) {
  return pattern.test(text);
}

export function humanizeAgencyText(value) {
  if (typeof value !== "string" || !value.trim()) return "Details not provided by the agency.";
  const text = value.trim().replace(/[_]+/g, " ").replace(/\s+/g, " ").replace(/\s*\/\s*/g, " / ");
  if (/^(?:\d+[A-Z0-9-]*|[A-Z]{1,3}\d{1,4}|[A-Z])$/i.test(text)) return `Agency code ${text.toUpperCase()}`;
  return text
    .toLowerCase()
    .replace(/\b(hpd|dob|oath|ecb|nyc|311|bin|bbl|hvac)\b/gi, (match) => match.toUpperCase())
    .replace(/(^|[.!?]\s+)([a-z])/g, (_, prefix, letter) => `${prefix}${letter.toUpperCase()}`);
}

export function explainHpdViolationClass(value, description = "") {
  const code = normalizeCode(value);
  const details = {
    A: "HPD classifies this as non-hazardous. The owner generally has 90 days from the notice to correct it before penalties may apply.",
    B: "HPD classifies this as hazardous. The owner generally has 30 days from the notice to correct it before penalties may apply.",
    I: "This is an HPD order or information notice, not a standard A, B, or C repair violation. It can include an order to repair or an order to repair or vacate. Read the order itself: if it is a vacate order, people may not stay in the affected space until HPD lifts the order.",
  };
  if (details[code]) return details[code];
  if (code === "C") {
    const normalizedDescription = normalizeCode(description);
    let deadline = "The correction deadline depends on the exact problem: some Class C issues allow 21 days, some 14 days, heat or hot-water issues require immediate action, and most others allow 24 hours.";
    if (/LEAD|WINDOW GUARD|MOLD|MILDEW|MICE|COCKROACH|ROACH|RAT/.test(normalizedDescription)) {
      deadline = "For lead paint, window guards, mold, mice, cockroaches, and rats, HPD generally allows 21 days from the notice before penalties may apply.";
    } else if (/SELF[- ]CLOSING DOOR/.test(normalizedDescription)) {
      deadline = "For a self-closing door, HPD generally allows 14 days from the notice before penalties may apply.";
    } else if (/HEAT|HOT WATER/.test(normalizedDescription)) {
      deadline = "For heat or hot-water problems, penalties can begin immediately.";
    } else if (normalizedDescription) {
      deadline = "For most other Class C conditions, HPD generally allows 24 hours from the notice before penalties may apply.";
    }
    return `HPD classifies this as immediately hazardous. ${deadline}`;
  }
  return "HPD did not provide a recognized violation class for this record.";
}

export function explainHpdCurrentStatus(value) {
  const code = normalizeCode(value).replace(/-/g, " ");
  if (!code) return null;
  const explanations = {
    "VIOLATION OPEN": "HPD's latest status says this violation is still open.",
    "NOV SENT OUT": "HPD sent the violation notice to the owner. The record remains open.",
    "NOV CERTIFIED ON TIME": "The owner told HPD the problem was fixed on time. The record may remain open while HPD's review period is completed.",
    "NOV CERTIFIED LATE": "The owner told HPD the problem was fixed, but the paperwork was late. HPD still lists the violation as open.",
    "CERTIFICATION POSTPONMENT GRANTED": "HPD gave the owner more time to correct this problem. Check the revised deadline in the official record.",
    "CERTIFICATION POSTPONEMENT GRANTED": "HPD gave the owner more time to correct this problem. Check the revised deadline in the official record.",
    "CERTIFICATION POSTPONMENT DENIED": "HPD did not give the owner more time. The original correction deadline still applies.",
    "CERTIFICATION POSTPONEMENT DENIED": "HPD did not give the owner more time. The original correction deadline still applies.",
    "FALSE CERTIFICATION": "HPD reinspected and found that the problem had not been properly corrected. The violation remains open.",
    "CIV14 MAILED": "HPD mailed a civil-penalty notice related to this violation.",
    "VIOLATION WILL BE REINSPECTED": "HPD lists this violation for another inspection.",
    "DEFECT LETTER ISSUED": "HPD recorded that the physical problem appeared corrected, but required paperwork was missing. The violation remains open.",
    "NOT COMPLIED WITH": "A follow-up inspection found that the problem was still present on the date recorded by HPD.",
    "FIRST NO ACCESS TO RE INSPECT VIOLATION": "HPD tried to reinspect but could not access the area. The condition was not confirmed as fixed.",
    "SECOND NO ACCESS TO RE INSPECT VIOLATION": "HPD tried a second time to reinspect but could not access the area. The condition was not confirmed as fixed.",
    "VIOLATION DISMISSED": "HPD lists this violation as dismissed. Check the official record for the reason.",
    "VIOLATION REOPEN": "HPD reopened this violation, so it is active again in the agency's records.",
    "VIOLATION CLOSED": "HPD marks this violation closed. This may follow an inspection or the owner's correction certification; it does not guarantee the problem cannot return.",
    "INFO NOV SENT OUT": "HPD sent a notice about an order affecting the property. This is an order notice, not a standard repair violation.",
    "INVALID CERTIFICATION": "HPD did not accept the owner's proof that the problem was fixed. The violation remains open.",
    "COMPLIED IN ACCESS AREA": "HPD confirmed the condition was corrected in the areas it could access, but could not verify every affected area.",
  };
  return explanations[code] ?? `HPD's latest status: ${humanizeAgencyText(value)}.`;
}

export function summarizeHpdViolation(value) {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return "HPD recorded a housing-code violation but did not include a readable description.";
  const text = raw.toUpperCase();
  const rules = [
    [/\b(LEAD|LEAD[- ]BASED PAINT)\b/, "A lead-paint condition was recorded."],
    [/\bMOLD\b|\bMILDEW\b/, "A mold or mildew condition was recorded."],
    [/\bNO HEAT\b|\bHEAT SYSTEM\b|\bHEATING SYSTEM\b/, "A problem with the building's heat or heating system was recorded."],
    [/\bHOT WATER\b/, "A hot-water problem was recorded."],
    [/\bWATER LEAK\b|\bLEAK(?:ING)?\b|\bWATER INFILTRATION\b/, "A water leak or water entering the building was recorded."],
    [/\bROACH(?:ES)?\b|\bCOCKROACH(?:ES)?\b|\bMICE\b|\bRATS\b|\bRODENT/, "A pest or rodent condition was recorded."],
    [/\bWINDOW GUARD/, "A window-guard safety issue was recorded."],
    [/\bSMOKE DETECTOR/, "A smoke-detector issue was recorded."],
    [/\bCARBON MONOXIDE/, "A carbon-monoxide safety-device issue was recorded."],
    [/\bSELF[- ]CLOSING DOOR|\bFIRE DOOR/, "A fire-door or self-closing-door issue was recorded."],
    [/\bELEVATOR/, "An elevator issue was recorded."],
    [/\bELECTRIC|\bWIRING|\bOUTLET/, "An electrical issue was recorded."],
    [/\bPLUMBING|\bTOILET|\bSINK|\bDRAIN|\bSEWER/, "A plumbing or drainage issue was recorded."],
    [/\bPAINT|\bPLASTER/, "A paint or plaster condition was recorded."],
    [/\bFIRE ESCAPE/, "A fire-escape issue was recorded."],
    [/\bSTAIR|\bHANDRAIL/, "A stairway or handrail issue was recorded."],
    [/\bSTRUCTURAL|\bCEILING|\bFLOOR/, "A building-structure or surface condition was recorded."],
  ];
  return rules.find(([pattern]) => pattern.test(text))?.[1]
    ?? `HPD recorded this housing-code issue: ${humanizeAgencyText(raw)}`;
}

export function summarizeHpdComplaintCategory(value) {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return "Reported housing problem";
  const exact = normalizeCode(raw);
  if (MAJOR_CATEGORY_LABELS.has(exact)) return MAJOR_CATEGORY_LABELS.get(exact);
  if (DETAIL_LABELS.has(exact)) return DETAIL_LABELS.get(exact);
  const combined = raw.split(" / ").map((part) => {
    const code = normalizeCode(part);
    return MAJOR_CATEGORY_LABELS.get(code) ?? DETAIL_LABELS.get(code) ?? humanizeAgencyText(part);
  });
  return [...new Set(combined)].join(" — ");
}

export function explainHpdComplaintStatus(statuses = [], descriptions = []) {
  const codes = [...new Set(statuses.map(normalizeCode).filter(Boolean))];
  const detailValues = [...new Set(descriptions.filter((value) => typeof value === "string" && value.trim()))];
  const detailText = detailValues.join("; ");
  const detail = normalizeCode(detailText);
  const hasClosed = codes.some((code) => ["CLOSE", "CLOSED", "RESOLVED"].includes(code));
  const hasOpen = codes.some((code) => ["OPEN", "ACTIVE"].includes(code));
  const hasPending = codes.some((code) => ["PENDING", "IN PROGRESS", "DISPATCHED"].includes(code));

  let status = "Status not provided";
  if (hasClosed && hasOpen) status = "Some reported issues are open; others are closed in HPD records";
  else if (hasOpen) status = "Still open in HPD records";
  else if (hasClosed) status = "Marked closed by HPD";
  else if (hasPending) status = "Waiting for HPD follow-up";
  else if (codes.length) status = `HPD status: ${codes.map(humanizeAgencyText).join(" / ")}`;

  let summary = "This is a report made to HPD. A complaint does not by itself mean HPD confirmed a violation.";
  if (hasClosed && hasOpen) {
    summary = "HPD lists some reported problems as open and others as closed. These records do not confirm whether the problems are still present today.";
  } else if (/NO VIOLATION ISSUED/.test(detail) && detailValues.length === 1) {
    summary = "HPD's record says it did not issue a violation after this report. The report is still part of the building's history.";
  } else if (/NO VIOLATION ISSUED/.test(detail)) {
    summary = "HPD's follow-up notes say no violation was issued for at least one reported problem.";
  } else if (/NO ACCESS|NO ENTRY|UNABLE TO ACCESS/.test(detail)) {
    summary = "HPD's record says the inspector could not get into the reported area.";
  } else if (/DUPLICATE/.test(detail)) {
    summary = "HPD marked this report as a duplicate of another report.";
  } else if (detailValues.length === 1) {
    summary = `HPD's follow-up: ${humanizeAgencyText(detailValues[0])}`;
  } else if (detailValues.length > 1) {
    summary = "HPD recorded different follow-up notes for the reported problems. Open the original wording to review each note.";
  } else if (hasClosed) {
    summary = "HPD marks this report as closed. That does not confirm the condition was repaired or that it cannot return.";
  } else if (hasOpen) {
    summary = "HPD still lists this report as open. This is a complaint record, not a confirmed violation.";
  } else if (hasPending) {
    summary = "HPD lists this report as awaiting follow-up. A complaint is not itself a confirmed violation.";
  }

  return { status, summary };
}

export function summarizeDobRecord(value) {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return "The city did not include a description for this record.";
  const text = raw.toUpperCase();
  const rules = [
    [/\bFIRE\b|\bFIRE SAFETY\b/, "This DOB record concerns fire safety."],
    [/\bELEVATOR\b/, "This DOB record concerns an elevator."],
    [/\bBOILER\b|\bHEATING EQUIPMENT\b/, "This DOB record concerns a boiler or heating equipment."],
    [/\bELECTRIC|\bWIRING|\bELECTRICAL/, "This DOB record concerns electrical work or equipment."],
    [/\bPLUMBING|\bDRAIN|\bSEWER/, "This DOB record concerns plumbing or drainage."],
    [/\bGAS\b|\bGAS LINE\b/, "This DOB record concerns gas equipment or piping."],
    [/\bFACADE\b|\bEXTERIOR WALL\b/, "This DOB record concerns the building's outside wall or facade."],
    [/\bSTRUCTURAL\b|\bFOUNDATION\b|\bLOAD[- ]BEARING/, "This DOB record concerns the building's structure."],
    [/\bCONSTRUCTION\b|\bWORK WITHOUT A PERMIT\b|\bPERMIT\b/, "This DOB record concerns construction work or a building permit."],
    [/\bOCCUPANCY\b|\bILLEGAL USE\b/, "This DOB record concerns how the building or space is being used."],
    [/\bSIDEWALK SHED\b|\bSCAFFOLD/, "This DOB record concerns a sidewalk shed or scaffold."],
  ];
  return rules.find(([pattern]) => hasAny(text, pattern))?.[1]
    ?? `The city record describes: ${humanizeAgencyText(raw)}`;
}

export function simplifyDobRecordStatus(value) {
  const code = normalizeCode(value);
  if (!code) return "Status not provided";
  if (["OPEN", "ACTIVE"].includes(code)) return "Still listed as open";
  if (["CLOSED", "CLOSE", "RESOLVED"].includes(code)) return "Marked closed in agency records";
  if (["PENDING", "IN PROGRESS"].includes(code)) return "Waiting for agency follow-up";
  if (["DISMISSED", "VACATED"].includes(code)) return "Dismissed or withdrawn in agency records";
  return humanizeAgencyText(value);
}

export function explainHpdRentImpairing() {
  return "HPD marks this as a serious fire hazard or a serious threat to life, health, or safety if it is not corrected. This flag does not prove the condition is still present today or, by itself, give a tenant permission to stop paying rent.";
}
