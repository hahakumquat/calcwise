import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'penny-doubling',
  title: 'Penny Doubling Calculator',
  category: 'finance',
  description: 'See what one penny that doubles every day grows into. Set the start, days and multiplier for the last day, running total and first $1 million day.',
  keywords: ['penny doubling calculator', 'penny doubled every day', 'penny a day doubling', 'would you take a million or a penny doubled', 'doubling penny for 30 days', 'exponential growth calculator'],
  updated: '2026-11-29',
  popular: false,
  inputs: [
    { id: 'start', label: 'Day 1 amount', type: 'number', prefix: '$', default: 0.01, min: 0.01, step: 0.01, info: 'What you receive on day 1. One penny is $0.01.' },
    { id: 'days', label: 'Number of days', type: 'number', default: 30, min: 1, max: 60, step: 1, info: 'How many days the amount keeps growing. Up to 60.' },
    { id: 'mult', label: 'Multiplier per day', type: 'number', suffix: '×', default: 2, min: 1.01, step: 0.1, info: 'Each day is this many times the day before. 2 means it doubles.' },
  ],
  outputs: [
    { id: 'finalDay', label: 'Amount on the last day', format: 'currency', primary: true, info: 'Day 1 amount × multiplier^(days − 1).' },
    { id: 'total', label: 'Running total after all days', format: 'currency', info: 'Day 1 amount × (multiplier^days − 1) ÷ (multiplier − 1).' },
    { id: 'millionDay', label: 'First day a single day reaches $1,000,000', format: 'number', precision: 0, info: 'The smallest day number where that day\'s amount is at least $1,000,000. Blank if it is not reached within your days.' },
    { id: 'flatTotal', label: 'Same days at a flat day 1 amount', format: 'currency', info: 'Day 1 amount × days, for comparison.' },
  ],
  compute: (v) => {
    const s = num(v.start);
    const dRaw = num(v.days);
    const m = num(v.mult);
    if (s === null || dRaw === null || m === null || s <= 0 || dRaw < 1) return { finalDay: null };
    if (m <= 1) return { finalDay: null, error: 'Choose a multiplier above 1.' };
    const n = Math.floor(dRaw);
    if (n > 60) return { finalDay: null, error: 'Choose 60 days or fewer.' };
    const day = (k: number) => s * Math.pow(m, k - 1);
    const finalDay = day(n);
    const total = (s * (Math.pow(m, n) - 1)) / (m - 1);
    const flatTotal = s * n;
    let millionDay: number | null = null;
    for (let k = 1; k <= n; k++) {
      if (day(k) >= 1_000_000) { millionDay = k; break; }
    }
    const x: number[] = [];
    const cum: number[] = [];
    let run = 0;
    for (let k = 0; k <= n; k++) {
      if (k > 0) run += day(k);
      x.push(k);
      cum.push(run);
    }
    return {
      finalDay,
      total,
      millionDay,
      flatTotal,
      tone: 'good',
      badge: `${money(finalDay, 0)} on day ${n}`,
      note: `Starting at ${money(s)} and multiplying by ${m} each day, day ${n} pays ${money(finalDay)} and the running total is ${money(total)}. A flat ${money(s)} a day would give ${money(flatTotal)}. This is a math puzzle, not a savings plan or an investment return.`,
      chart: {
        type: 'area',
        title: 'Running total by day',
        x,
        xLabel: 'Day',
        xFormat: { format: 'integer' },
        yFormat: { format: 'currency' },
        series: [{ name: 'Running total', values: cum }],
      },
      steps: [
        `Day ${n} = ${money(s)} × ${m}^(${n} − 1) = ${money(finalDay)}`,
        `Total = ${money(s)} × (${m}^${n} − 1) ÷ (${m} − 1) = ${money(total)}`,
        `Flat comparison = ${money(s)} × ${n} = ${money(flatTotal)}`,
      ],
    };
  },
  content: {
    formula: [
      'Amount on day k = day 1 amount × multiplier^(k − 1)',
      'Running total after n days = day 1 amount × (multiplier^n − 1) ÷ (multiplier − 1)',
      'First million day = smallest k where day k amount ≥ 1,000,000',
    ],
    body: [
      'The penny puzzle asks whether you would take a lump sum or one cent that doubles every day for a month. The doubling wins by a wide margin, because each day adds as much as every earlier day combined, plus one cent.',
      'The first two weeks look harmless: day 14 is only $81.92. Then growth takes over. Day 28 is $1,342,177.28, the first single day above $1 million, and day 30 is $5,368,709.12. The running total after 30 days is $10,737,418.23.',
      'This is a math puzzle, not a real savings plan or an investment return. No account pays 100% a day. Use it to feel how exponential growth behaves, then try the compound interest calculator for realistic rates.',
    ],
    faq: [
      { q: 'How much is a penny doubled every day for 30 days?', a: 'Day 30 is $5,368,709.12 and the running total across all 30 days is $10,737,418.23. Day 1 is $0.01, doubling each day after.' },
      { q: 'On which day does a doubled penny pass $1 million?', a: 'Day 28 is the first single day above $1,000,000, at $1,342,177.28. Day 27 is $671,088.64, just under.' },
      { q: 'How much is it after 14 days?', a: 'Day 14 pays $81.92 and the running total is $163.83, which is why the first two weeks feel unimpressive.' },
      { q: 'How does this compare to a flat amount every day?', a: 'A flat $0.01 a day for 30 days is $0.30. Doubling gives $10,737,418.23 in total, which shows how much faster exponential growth is than adding the same amount each day.' },
      { q: 'Is this a realistic way to save or invest?', a: 'No. It is a thought experiment. Real savings and investments grow far more slowly and investments can lose value.' },
    ],
    sources: [
      { label: 'Geometric series (sum formula)', url: 'https://en.wikipedia.org/wiki/Geometric_series' },
    ],
  },
  related: ['compound-interest', 'savings-challenge', 'rule-of-72'],
  examples: [
    {
      // 0.01 × 2^29 = 5,368,709.12; total 0.01 × (2^30 − 1) = 10,737,418.23; first million day 28; flat 0.30.
      values: { start: 0.01, days: 30, mult: 2 },
      expect: { finalDay: 5368709.12, total: 10737418.23, millionDay: 28, flatTotal: 0.3 },
      tolerance: 1e-6,
    },
    {
      // Day 14: 0.01 × 2^13 = 81.92; total 0.01 × (2^14 − 1) = 163.83; million not reached.
      values: { start: 0.01, days: 14, mult: 2 },
      expect: { finalDay: 81.92, total: 163.83 },
      tolerance: 1e-6,
    },
  ],
});
