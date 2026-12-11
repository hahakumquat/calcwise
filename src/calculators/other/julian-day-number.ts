import { defineCalculator } from '../../lib/types';
import { parseDate, DAY_MS } from '../../lib/math';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const UNIX_JDN = 2440588; // JDN of 1970-01-01

// Fliegel and Van Flandern style integer arithmetic for Gregorian dates.
function jdn(y: number, m: number, d: number): number {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}

export default defineCalculator({
  slug: 'julian-day-number',
  title: 'Julian Day Number and Day of Year',
  category: 'other',
  description: 'Convert any Gregorian date to its Julian Day Number and Julian Date, and see the day of the year, days left, weekday and days since 1970.',
  keywords: ['julian day number', 'julian date calculator', 'julian date today', 'what day of the year is it', 'day of year calculator', 'JDN', 'ordinal date'],
  updated: '2026-12-11',
  inputs: [
    { id: 'date', label: 'Date', type: 'date', default: '2027-01-01', info: 'A Gregorian calendar date from the year 1583 to 9999.' },
  ],
  outputs: [
    { id: 'jdn', label: 'Julian Day Number', format: 'integer', primary: true, info: 'The count of whole days since the astronomical epoch. A JDN begins at noon Universal Time and lasts until the next noon.' },
    { id: 'jd', label: 'Julian Date at 00:00 UT', format: 'number', precision: 1, info: 'The Julian Day Number minus 0.5, because midnight is half a day before the JDN starts at noon.' },
    { id: 'dayOfYear', label: 'Day of the year', format: 'integer', info: 'January 1 is day 1. This is also what factories and some software call a "Julian date".' },
    { id: 'daysLeft', label: 'Days left in the year', format: 'integer', info: 'Days after this date through December 31.' },
    { id: 'weekday', label: 'Weekday', format: 'text', info: 'The day of the week of your date.' },
    { id: 'sinceEpoch', label: 'Days since 1970-01-01', format: 'integer', info: 'Days since the Unix epoch date. Negative before 1970.' },
  ],
  compute: (v) => {
    const d = parseDate(v.date);
    if (!d) return { jdn: null };
    const y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, day = d.getUTCDate();
    if (y < 1583 || y > 9999) return { jdn: null, error: 'Use a date from the year 1583 to 9999 (Gregorian calendar).' };
    const j = jdn(y, m, day);
    const doy = Math.round((d.getTime() - Date.UTC(y, 0, 1)) / DAY_MS) + 1;
    const total = isLeap(y) ? 366 : 365;
    const weekday = WEEKDAYS[d.getUTCDay()];
    return {
      jdn: j,
      jd: j - 0.5,
      dayOfYear: doy,
      daysLeft: total - doy,
      weekday,
      sinceEpoch: j - UNIX_JDN,
      badge: `Day ${doy} of ${total}`,
      chart: {
        type: 'donut',
        title: `${y} so far`,
        format: { format: 'integer', suffix: 'days' },
        slices: [
          { label: 'Days done', value: doy },
          { label: 'Days left', value: total - doy },
        ],
        centerValue: String(doy),
        centerLabel: `of ${total}`,
      },
      steps: [
        `JDN = ${j} (integer formula for ${v.date})`,
        `Julian Date at 00:00 UT = ${j} − 0.5 = ${j - 0.5}`,
        `Day of the year = ${doy} of ${total}`,
        `Days since 1970-01-01 = ${j} − ${UNIX_JDN} = ${j - UNIX_JDN}`,
      ],
    };
  },
  content: {
    formula: [
      "a = floor((14 − month) ÷ 12), y' = year + 4800 − a, m' = month + 12a − 3",
      "JDN = day + floor((153m' + 2) ÷ 5) + 365y' + floor(y'÷4) − floor(y'÷100) + floor(y'÷400) − 32045",
      'Days since 1970-01-01 = JDN − 2440588',
    ],
    body: [
      'The Julian Day Number counts days continuously from a fixed starting point, so subtracting two of them gives the exact number of days between two dates with no month or leap-year rules. Astronomers use it, and so do spreadsheet and software tools. For example, 2000-01-01 is JDN 2451545.',
      'The Julian Day starts at noon Universal Time, a convention from astronomy that keeps a whole night of observing on one day number. The Julian Date at midnight is therefore the JDN minus 0.5, which is why 2000-01-01 at 00:00 UT is 2451544.5.',
      'Three things share the word Julian. The Julian Day is this count. The Julian calendar is the old calendar replaced by the Gregorian one. And in many factories, food labels and logistics systems, a "Julian date" just means the day of the year, 1 to 366. This calculator shows both the count and the day of the year.',
      'It covers Gregorian dates from 1583 to 9999 only. Dates in the Julian calendar need a different formula.',
    ],
    faq: [
      { q: 'What is the Julian Day Number of today?', a: 'Leave the date on a day you want and read the first result. For example, 2027-01-01 is 2461407 and 2026-12-31 is 2461406.' },
      { q: 'Is a Julian day the same as the Julian calendar or the day of the year?', a: 'No. The Julian Day is a continuous day count, the Julian calendar is an old calendar, and in industry a "Julian date" often means the day of the year (January 1 is 1).' },
      { q: 'Why does the Julian Day start at noon?', a: 'Astronomers wanted a night of observing to fall on one date, so the day changes at noon Universal Time. Midnight is half a day earlier, so subtract 0.5.' },
      { q: 'How are leap years handled?', a: 'The formula includes the Gregorian rules: every 4th year is a leap year except century years not divisible by 400. 2028 has 366 days and 2100 has 365.' },
    ],
    sources: [{ label: 'Julian day (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Julian_day' }],
  },
  related: ['year-progress', 'leap-year-checker', 'week-number', 'unix-timestamp', 'date-difference'],
  examples: [
    // JDN 2451545 is the J2000 epoch day; JD at 00:00 = 2451544.5; Saturday; 10957 days since 1970.
    { values: { date: '2000-01-01' }, expect: { jdn: 2451545, jd: 2451544.5, dayOfYear: 1, daysLeft: 365, weekday: 'Saturday', sinceEpoch: 10957 } },
    { values: { date: '2027-01-01' }, expect: { jdn: 2461407, dayOfYear: 1, weekday: 'Friday', sinceEpoch: 20819 } },
    // 2026 is not a leap year, so Dec 31 is day 365; 2461407 - 1 = 2461406.
    { values: { date: '2026-12-31' }, expect: { jdn: 2461406, dayOfYear: 365, daysLeft: 0, weekday: 'Thursday', sinceEpoch: 20818 } },
    { values: { date: '1970-01-01' }, expect: { jdn: 2440588, weekday: 'Thursday', sinceEpoch: 0 } },
    // 2028 is a leap year: Dec 31 is day 366.
    { values: { date: '2028-12-31' }, expect: { jdn: 2462137, dayOfYear: 366, daysLeft: 0, weekday: 'Sunday', sinceEpoch: 21549 } },
  ],
});
