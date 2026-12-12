import { defineCalculator } from '../../lib/types';
import { parseDate, formatDate, num, DAY_MS } from '../../lib/math';
import { addMonths, isoDate } from '../../lib/helpers/everyday';
import { usHolidaySet } from '../../lib/helpers/us-holidays';

export default defineCalculator({
  slug: 'date-add',
  title: 'Add or Subtract Days to a Date',
  category: 'everyday',
  description: 'Add or subtract days, weeks, months and years from a date to find the resulting calendar date.',
  keywords: ['date calculator', 'days from today', 'days from now', 'subtract days', 'deadline', 'due date'],
  inputs: [
    { id: 'start', label: 'Start date', type: 'date', default: 'today', info: 'The date you are counting from. It counts as day 0.' },
    {
      id: 'op',
      label: 'Operation',
      type: 'select',
      segmented: true,
      default: 'add',
      info: 'Add moves forward in time (a future deadline); subtract moves back (a date in the past).',
      options: [
        { value: 'add', label: 'Add' },
        { value: 'sub', label: 'Subtract' },
      ],
    },
    { id: 'years', label: 'Years', type: 'number', default: 0, min: 0, step: 1, optional: true, info: 'Whole calendar years. Adding one year keeps the same day and month.' },
    { id: 'months', label: 'Months', type: 'number', default: 0, min: 0, step: 1, optional: true, info: 'Whole calendar months. If the day does not exist in the target month, the last day of that month is used.' },
    { id: 'weeks', label: 'Weeks', type: 'number', default: 0, min: 0, step: 1, optional: true, info: 'Whole weeks of exactly 7 days (or 5 business days when counting business days).' },
    { id: 'days', label: 'Days', type: 'number', default: 30, min: 0, step: 1, optional: true, info: 'Days to move. Calendar days include weekends; business days skip Saturdays and Sundays. 30 days is not always the same as one month.' },
    {
      id: 'unit',
      label: 'Count days as',
      type: 'select',
      segmented: true,
      default: 'calendar',
      info: 'Calendar days count every day. Business days count only Monday to Friday, and the start date is day 0. Weeks then count as 5 business days each.',
      options: [
        { value: 'calendar', label: 'Calendar days' },
        { value: 'business', label: 'Business days' },
      ],
    },
    {
      id: 'usHolidays',
      label: 'Skip US federal holidays',
      type: 'toggle',
      default: false,
      showWhen: { input: 'unit', is: 'business' },
      help: 'Observed dates: Saturday holidays move to Friday, Sunday holidays to Monday.',
      info: 'When on, the 11 US federal holidays (on their observed dates) are not counted as business days.',
    },
  ],
  outputs: [
    { id: 'result', label: 'Resulting date', format: 'text', primary: true, info: 'The calendar date you land on, with its day of the week.' },
    { id: 'iso', label: 'ISO date', format: 'text', info: 'The same date in the international yyyy-mm-dd format used by spreadsheets and software.' },
    { id: 'span', label: 'Total days moved', format: 'integer', info: 'The number of calendar days between the start date and the result.' },
  ],
  compute: (v) => {
    const d = parseDate(v.start);
    if (!d) return { result: null };
    const y = num(v.years) ?? 0;
    const m = num(v.months) ?? 0;
    const w = num(v.weeks) ?? 0;
    const dd = num(v.days) ?? 0;
    if (![y, m, w, dd].every(Number.isInteger)) return { result: null, error: 'Use whole numbers of years, months, weeks and days.' };
    const sign = v.op === 'sub' ? -1 : 1;
    const afterMonths = addMonths(d, sign * (y * 12 + m));
    const business = v.unit === 'business';
    let out: Date;
    let skipped = 0;
    if (business) {
      const n = w * 5 + dd;
      if (n > 200000) return { result: null, error: 'That is too many business days.' };
      const hol = v.usHolidays === 'on' ? usHolidaySet(afterMonths.getUTCFullYear() - 1, afterMonths.getUTCFullYear() + Math.ceil(n / 200) + 2) : new Set<string>();
      let cur = afterMonths;
      let counted = 0;
      while (counted < n) {
        cur = new Date(cur.getTime() + sign * DAY_MS);
        if (cur.getUTCFullYear() < 1 || cur.getUTCFullYear() > 9999) return { result: null, error: 'That date is out of range.' };
        const wd = cur.getUTCDay();
        if (wd !== 0 && wd !== 6 && !hol.has(isoDate(cur))) counted++;
        else skipped++;
      }
      out = cur;
    } else {
      out = new Date(afterMonths.getTime() + sign * (w * 7 + dd) * DAY_MS);
    }
    if (Number.isNaN(out.getTime()) || out.getUTCFullYear() < 1 || out.getUTCFullYear() > 9999) return { result: null, error: 'That date is out of range.' };
    const clamped = afterMonths.getUTCDate() !== d.getUTCDate();
    const calDays = Math.round(Math.abs(afterMonths.getTime() - d.getTime()) / DAY_MS);
    return {
      result: formatDate(out),
      iso: isoDate(out),
      span: Math.round(Math.abs(out.getTime() - d.getTime()) / DAY_MS),
      chart: business
        ? {
            type: 'bar',
            title: 'Calendar days moved',
            categories: ['Years + months', 'Business days counted', 'Weekends and holidays skipped'],
            series: [{ name: 'Days', values: [calDays, w * 5 + dd, skipped] }],
            format: { format: 'integer', suffix: 'days' },
          }
        : {
            type: 'bar',
            title: 'Days contributed by each part',
            categories: ['Years + months', 'Weeks', 'Days'],
            series: [{ name: 'Days', values: [calDays, Math.abs(w * 7), Math.abs(dd)] }],
            format: { format: 'integer', suffix: 'days' },
          },
      note: clamped ? 'The start day does not exist in the target month, so the last day of that month was used.' : undefined,
      steps: [
        `${sign > 0 ? '+' : '−'} ${y} years ${m} months → ${isoDate(afterMonths)}`,
        business
          ? `${sign > 0 ? '+' : '−'} ${w * 5 + dd} business days (${skipped} weekend${v.usHolidays === 'on' ? ' or holiday' : ''} days skipped) → ${isoDate(out)}`
          : `${sign > 0 ? '+' : '−'} ${w} weeks ${dd} days (${w * 7 + dd} days) → ${isoDate(out)}`,
      ],
    };
  },
  content: {
    formula: ['Result = start date ± (years and months on the calendar) ± (7 × weeks + days)', 'Business days: step one day at a time, counting a day only if it is Monday to Friday (and not an observed US federal holiday, if skipped), until the count is reached'],
    body: [
      'Years and months are applied first, on the calendar: adding one month to March 15 gives April 15, whatever the length of March. Weeks and days are then added as exact 24-hour days.',
      'If the target month is too short for the starting day — for example January 31 plus one month — the result is moved back to the last day of that month (February 28, or 29 in a leap year). This matches how most banks, contracts and spreadsheet functions such as EDATE behave.',
      'Choose “Business days” to move by working days instead: the calculator steps one day at a time in the chosen direction and counts only Monday to Friday, with each week counting as 5 business days. Turn on “Skip US federal holidays” to also pass over the 11 federal holidays on their observed dates (a Saturday holiday is observed on Friday, a Sunday holiday on Monday). Other holidays are not skipped.',
      'Typical uses include working out a 90-day return window, a notice period, a contract renewal, the end of a probation period or the date a certain number of weeks ago.',
    ],
    faq: [
      { q: 'Is the start date counted as day 0 or day 1?', a: 'Day 0. Adding 1 day to Monday gives Tuesday. If your rule says “within 10 days including today”, add 9.' },
      { q: 'Why not just treat a month as 30 days?', a: 'Because calendar months range from 28 to 31 days. Use the Days box with 30 if your rule really means 30 days rather than one month.' },
      { q: 'What date is 90 days from December 8, 2026?', a: 'March 8, 2027. Enter 90 in the Days box and leave months empty; the days are added as exact 24-hour days.' },
      { q: 'What is 10 business days from Monday, June 28, 2027?', a: 'Monday, July 12, 2027 when only weekends are skipped. With US federal holidays skipped it is Tuesday, July 13, 2027, because July 4 falls on a Sunday and is observed on Monday, July 5. Holidays of other countries or employers are not skipped.' },
      { q: 'What happens when I add a year to February 29?', a: 'The target year may not have a February 29, so the result moves to the last day of February. Adding one year to February 29, 2024 gives February 28, 2025. Leap years follow the Gregorian calendar rule.' },
    ],
    sources: [
      { label: 'Wikipedia: Gregorian calendar (leap year rule)', url: 'https://en.wikipedia.org/wiki/Gregorian_calendar' },
      { label: 'US Office of Personnel Management: Federal holidays', url: 'https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/' },
      { label: '5 U.S.C. 6103: Holidays', url: 'https://www.law.cornell.edu/uscode/text/5/6103' },
    ],
  },
  related: ['date-difference', 'age', 'time-duration', 'last-ship-date'],
  examples: [
    { values: { start: '2024-01-31', op: 'add', years: 0, months: 1, weeks: 0, days: 0 }, expect: { iso: '2024-02-29', result: 'Thu, February 29, 2024', span: 29 } },
    { values: { start: '2026-03-01', op: 'sub', years: 0, months: 0, weeks: 1, days: 3 }, expect: { iso: '2026-02-19', span: 10 } },
    { values: { start: '2025-11-12', op: 'add', years: 1, months: 2, weeks: 0, days: 30 }, expect: { iso: '2027-02-11' } },
    { values: { start: '2026-12-08', op: 'add', years: 0, months: 0, weeks: 0, days: 90 }, expect: { iso: '2027-03-08', span: 90 } },
    { values: { start: '2024-02-29', op: 'add', years: 1, months: 0, weeks: 0, days: 0 }, expect: { iso: '2025-02-28' } },
    { values: { start: '2026-03-31', op: 'sub', years: 0, months: 1, weeks: 0, days: 0 }, expect: { iso: '2026-02-28' } },
    { values: { start: '2024-01-31', op: 'add', years: 0, months: 1, weeks: 0, days: 1 }, expect: { iso: '2024-03-01' } },
    // Mon 2027-06-28 + 10 business days: 2 full weeks of weekdays = Mon 2027-07-12.
    { values: { start: '2027-06-28', op: 'add', years: 0, months: 0, weeks: 0, days: 10, unit: 'business', usHolidays: 'off' }, expect: { iso: '2027-07-12' } },
    // Same, but Sun Jul 4 is observed Mon Jul 5 (skipped), so the 10th business day is Tue 2027-07-13.
    { values: { start: '2027-06-28', op: 'add', years: 0, months: 0, weeks: 0, days: 10, unit: 'business', usHolidays: 'on' }, expect: { iso: '2027-07-13' } },
  ],
});
