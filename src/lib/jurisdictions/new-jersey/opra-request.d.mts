type NjOpraParcel = {
  municipality?: string | null;
  county?: string | null;
  block?: string | null;
  lot?: string | null;
  qualifier?: string | null;
  parcelId?: string | null;
};
type NjOpraRequestResult = {
  query?: string | null;
  properties?: readonly NjOpraParcel[] | null;
} | null | undefined;

/** Build a visitor-editable OPRA request draft; this function does not submit it. */
export function buildNjOpraRequestTemplate(result: NjOpraRequestResult): string;
