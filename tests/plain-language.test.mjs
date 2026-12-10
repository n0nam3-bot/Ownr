import test from "node:test";
import assert from "node:assert/strict";
import {
  explainHpdComplaintStatus,
  explainHpdCurrentStatus,
  explainHpdRentImpairing,
  explainHpdViolationClass,
  humanizeAgencyText,
  simplifyDobRecordStatus,
  summarizeDobRecord,
  summarizeHpdComplaintCategory,
  summarizeHpdViolation,
} from "../src/lib/jurisdictions/nyc/plain-language.mjs";

test("turns common HPD complaint categories into clear everyday language", () => {
  assert.equal(summarizeHpdComplaintCategory("HEAT/HOT WATER / NO HEAT"), "Heat or hot water — No heat");
  assert.equal(summarizeHpdComplaintCategory("PAINT/PLASTER / PEELING PAINT"), "Paint or plaster — Peeling paint");
  assert.equal(summarizeHpdComplaintCategory("MOLD"), "Mold");
  assert.equal(summarizeHpdComplaintCategory("UNKNOWN CATEGORY / OTHER THING"), "Unknown category — Other thing");
});

test("summarizes known HPD violation wording but preserves safe plain wording for unknown items", () => {
  assert.match(summarizeHpdViolation("REPAIR THE HEAT SYSTEM"), /heat or heating system/i);
  assert.match(summarizeHpdViolation("REMOVE MOLD FROM WALL"), /mold or mildew/i);
  assert.match(summarizeHpdViolation("REPAIR THE UNKNOWN BALCONY FIXTURE"), /unknown balcony fixture/i);
});

test("explains HPD violation classes without changing the official classification", () => {
  assert.match(explainHpdViolationClass("A"), /non-hazardous.*90 days/i);
  assert.match(explainHpdViolationClass("B"), /hazardous.*30 days/i);
  assert.match(explainHpdViolationClass("C"), /immediately hazardous.*21 days.*14 days.*immediate action.*24 hours/i);
  assert.match(explainHpdViolationClass("C", "LEAD-BASED PAINT"), /21 days/i);
  assert.match(explainHpdViolationClass("C", "REPAIR SELF-CLOSING DOOR"), /14 days/i);
  assert.match(explainHpdViolationClass("C", "NO HEAT"), /immediately/i);
  assert.match(explainHpdViolationClass("I"), /people may not stay in the affected space/i);
});

test("explains complaint status without confusing reports with violations", () => {
  const noViolation = explainHpdComplaintStatus(["CLOSE"], ["No violation issued."]);
  assert.equal(noViolation.status, "Marked closed by HPD");
  assert.match(noViolation.summary, /did not issue a violation/i);

  const open = explainHpdComplaintStatus(["OPEN"], []);
  assert.equal(open.status, "Still open in HPD records");
  assert.match(open.summary, /complaint record, not a confirmed violation/i);
});

test("humanizes DOB status and agency wording without inventing coded meanings", () => {
  assert.equal(simplifyDobRecordStatus("PENDING"), "Waiting for agency follow-up");
  assert.equal(simplifyDobRecordStatus("CLOSED"), "Marked closed in agency records");
  assert.equal(humanizeAgencyText("FIRE_ESCAPE / ACCESS REQUIRED"), "Fire escape / access required");
  assert.equal(humanizeAgencyText("A1"), "Agency code A1");
});

test("explains HPD serious-risk flag in plain language", () => {
  assert.match(explainHpdRentImpairing(), /serious fire hazard or a serious threat to life, health, or safety/i);
  assert.match(explainHpdRentImpairing(), /does not.*permission to stop paying rent/i);
});


test("explains mixed complaint outcomes without implying the whole report is resolved", () => {
  const mixed = explainHpdComplaintStatus(["OPEN", "CLOSE"], ["No violation issued.", "Inspector unable to access."]);
  assert.match(mixed.status, /some reported issues are open.*others are closed/i);
  assert.match(mixed.summary, /some reported problems as open and others as closed/i);
  assert.match(mixed.summary, /do not confirm whether the problems are still present/i);
});

test("summarizes common DOB record types without inventing a violation meaning", () => {
  assert.equal(summarizeDobRecord("FIRE ESCAPE OBSTRUCTION"), "Fire safety");
  assert.equal(summarizeDobRecord("ELEVATOR"), "Elevator");
  assert.equal(summarizeDobRecord("BOILER"), "Boiler or heating equipment");
  assert.equal(summarizeDobRecord("UNFAMILIAR RECORD CODE 73"), "Unfamiliar record code 73");
  assert.doesNotMatch(summarizeDobRecord("BOILER"), /This DOB record concerns/);
  assert.equal(summarizeDobRecord(null), "Description not provided by DOB.");
});


test("explains common HPD violation status updates in everyday language", () => {
  assert.match(explainHpdCurrentStatus("NOT COMPLIED WITH"), /follow-up inspection found that the problem was still present/i);
  assert.match(explainHpdCurrentStatus("FALSE CERTIFICATION"), /reinspected and found/i);
  assert.match(explainHpdCurrentStatus("VIOLATION CLOSED"), /does not guarantee the problem cannot return/i);
  assert.match(explainHpdCurrentStatus("FIRST NO ACCESS TO RE-INSPECT VIOLATION"), /could not access the area/i);
  assert.equal(explainHpdCurrentStatus(null), null);
});


test("understands the correctly spelled HPD certification postponement statuses", () => {
  assert.match(explainHpdCurrentStatus("CERTIFICATION POSTPONEMENT GRANTED"), /gave the owner more time/);
  assert.match(explainHpdCurrentStatus("CERTIFICATION POSTPONEMENT DENIED"), /did not give the owner more time/);
});
