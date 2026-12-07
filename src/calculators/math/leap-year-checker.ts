import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

export default defineCalculator({
  slug: 'leap-year-checker',
  title: 'Leap Year Checker',
  category: 'math',
  description: 'Check whether a year is a leap year, how many days it has, how long February is, and the previous and next leap years. Uses the Gregorian rule.',
  keywords: ['leap year checker', 'is it a leap year', 'leap year calculator', 'next leap year', 'leap year rule', 'is 2100 a leap year', 'leap year formula'],
  updated: '2026-11-29',
  inputs: [
    { id: 'year', label: 'Year', type: 'number', default: 2024, min: 1, max: 9999, step: 1, info: 'A whole year number from 1 to 9999, such as 2024. Years before 1582 are counted by extending the Gregorian rule backwards.' },
  ],
  outputs: [
    { id: 'verdict', label: 'Result', format: 'text', primary: true, info: 'Whether the year is a leap year under the Gregorian rule.' },
    { id: 'days', label: 'Days in the year', format: 'text', info: '366 in a leap year, otherwise 365.' },
    { id: 'feb', label: 'Days in February', format: 'text', info: '29 in a leap year, otherwise 28.' },
    { id: 'next', label: 'Next leap year after', format: 'text', info: 'The first leap year after the year you entered.' },
    { id: 'prev', label: 'Previous leap year before', format: 'text', info: 'The latest leap year before the year you entered. Shown as none if there is not one from year 1 onward.' },
  ],
  compute: (v) => {
    const y = num(v.year);
    if (y === null) return { verdict: null };
    if (!Number.isInteger(y) || y < 1 || y > 9999) return { verdict: null, error: 'Enter a whole year from 1 to 9999.' };
    const leap = isLeap(y);
    let next = y + 1;
    while (!isLeap(next)) next++;
    let prev = y - 1;
    while (prev >= 1 && !isLeap(prev)) prev--;
    const reason = y % 400 === 0 ? `${y} is divisible by 400, so it is a leap year.`
      : y % 100 === 0 ? `${y} is divisible by 100 but not by 400, so it is not a leap year.`
      : y % 4 === 0 ? `${y} is divisible by 4 and not by 100, so it is a leap year.`
      : `${y} is not divisible by 4, so it is not a leap year.`;
    return {
      verdict: leap ? `${y} is a leap year` : `${y} is not a leap year`,
      days: leap ? '366' : '365',
      feb: leap ? '29' : '28',
      next: String(next),
      prev: prev >= 1 ? String(prev) : 'none',
      chart: (() => {
        const ys = Array.from({ length: 9 }, (_, i) => y - 4 + i).filter((x) => x >= 1 && x <= 9999);
        return {
          type: 'bar' as const,
          title: 'Days in February around this year',
          categories: ys.map(String),
          series: [{ name: 'Days in February', values: ys.map((x) => (isLeap(x) ? 29 : 28)) }],
          format: { format: 'integer' as const },
          highlight: ys.indexOf(y),
        };
      })(),
      tone: leap ? 'good' : 'ok',
      badge: leap ? 'Leap year' : 'Common year',
      steps: [reason, `Next leap year after ${y}: ${next}. Previous: ${prev >= 1 ? prev : 'none from year 1'}.`],
      note: 'This uses the Gregorian calendar rule. Countries adopted it at different times (from 1582), so older dates may follow the Julian calendar, where every fourth year was a leap year.',
    };
  },
  content: {
    formula: [
      'Leap year if: year divisible by 4, except years divisible by 100, unless also divisible by 400',
    ],
    body: [
      'A leap year has 366 days instead of 365, with an extra day on 29 February. It keeps the calendar in step with the time the Earth takes to orbit the Sun, which is slightly longer than 365 days.',
      'The Gregorian rule has three parts. A year divisible by 4 is a leap year. But if it is also divisible by 100, it is not. Unless it is also divisible by 400, in which case it is a leap year after all. So 2024 is a leap year, 1900 and 2100 are not, and 2000 was.',
      'Enter any year from 1 to 9999. The calculator also shows the length of February and the previous and next leap years.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          '2024: divisible by 4, not by 100, so it is a leap year with 366 days. 1900: divisible by 100 but not by 400, so it is not. 2000: divisible by 400, so it is. 2100: divisible by 100 but not 400, so it is not.',
          'The next leap year after 2026 is 2028, and the previous one is 2024.',
        ],
      },
    ],
    faq: [
      { q: 'Is 2024 a leap year?', a: 'Yes. 2024 is divisible by 4 and not by 100, so it has 366 days and February has 29.' },
      { q: 'Why was 1900 not a leap year but 2000 was?', a: '1900 is divisible by 100 but not by 400, so it is skipped. 2000 is divisible by 400, so the exception does not apply and it was a leap year.' },
      { q: 'Is 2100 a leap year?', a: 'No. 2100 is divisible by 100 but not by 400, so it is a common year with 365 days.' },
      { q: 'When is the next leap year after 2026?', a: '2028. Leap years normally come every four years, so 2024, 2028, 2032 and so on.' },
    ],
    sources: [
      { label: 'The divisible by 4, except 100 unless 400 rule is the Gregorian calendar rule, introduced by Pope Gregory XIII in 1582.' },
    ],
  },
  related: ['date-difference', 'age', 'year-progress', 'divisibility-checker'],
  examples: [
    { values: { year: 2024 }, expect: { verdict: '2024 is a leap year', days: '366', feb: '29', next: '2028', prev: '2020' } },
    { values: { year: 1900 }, expect: { verdict: '1900 is not a leap year', days: '365', feb: '28', next: '1904', prev: '1896' } },
    { values: { year: 2000 }, expect: { verdict: '2000 is a leap year', next: '2004', prev: '1996' } },
    { values: { year: 2100 }, expect: { verdict: '2100 is not a leap year', next: '2104' } },
    // 2026: not divisible by 4; next 2028, previous 2024.
    { values: { year: 2026 }, expect: { verdict: '2026 is not a leap year', next: '2028', prev: '2024' } },
    { values: { year: 2 }, expect: { prev: 'none', next: '4' } },
    { values: { year: 0 }, expect: { error: 'Enter a whole year from 1 to 9999.' } },
  ],
});
