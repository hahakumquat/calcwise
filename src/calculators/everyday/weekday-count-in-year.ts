import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

export default defineCalculator({
  slug: 'weekday-count-in-year',
  title: 'How Many Fridays (Any Weekday) in a Year',
  category: 'everyday',
  description: 'Count how many Mondays, Fridays or any other weekday fall in a given year, with all seven weekday counts shown side by side and the leap year rule.',
  keywords: ['how many fridays in 2027', 'how many mondays in a year', 'weekday count in a year', '53 fridays', 'how many sundays in a year', 'number of weekdays in a year'],
  updated: '2026-12-02',
  inputs: [
    { id: 'year', label: 'Year', type: 'number', default: 2027, min: 1583, max: 9999, step: 1, info: 'A four-digit year from 1583 to 9999 (the Gregorian calendar).' },
    {
      id: 'weekday', label: 'Weekday', type: 'select', default: '5',
      options: NAMES.map((n, i) => ({ value: String(i), label: n })),
      info: 'The day of the week you want to count.',
    },
  ],
  outputs: [
    { id: 'count', label: 'Occurrences in the year', format: 'integer', primary: true, info: 'How many times that weekday falls in the year: 52 or 53.' },
    { id: 'days', label: 'Days in the year', format: 'integer', info: '365, or 366 in a leap year.' },
    { id: 'jan1', label: 'January 1 falls on', format: 'text', info: 'The weekday of January 1. That weekday gets the extra day in a common year.' },
  ],
  compute: (v) => {
    const y = num(v.year), w = Number(v.weekday);
    if (y === null || v.weekday === null || v.weekday === '') return { count: null };
    if (!Number.isInteger(y) || y < 1583 || y > 9999) return { count: null, error: 'Enter a whole year from 1583 to 9999.' };
    if (!Number.isInteger(w) || w < 0 || w > 6) return { count: null };
    const leap = isLeap(y);
    const days = leap ? 366 : 365;
    const d = new Date(Date.UTC(2000, 0, 1));
    d.setUTCFullYear(y);
    const jan1 = d.getUTCDay();
    // 52 full weeks, plus the extra 1 (common) or 2 (leap) days starting at jan1
    const counts = NAMES.map((_, i) => 52 + (i === jan1 || (leap && i === (jan1 + 1) % 7) ? 1 : 0));
    const count = counts[w];
    const extras = leap ? `${NAMES[jan1]} and ${NAMES[(jan1 + 1) % 7]}` : NAMES[jan1];
    return {
      count, days, jan1: NAMES[jan1],
      tone: count === 53 ? 'good' : 'ok',
      badge: count === 53 ? '53 (a long year)' : '52',
      note: `${y} has ${days} days (${leap ? 'a leap year' : 'not a leap year'}), which is 52 weeks plus ${leap ? '2 days' : '1 day'}. The extra ${leap ? 'days are' : 'day is'} ${extras}, so ${leap ? 'those weekdays occur' : `${NAMES[jan1]} occurs`} 53 times.`,
      chart: {
        type: 'bar',
        title: `Weekday counts in ${y}`,
        categories: NAMES.map((n) => n.slice(0, 3)),
        series: [{ name: 'Days', values: counts }],
        format: { format: 'integer' },
        highlight: w,
      },
      steps: [
        `${y} ${leap ? 'is' : 'is not'} a leap year, so it has ${days} days = 52 weeks + ${days - 364} ${days - 364 === 1 ? 'day' : 'days'}`,
        `January 1, ${y} is a ${NAMES[jan1]}, so the extra ${leap ? 'days are' : 'day is'} ${extras}`,
        `All seven counts: ${NAMES.map((n, i) => `${n} ${counts[i]}`).join(', ')}`,
      ],
    };
  },
  content: {
    formula: ['Days in year = 365, or 366 if divisible by 4 and not by 100, or divisible by 400', 'Every weekday occurs 52 times, plus 1 for the weekday of January 1', 'In a leap year the weekday after January 1 also gets one extra'],
    body: [
      'A year has 365 or 366 days, which is 52 full weeks plus one or two leftover days. Every weekday occurs 52 times, and the leftover days decide which weekdays occur a 53rd time.',
      'In a common year the extra day is the weekday of January 1, and in a leap year the extras are the weekdays of January 1 and January 2. That is why some years have 53 Fridays, which matters for people paid every Friday or counting weekly habits.',
      'Pick a year and a weekday to see its count, and the chart and steps list all seven.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['January 1, 2027 is a Friday. 2027 is not a leap year, so it is 52 weeks plus one extra day, and that day is a Friday. So 2027 has 53 Fridays and 52 of every other weekday. In 2028, a leap year, January 1 is a Saturday, so Saturday and Sunday each occur 53 times.'],
      },
    ],
    faq: [
      { q: 'How many Fridays are in 2027?', a: '53. January 1, 2027 is a Friday and 2027 is not a leap year, so Friday is the one weekday that occurs 53 times.' },
      { q: 'How many weeks are in a year?', a: 'A year is 52 weeks plus 1 day (365 days) or 52 weeks plus 2 days (366 days in a leap year).' },
      { q: 'Which years have 53 of a weekday?', a: 'Every year does. One weekday in a common year, and two weekdays in a leap year, occur 53 times.' },
      { q: 'How does the calculator find leap years?', a: 'A year is a leap year if it is divisible by 4 and not by 100, or divisible by 400. So 2028 is a leap year and 2100 is not.' },
    ],
    sources: [{ label: 'Leap year (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Leap_year' }],
  },
  related: ['paychecks-per-year', 'leap-year-checker', 'workdays-left-in-year', 'week-number', 'leaf-bag-count'],
  examples: [
    // 2027 not leap; Jan 1 2027 is Friday -> Fridays 53
    { values: { year: 2027, weekday: '5' }, expect: { count: 53, days: 365, jan1: 'Friday' } },
    { values: { year: 2027, weekday: '1' }, expect: { count: 52 } },
    // 2028 leap; Jan 1 Saturday -> Saturday and Sunday 53
    { values: { year: 2028, weekday: '6' }, expect: { count: 53, days: 366, jan1: 'Saturday' } },
    { values: { year: 2028, weekday: '0' }, expect: { count: 53 } },
    { values: { year: 2028, weekday: '5' }, expect: { count: 52 } },
  ],
});
