/**
 * Parse dates from public-record datasets without relying on JavaScript's
 * implementation-dependent handling of compact dates such as YYYYMMDD.
 * Date-only values are treated as calendar dates in UTC so they never shift
 * to the previous/next day when rendered in a different server timezone.
 */
const MONTHS = new Map([
  ["jan", 1], ["feb", 2], ["mar", 3], ["apr", 4], ["may", 5], ["jun", 6],
  ["jul", 7], ["aug", 8], ["sep", 9], ["oct", 10], ["nov", 11], ["dec", 12],
]);

function makeCalendarDate(year, month, day) {
  const numericYear = Number(year);
  const numericMonth = Number(month);
  const numericDay = Number(day);
  const date = new Date(Date.UTC(numericYear, numericMonth - 1, numericDay));
  if (
    date.getUTCFullYear() !== numericYear ||
    date.getUTCMonth() !== numericMonth - 1 ||
    date.getUTCDate() !== numericDay
  ) return null;
  return date;
}

export function parsePublicDate(value) {
  if (value === null || value === undefined || value === "") return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;

  const raw = String(value).trim();
  if (!raw) return null;

  let year;
  let month;
  let day;
  let match;

  // DOB BIS civil-penalty exports use compact dates such as 19940609.
  if ((match = /^(\d{4})(\d{2})(\d{2})$/.exec(raw))) {
    [, year, month, day] = match;
  // ISO date and timestamp strings; preserve the published calendar date.
  } else if ((match = /^(\d{4})-(\d{2})-(\d{2})(?:$|[T\s])/.exec(raw))) {
    [, year, month, day] = match;
  // Explicit US dates sometimes occur in exported spreadsheets.
  } else if ((match = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?:$|[T\s])/.exec(raw))) {
    [, month, day, year] = match;
  // DOB exports also contain human-readable dates such as "Mar 3, 2018".
  } else if ((match = /^([A-Za-z]{3,9})\s+(\d{1,2}),?\s+(\d{4})(?:$|\s)/.exec(raw))) {
    const monthNumber = MONTHS.get(match[1].slice(0, 3).toLowerCase());
    if (!monthNumber) return null;
    return makeCalendarDate(match[3], monthNumber, match[2]);
  } else if ((match = /^(\d{1,2})-([A-Za-z]{3,9})-(\d{4})(?:$|\s)/.exec(raw))) {
    const monthNumber = MONTHS.get(match[2].slice(0, 3).toLowerCase());
    if (!monthNumber) return null;
    return makeCalendarDate(match[3], monthNumber, match[1]);
  } else {
    const timestamp = Date.parse(raw);
    return Number.isNaN(timestamp) ? null : new Date(timestamp);
  }

  return makeCalendarDate(year, month, day);
}

export function publicDateTimestamp(value) {
  return parsePublicDate(value)?.getTime() ?? 0;
}

export function formatPublicDate(value, fallback = "Date not provided") {
  const date = parsePublicDate(value);
  if (!date) return fallback;
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  const year = String(date.getUTCFullYear());
  return `${month}/${day}/${year}`;
}

export function formatPublicDateTime(value, fallback = "Date not provided") {
  const calendarDate = parsePublicDate(value);
  if (!calendarDate) return fallback;

  // Keep the published calendar date stable, but retain a real time component
  // when the source supplied a timestamp (parsePublicDate intentionally
  // normalizes ISO timestamps to midnight for date-only display and sorting).
  const timestamp = value instanceof Date ? value.getTime() : Date.parse(String(value));
  const timeDate = Number.isNaN(timestamp) ? calendarDate : new Date(timestamp);
  const datePart = formatPublicDate(calendarDate, fallback);
  const timePart = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  }).format(timeDate);
  return `${datePart} ${timePart}`;
}
