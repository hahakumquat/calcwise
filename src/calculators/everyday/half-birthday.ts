import { defineCalculator } from '../../lib/types';
import { parseDate, formatDate, DAY_MS } from '../../lib/math';
import { addMonths, ymdDiff, plural } from '../../lib/helpers/everyday';

export default defineCalculator({
  slug: 'half-birthday',
  title: 'Half Birthday Calculator',
  category: 'everyday',
  description: 'Find your half birthday, exactly six months after your birthday, how many days until the next one, and your age in months.',
  keywords: ['half birthday calculator', 'when is my half birthday', 'six month birthday', 'half birthday date', 'half year birthday', 'age in months'],
  updated: '2026-11-29',
  inputs: [
    { id: 'birth', label: 'Date of birth', type: 'date', default: '2000-03-15', info: 'The day the person was born.' },
    { id: 'asOf', label: 'As of', type: 'date', default: 'today', help: 'Leave as today, or pick another date.', info: 'The date to count from. The next half birthday is the first one on or after this date.' },
  ],
  outputs: [
    { id: 'next', label: 'Next half birthday', format: 'text', primary: true, info: 'Six months after a birthday, on or after the "as of" date. If the day does not exist in that month it moves to the last day of the month.' },
    { id: 'days', label: 'Days until then', format: 'integer', info: 'Days from the "as of" date to the next half birthday. 0 means it is today.' },
    { id: 'turning', label: 'Age on that day', format: 'text', info: 'The age reached on the next half birthday, in years and a half.' },
    { id: 'last', label: 'Most recent half birthday', format: 'text', info: 'The latest half birthday on or before the "as of" date, or none if the person has not reached six months.' },
    { id: 'months', label: 'Age in months', format: 'integer', info: 'Complete calendar months lived at the "as of" date.' },
  ],
  compute: (v) => {
    const birth = parseDate(v.birth);
    const asOf = parseDate(v.asOf);
    if (!birth || !asOf) return { next: null };
    if (asOf.getTime() < birth.getTime()) return { next: null, error: 'The "as of" date is before the date of birth.' };
    // Half birthdays fall 6, 18, 30... months after birth.
    let k = 0;
    let next = addMonths(birth, 6);
    while (next.getTime() < asOf.getTime()) {
      k++;
      next = addMonths(birth, 6 + 12 * k);
    }
    const days = Math.round((next.getTime() - asOf.getTime()) / DAY_MS);
    const last = k > 0 || next.getTime() === asOf.getTime() ? (next.getTime() === asOf.getTime() ? next : addMonths(birth, 6 + 12 * (k - 1))) : null;
    const { years, months: m } = ymdDiff(birth, asOf);
    const totalMonths = years * 12 + m;
    let nb = 0;
    while (addMonths(birth, 12 * nb).getTime() < asOf.getTime()) nb++;
    const daysToBirthday = Math.round((addMonths(birth, 12 * nb).getTime() - asOf.getTime()) / DAY_MS);
    return {
      next: formatDate(next),
      days,
      turning: k === 0 ? 'half a year' : `${k} and a half`,
      last: last ? formatDate(last) : 'none yet',
      months: totalMonths,
      chart: {
        type: 'bar',
        title: 'Days until',
        categories: ['Next half birthday', 'Next birthday'],
        series: [{ name: 'Days', values: [days, daysToBirthday] }],
        format: { format: 'integer' },
        highlight: 0,
      },
      tone: days === 0 ? 'good' : 'ok',
      badge: days === 0 ? 'Happy half birthday' : `${days} days to go`,
      steps: [
        `Half birthday = date of birth + 6 months (+ 12 months each year after).`,
        `Next one: ${formatDate(next)}, ${plural(days, 'day')} from ${formatDate(asOf)}.`,
        `Age in months: ${plural(years, 'year')} and ${plural(m, 'month')} = ${totalMonths} months.`,
      ],
      note: 'If the birthday is on the 29th to 31st and the half-birthday month is shorter, it moves to the last day of that month (for example 31 August becomes 28 February, or 29 in a leap year).',
    };
  },
  content: {
    formula: [
      'Half birthday = date of birth + 6 months, clipped to the end of the month if needed',
      'Age in months = 12 x whole years + whole months since the last birthday',
    ],
    body: [
      'A half birthday falls six months after your birthday, so someone born on 15 March has a half birthday on 15 September. Many families celebrate it for babies, and it is a handy date for anyone whose birthday is near a holiday.',
      'Enter a date of birth and the calculator finds the next half birthday on or after today (or any date you choose), counts the days, and shows your age in months.',
      'Not every month has the same number of days. A birthday on 31 August has no 31 February, so the half birthday lands on the last day of February: the 28th, or the 29th in a leap year.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Born 15 March 2000, as of 29 November 2026: this year’s half birthday on 15 September 2026 has passed, so the next is 15 September 2027, which is 290 days away.',
          'The age is 26 years and 8 months (the last birthday was 15 March 2026, then 8 whole months to 15 November 2026), which is 26 x 12 + 8 = 320 months.',
        ],
      },
    ],
    faq: [
      { q: 'When is the half birthday for someone born on 15 March?', a: 'On 15 September. As of 29 November 2026 the next one is 15 September 2027, 290 days away.' },
      { q: 'What if the birthday is 31 August?', a: 'There is no 31 February, so the half birthday moves to the last day of February: the 28th, or the 29th in a leap year.' },
      { q: 'How is age in months counted?', a: 'It is complete calendar months lived. Someone born 15 March 2000 is 320 months old on 29 November 2026 (26 years and 8 months).' },
      { q: 'Does a half birthday mean the exact half of the year?', a: 'No. It uses six calendar months, not 182.5 days, so it can differ from half a year by a day or two.' },
    ],
    sources: [],
  },
  related: ['age', 'date-difference', 'leap-year-checker'],
  examples: [
    // 2000-03-15 + 6 + 12*27 = 330 months -> 2027-09-15; 290 days from 2026-11-29; 26y 8m -> 320 months.
    { values: { birth: '2000-03-15', asOf: '2026-11-29' }, expect: { days: 290, months: 320, turning: '27 and a half', last: formatDate(new Date(Date.UTC(2026, 8, 15))), next: formatDate(new Date(Date.UTC(2027, 8, 15))) } },
    // 2000-08-31 + 330 months = 2027-02-28 (clipped); 91 days from 2026-11-29... Nov 29 -> Feb 28: 1+31+31+28 = 91.
    { values: { birth: '2000-08-31', asOf: '2026-11-29' }, expect: { days: 91, next: formatDate(new Date(Date.UTC(2027, 1, 28))) } },
    // Today is the half birthday: 2000-05-29 + 6 months = 11-29 in 2000; + 12*26 -> 2026-11-29, 0 days.
    { values: { birth: '2000-05-29', asOf: '2026-11-29' }, expect: { days: 0, turning: '26 and a half' } },
    // Born 2026-11-01, as of 2026-11-29: first half birthday 2027-05-01, 153 days (checked with a calendar).
    { values: { birth: '2026-11-01', asOf: '2026-11-29' }, expect: { days: 153, turning: 'half a year', last: 'none yet', months: 0 } },
    { values: { birth: '2026-11-30', asOf: '2026-11-29' }, expect: { error: 'The "as of" date is before the date of birth.' } },
  ],
});
