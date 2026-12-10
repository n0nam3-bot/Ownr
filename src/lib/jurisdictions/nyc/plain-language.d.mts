export function humanizeAgencyText(value: string | null | undefined): string;
export function explainHpdViolationClass(value: string | null | undefined, description?: string | null): string;
export function explainHpdCurrentStatus(value: string | null | undefined): string | null;
export function summarizeHpdViolation(value: string | null | undefined): string;
export function summarizeHpdComplaintCategory(value: string | null | undefined): string;
export function explainHpdComplaintStatus(statuses?: string[], descriptions?: string[]): { status: string; summary: string };
export function simplifyDobRecordStatus(value: string | null | undefined): string;
export function explainHpdRentImpairing(): string;
export function summarizeDobRecord(value: string | null | undefined): string;
