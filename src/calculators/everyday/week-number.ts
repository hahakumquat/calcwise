import { defineCalculator } from '../../lib/types';
import { parseDate, formatDate, DAY_MS } from '../../lib/math';
import { isoDate } from '../../lib/helpers/everyday';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** ISO 8601 week and week-year of a UTC date. */
function isoWeek(d: Date): { week: number; year: number } {
  const dow = (d.getUTCDay() + 6) % 7; // Monday = 0
  const thursday = new Date(d.getTime() + (3 - dow) * DAY_MS);
  const year = thursday.getUTCFullYear();
  const jan1 = Date.UTC(year, 0, 1);
  return { week: Math.floor((thursday.getTime() - jan1) / DAY_MS / 7) + 1, year };
}

/** 28 December is always in the last ISO week of its year. */
const weeksInIsoYear = (y: number) => isoWeek(new Date(Date.UTC(y, 11, 28))).week;

export default defineCalculator({
  slug: 'week-number',
  title: 'ISO Week Number Calculator',
  category: 'everyday',
  description: 'Find the ISO 8601 week number of any date, the Monday and Sunday of that week, and whether the year has 52 or 53 weeks.',
  keywords: ['week number calculator', 'iso week number', 'what week is it', 'week of the year', 'how many weeks in a year', 'iso 8601 week', 'week 53'],
  updated: '2026-11-29',
  popular: false,
  inputs: [
    { id: 'date', label: 'Date', type: 'date', default: 'today', info: 'Any date. The calculator uses the ISO 8601 rule: weeks start on Monday and week 1 is the week that contains 4 January.' },
  ],
  outputs: [
    { id: 'week', label: 'ISO week number', format: 'integer', primary: true, info: 'Week 1 contains the first Thursday of the year, which is the same as the week containing 4 January.' },
    { id: 'isoYear', label: 'ISO week-year', format: 'text', info: 'The year the week belongs to. Early January can fall in week 52 or 53 of the previous year, and late December in week 1 of the next.' },
    { id: 'weekday', label: 'Weekday', format: 'text', info: 'The day of the week of your date.' },
    { id: 'monday', label: 'Week starts (Monday)', format: 'text', info: 'The Monday of the ISO week.' },
    { id: 'sunday', label: 'Week ends (Sunday)', format: 'text', info: 'The Sunday of the ISO week.' },
    { id: 'weeksInYear', label: 'Weeks in this ISO year', format: 'integer', info: '53 when 1 January is a Thursday, or in a leap year when 1 January is a Wednesday. Otherwise 52.' },
    { id: 'daysLeft', label: 'Days left in the calendar year', format: 'integer', info: 'Days from your date to 31 December of its calendar year.' },
  ],
  compute: (v) => {
    const d = parseDate(v.date);
    if (!d) return { week: null };
    const { week, year } = isoWeek(d);
    const dow = (d.getUTCDay() + 6) % 7;
    const mon = new Date(d.getTime() - dow * DAY_MS);
    const sun = new Date(mon.getTime() + 6 * DAY_MS);
    const total = weeksInIsoYear(year);
    const daysLeft = Math.round((Date.UTC(d.getUTCFullYear(), 11, 31) - d.getTime()) / DAY_MS);
    return {
      week,
      isoYear: String(year),
      weekday: WEEKDAYS[d.getUTCDay()],
      monday: formatDate(mon),
      sunday: formatDate(sun),
      weeksInYear: total,
      daysLeft,
      tone: 'ok',
      badge: `Week ${week} of ${total}`,
      chart: {
        type: 'scale',
        title: `Week ${week} of ${total} in ${year}`,
        min: 1,
        max: total,
        value: week,
        valueLabel: `Week ${week}`,
        bands: [
          { from: 1, to: total / 4, label: 'Q1', tone: 'neutral' },
          { from: total / 4, to: total / 2, label: 'Q2', tone: 'ok' },
          { from: total / 2, to: (total * 3) / 4, label: 'Q3', tone: 'neutral' },
          { from: (total * 3) / 4, to: total, label: 'Q4', tone: 'ok' },
        ],
        format: { format: 'integer' },
      },
      steps: [
        `${isoDate(d)} is a ${WEEKDAYS[d.getUTCDay()]}. The Thursday of its week is ${isoDate(new Date(d.getTime() + (3 - dow) * DAY_MS))}.`,
        `That Thursday falls in ${year}, so the ISO week-year is ${year}.`,
        `Week number = days from 1 January ${year} to that Thursday ÷ 7, rounded down, + 1 = ${week}.`,
      ],
      note: `${isoDate(d)} is in ISO week ${week} of ${year}, which runs ${formatDate(mon)} to ${formatDate(sun)}. ${year} has ${total} ISO weeks.`,
    };
  },
  content: {
    formula: [
      'ISO week = floor((days from 1 January to the Thursday of the date\'s week) ÷ 7) + 1',
      'A year has 53 ISO weeks if 1 January is a Thursday, or if it is a leap year and 1 January is a Wednesday. Otherwise 52.',
    ],
    body: [
      'ISO 8601 numbers weeks so that every week belongs to exactly one year. Weeks start on Monday, and week 1 is the week that contains the first Thursday of the year, which is also the week containing 4 January. The Thursday rule means a week belongs to the year that holds most of its days.',
      'That is why dates near New Year can surprise you. 1 January 2027 is a Friday, so it is still in week 53 of 2026. 29 December 2025 is a Monday, and its Thursday is 1 January 2026, so it is already week 1 of 2026. 2026 has 53 weeks because 1 January 2026 is a Thursday.',
      'ISO week numbers are common in payroll, planning and shipping. Other systems, such as US calendars that start weeks on Sunday, can number the same date differently, so check which rule your tool uses. Everything runs in your browser.',
    ],
    faq: [
      { q: 'What week is 31 December 2026?', a: '31 December 2026 is a Thursday and falls in ISO week 53 of 2026. 2026 has 53 weeks.' },
      { q: 'Why is 1 January 2027 in week 53?', a: '1 January 2027 is a Friday. Its week\'s Thursday is 31 December 2026, so the week belongs to 2026 and is week 53.' },
      { q: 'Can late December be week 1?', a: 'Yes. 29 December 2025 is a Monday whose Thursday is 1 January 2026, so it is week 1 of 2026.' },
      { q: 'When does a year have 53 weeks?', a: 'When 1 January is a Thursday, or when it is a leap year and 1 January is a Wednesday. 2026 has 53 weeks.' },
      { q: 'Does every country use ISO weeks?', a: 'No. The US and some other countries often start weeks on Sunday and number them differently. This calculator follows ISO 8601 only.' },
    ],
    sources: [{ label: 'ISO 8601 week date (overview)', url: 'https://en.wikipedia.org/wiki/ISO_week_date' }],
  },
  related: ['date-difference', 'year-progress', 'date-add', 'life-in-weeks', 'unix-timestamp'],
  examples: [
    // Thursday is its own anchor; 2026-12-31 is day index 364 from 1 Jan -> floor(364/7)+1 = 53
    { values: { date: '2026-12-31' }, expect: { week: 53, isoYear: '2026', weekday: 'Thursday', weeksInYear: 53, daysLeft: 0 } },
    // Friday; its Thursday is 2026-12-31 -> week 53 of 2026; 364 days left to 31 Dec 2027
    { values: { date: '2027-01-01' }, expect: { week: 53, isoYear: '2026', weekday: 'Friday', daysLeft: 364 } },
    // Monday; Thursday is 2026-01-01 -> index 0 -> week 1
    { values: { date: '2025-12-29' }, expect: { week: 1, isoYear: '2026', weekday: 'Monday', weeksInYear: 53, daysLeft: 2 } },
    // 2026-01-01 Thursday -> week 1; 2025 has 52 weeks (1 Jan 2025 is a Wednesday, not a leap year)
    { values: { date: '2026-01-01' }, expect: { week: 1, isoYear: '2026', weeksInYear: 53, daysLeft: 364 } },
    { values: { date: '2025-06-15' }, expect: { week: 24, isoYear: '2025', weekday: 'Sunday', weeksInYear: 52 } },
  ],
});
