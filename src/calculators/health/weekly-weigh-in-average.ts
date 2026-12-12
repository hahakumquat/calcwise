import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const signed = (n: number, d = 2) => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n), d);

const DAYS = [
  ['d1', 'Day 1', 182.4],
  ['d2', 'Day 2', 181.8],
  ['d3', 'Day 3', 183.0],
  ['d4', 'Day 4', 182.0],
  ['d5', 'Day 5', 181.6],
  ['d6', 'Day 6', 182.2],
  ['d7', 'Day 7', 181.0],
] as const;

export default defineCalculator({
  slug: 'weekly-weigh-in-average',
  title: 'Weekly Weigh-In Average Calculator',
  category: 'health',
  description: "Average seven daily weigh-ins to smooth out day-to-day noise, then compare with last week's average to see your real weekly trend and the swing.",
  keywords: ['weekly average weight', 'weekly weigh-in average', 'weight trend calculator', 'average weekly weight', 'daily weigh-in average', 'weight fluctuation calculator'],
  updated: '2026-12-12',
  inputs: [
    { id: 'unit', label: 'Unit', type: 'select', segmented: true, default: 'lb', options: [{ value: 'lb', label: 'lb' }, { value: 'kg', label: 'kg' }], info: 'The unit your weights are in. Results use the same unit.' },
    ...DAYS.map(([id, label, def]) => ({ id, label: `${label} weight`, type: 'number' as const, default: def, min: 1, step: 0.1, info: `Your weigh-in on ${label.toLowerCase()} of the week.` })),
    { id: 'last', label: "Last week's average", type: 'number', default: 183.2, min: 1, step: 0.1, info: "The average of your seven weigh-ins the week before." },
  ],
  outputs: [
    { id: 'avg', label: 'This week’s average', format: 'number', precision: 2, primary: true, info: 'Sum of the seven weights ÷ 7.' },
    { id: 'change', label: 'Change from last week', format: 'number', precision: 2, info: "This week's average minus last week's average. Negative means down." },
    { id: 'pct', label: 'Percent change', format: 'number', precision: 3, suffix: '%', info: "Change ÷ last week's average × 100." },
    { id: 'swing', label: 'Swing (highest minus lowest)', format: 'number', precision: 2, info: 'The gap between your heaviest and lightest weigh-in this week.' },
    { id: 'sum', label: 'Sum of readings', format: 'number', precision: 2, info: 'All seven weights added together.' },
  ],
  compute: (v) => {
    const unit = v.unit === 'kg' ? 'kg' : 'lb';
    const w = DAYS.map(([id]) => num(v[id]));
    const last = num(v.last);
    if (w.some((x) => x === null || x <= 0) || last === null || last <= 0) return { avg: null };
    const ws = w as number[];
    const sum = ws.reduce((a, b) => a + b, 0);
    const avg = sum / ws.length;
    const change = avg - last;
    const pct = (change / last) * 100;
    const swing = Math.max(...ws) - Math.min(...ws);
    return {
      avg,
      change,
      pct,
      swing,
      sum,
      tone: 'ok' as const,
      badge: Math.abs(change) < 0.005 ? 'Unchanged' : `${signed(change)} ${unit} vs last week`,
      note: `Your seven weigh-ins average ${fmt(avg)} ${unit}, ${signed(change)} ${unit} (${signed(pct, 3)}%) compared with last week. Day to day you swung ${fmt(swing)} ${unit}, so the average is a steadier guide than any single reading.`,
      chart: {
        type: 'bar',
        title: `Daily weigh-ins (${unit})`,
        categories: DAYS.map(([, label]) => label.replace('Day ', 'D')),
        series: [{ name: 'Weight', values: ws }],
        format: { format: 'number', precision: 1 },
      },
      steps: [
        `Sum = ${ws.map((x) => fmt(x, 1)).join(' + ')} = ${fmt(sum, 1)}`,
        `Average = ${fmt(sum, 1)} ÷ 7 = ${fmt(avg)} ${unit}`,
        `Change = ${fmt(avg)} − ${fmt(last)} = ${signed(change)} ${unit}`,
        `Percent = ${signed(change)} ÷ ${fmt(last)} × 100 = ${signed(pct, 3)}%`,
        `Swing = ${fmt(Math.max(...ws), 1)} − ${fmt(Math.min(...ws), 1)} = ${fmt(swing)} ${unit}`,
      ],
    };
  },
  content: {
    formula: [
      'Average = sum of the seven weights ÷ 7',
      "Change = this week's average − last week's average",
      "Percent change = change ÷ last week's average × 100",
      'Swing = highest weight − lowest weight',
    ],
    body: [
      'Body weight moves by a pound or more from day to day with water, salt, food in the gut and the time you weigh. A single reading says little. The weekly average smooths that noise so you can see whether the real trend is moving.',
      "Enter a week of weigh-ins and last week's average. With the defaults the seven weights add up to 1,274.0, which averages 182.0. That is 1.2 lower than last week's 183.2, or about 0.655%, and the swing between the heaviest and lightest day is 2.0.",
      'Weigh at the same time under the same conditions, for example first thing in the morning, for the cleanest comparison. Everything runs in your browser and nothing is stored. This is general information, not medical advice.',
    ],
    sections: [
      {
        heading: 'Reading the swing',
        paragraphs: [
          'The swing shows how noisy your week was. If the swing is larger than the weekly change, one weigh-in cannot tell you much, which is why trends over several weeks are more reliable than any single week.',
        ],
      },
    ],
    faq: [
      { q: 'How do I calculate my weekly average weight?', a: 'Add the seven daily weights and divide by 7. With the defaults, 182.4 + 181.8 + 183.0 + 182.0 + 181.6 + 182.2 + 181.0 = 1,274.0, and 1,274.0 ÷ 7 = 182.0.' },
      { q: 'How is the change from last week calculated?', a: "Subtract last week's average from this week's. With the defaults, 182.0 − 183.2 = −1.2, which is −0.655% of 183.2." },
      { q: 'What does the swing mean?', a: 'It is the heaviest weigh-in minus the lightest. With the defaults, 183.0 − 181.0 = 2.0, showing how much daily noise there was.' },
      { q: 'Does it work in kilograms?', a: 'Yes. Pick kg and enter all weights, including last week’s average, in kilograms. The maths is the same.' },
    ],
  },
  related: ['weight-change-rate', 'weight-loss-goal', 'bmi', 'ideal-weight'],
  examples: [
    // sum 182.4 + 181.8 + 183.0 + 182.0 + 181.6 + 182.2 + 181.0 = 1274.0; avg 182.0; change 182.0 − 183.2 = −1.2;
    // pct −1.2 ÷ 183.2 × 100 = −0.65502; swing 183.0 − 181.0 = 2.0.
    { values: { unit: 'lb', d1: 182.4, d2: 181.8, d3: 183.0, d4: 182.0, d5: 181.6, d6: 182.2, d7: 181.0, last: 183.2 }, expect: { sum: 1274, avg: 182, change: -1.2, pct: -0.6550218, swing: 2 }, tolerance: 1e-6 },
    // all 80 kg: sum 560, avg 80, change 80 − 79 = 1, pct 1 ÷ 79 × 100 = 1.265823, swing 0.
    { values: { unit: 'kg', d1: 80, d2: 80, d3: 80, d4: 80, d5: 80, d6: 80, d7: 80, last: 79 }, expect: { sum: 560, avg: 80, change: 1, pct: 1.2658228, swing: 0 }, tolerance: 1e-6 },
  ],
});
