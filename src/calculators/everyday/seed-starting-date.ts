import { defineCalculator } from '../../lib/types';
import { parseDate, formatDate, num, DAY_MS } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const when = (days: number) => (days > 0 ? `${fmt(days)} days from today` : days === 0 ? 'today' : `${fmt(-days)} days ago, already past`);

export default defineCalculator({
  slug: 'seed-starting-date',
  title: 'Seed Starting Date Calculator',
  category: 'everyday',
  description: 'Find when to start seeds indoors by counting weeks back from your average last frost date, for three crops, with the weekday and days from today.',
  keywords: ['seed starting date calculator', 'when to start tomato seeds indoors', 'last frost date seed starting', 'weeks before last frost', 'indoor seed starting schedule'],
  updated: '2026-12-01',
  inputs: [
    { id: 'frost', label: 'Average last frost date', type: 'date', default: '2027-05-10', info: 'Look up the average last spring frost for your area. The default is only an example.' },
    { id: 'name1', label: 'Crop 1', type: 'text', default: 'Tomatoes', optional: true, info: 'A label for the first crop, shown in the steps.' },
    { id: 'w1', label: 'Crop 1 weeks before last frost', type: 'number', default: 6, min: 0, step: 1, info: 'Check your seed packet. 6 is common guidance for tomatoes.' },
    { id: 'name2', label: 'Crop 2', type: 'text', default: 'Peppers', optional: true, info: 'A label for the second crop, shown in the steps.' },
    { id: 'w2', label: 'Crop 2 weeks before last frost', type: 'number', default: 8, min: 0, step: 1, info: 'Check your seed packet. 8 is common guidance for peppers.' },
    { id: 'name3', label: 'Crop 3', type: 'text', default: 'Broccoli', optional: true, info: 'A label for the third crop, shown in the steps.' },
    { id: 'w3', label: 'Crop 3 weeks before last frost', type: 'number', default: 5, min: 0, step: 1, info: 'Check your seed packet. 5 is common guidance for broccoli.' },
    { id: 'today', label: 'Today', type: 'date', default: 'today', info: 'Leave as today, or change it to count from another day.' },
  ],
  outputs: [
    { id: 'sow1', label: 'Crop 1 sow date', format: 'text', primary: true, info: 'Last frost date minus weeks × 7 days.' },
    { id: 'sow2', label: 'Crop 2 sow date', format: 'text', info: 'Last frost date minus weeks × 7 days.' },
    { id: 'sow3', label: 'Crop 3 sow date', format: 'text', info: 'Last frost date minus weeks × 7 days.' },
    { id: 'in1', label: 'Crop 1 days from today', format: 'integer', suffix: 'days', info: 'Sow date minus today. Negative means the date has passed.' },
    { id: 'in2', label: 'Crop 2 days from today', format: 'integer', suffix: 'days', info: 'Sow date minus today. Negative means the date has passed.' },
    { id: 'in3', label: 'Crop 3 days from today', format: 'integer', suffix: 'days', info: 'Sow date minus today. Negative means the date has passed.' },
  ],
  compute: (v) => {
    const f = parseDate(v.frost);
    const t = parseDate(v.today);
    const w = [num(v.w1), num(v.w2), num(v.w3)];
    if (!f || !t || w.some((x) => x === null)) return { sow1: null };
    if (w.some((x) => x! < 0 || !Number.isInteger(x))) return { sow1: null, error: 'Enter whole weeks of 0 or more.' };
    const names = [v.name1, v.name2, v.name3].map((n, i) => (typeof n === 'string' && n.trim() ? n.trim() : `Crop ${i + 1}`));
    const dates = w.map((x) => new Date(f.getTime() - x! * 7 * DAY_MS));
    const ins = dates.map((d) => Math.round((d.getTime() - t.getTime()) / DAY_MS));
    return {
      sow1: formatDate(dates[0]),
      sow2: formatDate(dates[1]),
      sow3: formatDate(dates[2]),
      in1: ins[0],
      in2: ins[1],
      in3: ins[2],
      tone: 'ok',
      badge: ins.every((d) => d < 0) ? 'All three dates have passed' : 'Sow dates counted back from last frost',
      chart: {
        type: 'bar',
        title: 'Weeks before last frost',
        categories: names,
        series: [{ name: 'Weeks', values: w.map((x) => x!) }],
        format: { format: 'integer', suffix: 'weeks' },
        horizontal: true,
      },
      steps: dates.map((d, i) => `${names[i]}: ${formatDate(f)} − ${fmt(w[i]!)} weeks = ${formatDate(d)}, ${when(ins[i])}`),
      note: 'Weeks before frost are common seed-packet guidance, so check your packet. Frost dates are averages and a late frost can still happen.',
    };
  },
  content: {
    formula: [
      'Sow date = average last frost date − (weeks before last frost × 7 days)',
      'Days from today = sow date − today',
      'A negative number means the date has already passed',
    ],
    body: [
      'Most seed packets say to start seeds indoors a number of weeks before your average last frost. This calculator does the counting back for you, for three crops at once, and shows the weekday so you can plan around it.',
      'Your last frost date is an average, not a promise, so treat the result as a target and check the seed packet for the weeks to use. Dates are counted in whole calendar days.',
      'Everything runs in your browser and nothing is stored.',
    ],
    sections: [],
    faq: [
      { q: 'When do I start tomatoes with the defaults?', a: 'A last frost of May 10, 2027 minus 6 weeks (42 days) is Monday, March 29, 2027.' },
      { q: 'When do I start peppers?', a: '8 weeks (56 days) before May 10, 2027 is Monday, March 15, 2027.' },
      { q: 'When do I start broccoli?', a: '5 weeks (35 days) before May 10, 2027 is Monday, April 5, 2027.' },
      { q: 'Where do the weeks come from?', a: 'They are common seed-packet guidance. Check your packet, since varieties differ.' },
      { q: 'What if the date has passed?', a: 'The days from today figure goes negative. You can still sow later, but expect smaller plants at transplant time.' },
    ],
    sources: [],
  },
  related: ['lawn-seed-fertilizer', 'bird-seed-needed', 'date-add'],
  examples: [
    // May 10 minus 42/56/35 days; today 2026-12-01: 118/104/125 days
    { values: { frost: '2027-05-10', name1: 'Tomatoes', w1: 6, name2: 'Peppers', w2: 8, name3: 'Broccoli', w3: 5, today: '2026-12-01' }, expect: { sow1: 'Mon, March 29, 2027', sow2: 'Mon, March 15, 2027', sow3: 'Mon, April 5, 2027', in1: 118, in2: 104, in3: 125 }, tolerance: 1e-9 },
    // Apr 20 2027 minus 70/28/0 days
    { values: { frost: '2027-04-20', name1: 'A', w1: 10, name2: 'B', w2: 4, name3: 'C', w3: 0, today: '2027-02-01' }, expect: { sow1: 'Tue, February 9, 2027', sow2: 'Tue, March 23, 2027', sow3: 'Tue, April 20, 2027', in1: 8, in2: 50, in3: 78 }, tolerance: 1e-9 },
  ],
});
