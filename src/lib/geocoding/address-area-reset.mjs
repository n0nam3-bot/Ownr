/**
 * Decide when editing an address should return area selection to automatic mode.
 * Keep a manually selected area while correcting a non-empty address. Once the
 * field is cleared, reset immediately and keep automatic mode for the next entry.
 */
export function shouldResetAreaToAutomatic(previousQuery, nextQuery, regionMode) {
  return !nextQuery.trim() || !previousQuery.trim() || regionMode === "suggestion";
}
