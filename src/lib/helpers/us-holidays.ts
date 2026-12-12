/**
 * US federal holidays (5 U.S.C. 6103; OPM federal holidays list), as observed by federal agencies.
 * A holiday on a Saturday is observed the Friday before; on a Sunday, the Monday after.
 * All dates are UTC midnight Dates, matching parseDate() in ../math.
 */
const DAY = 86400000;

const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** nth (1-based) given weekday (0 = Sunday) of a month. */
function nthWeekday(y: number, m: number, wd: number, n: number): Date {
  const first = utc(y, m, 1).getUTCDay();
  return utc(y, m, 1 + ((wd - first + 7) % 7) + (n - 1) * 7);
}

function lastWeekday(y: number, m: number, wd: number): Date {
  const end = utc(y, m + 1, 0);
  return new Date(end.getTime() - ((end.getUTCDay() - wd + 7) % 7) * DAY);
}

function observed(d: Date): Date {
  const dow = d.getUTCDay();
  if (dow === 6) return new Date(d.getTime() - DAY);
  if (dow === 0) return new Date(d.getTime() + DAY);
  return d;
}

/** The 11 federal holidays whose actual date falls in `year`, as actual (unshifted) dates. */
function actualHolidays(y: number): { name: string; date: Date }[] {
  return [
    { name: "New Year's Day", date: utc(y, 1, 1) },
    { name: 'Martin Luther King Jr. Day', date: nthWeekday(y, 1, 1, 3) },
    { name: "Washington's Birthday", date: nthWeekday(y, 2, 1, 3) },
    { name: 'Memorial Day', date: lastWeekday(y, 5, 1) },
    { name: 'Juneteenth', date: utc(y, 6, 19) },
    { name: 'Independence Day', date: utc(y, 7, 4) },
    { name: 'Labor Day', date: nthWeekday(y, 9, 1, 1) },
    { name: 'Columbus Day', date: nthWeekday(y, 10, 1, 2) },
    { name: 'Veterans Day', date: utc(y, 11, 11) },
    { name: 'Thanksgiving Day', date: nthWeekday(y, 11, 4, 4) },
    { name: 'Christmas Day', date: utc(y, 12, 25) },
  ];
}

/**
 * Observed dates of the 11 holidays that belong to `year`, sorted. Note a Saturday Jan 1 is observed
 * on Dec 31 of the previous year, so the result can contain a date outside `year`;
 * use isUsFederalHoliday() or usHolidaySet() when checking a date range.
 */
export function usFederalHolidays(year: number): { name: string; date: Date }[] {
  return actualHolidays(year).map((h) => ({ name: h.name, date: observed(h.date) }));
}

/** Set of ISO dates (yyyy-mm-dd) observed as holidays that could touch years first..last (handles year boundaries). */
export function usHolidaySet(firstYear: number, lastYear: number): Set<string> {
  const s = new Set<string>();
  for (let y = firstYear - 1; y <= lastYear + 1; y++) for (const h of usFederalHolidays(y)) s.add(iso(h.date));
  return s;
}

export function isUsFederalHoliday(d: Date): boolean {
  return usHolidaySet(d.getUTCFullYear(), d.getUTCFullYear()).has(iso(d));
}

/** Number of observed federal holidays that fall Mon-Fri within [start, start + count days) (start inclusive). */
export function countUsHolidaysOnWeekdays(start: Date, count: number): number {
  if (count <= 0) return 0;
  const end = new Date(start.getTime() + (count - 1) * DAY);
  const set = usHolidaySet(start.getUTCFullYear(), end.getUTCFullYear());
  let n = 0;
  for (const k of set) {
    const t = Date.parse(k);
    if (t >= start.getTime() && t <= end.getTime()) {
      const w = new Date(t).getUTCDay();
      if (w !== 0 && w !== 6) n++;
    }
  }
  return n;
}
