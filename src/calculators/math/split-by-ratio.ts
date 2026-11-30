import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'split-by-ratio',
  title: 'Split an Amount by Ratio Calculator',
  seoTitle: 'Split an Amount by Ratio (2:3:5 Shares)',
  metaDescription: 'Split a total into shares by ratio, such as 3:2:1 or 5:3:2. See each share in dollars and percent, rounded to cents so the shares add up exactly.',
  category: 'math',
  description: 'Split any total into two or three shares by ratio, such as 3:2:1, and see each share as an amount and a percent, rounded so they add up exactly.',
  keywords: ['split by ratio', 'divide amount by ratio', 'share by parts', 'ratio split calculator', '3:2:1 split', 'divide money in a ratio'],
  updated: '2026-11-30',
  inputs: [
    { id: 'total', label: 'Total amount', type: 'number', default: 1000, min: 0, step: 0.01, info: 'The amount to divide, such as a bonus, a gift fund or a quantity in a recipe.' },
    { id: 'a', label: 'Share A (parts)', type: 'number', default: 3, min: 0, step: 1, info: 'How many parts the first share gets. In a 3:2:1 split, this is 3.' },
    { id: 'b', label: 'Share B (parts)', type: 'number', default: 2, min: 0, step: 1, info: 'How many parts the second share gets.' },
    { id: 'c', label: 'Share C (parts)', type: 'number', default: 1, min: 0, step: 1, info: 'How many parts the third share gets. Use 0 if you only need two shares.' },
  ],
  outputs: [
    { id: 'shareA', label: 'Share A', format: 'number', precision: 2, primary: true, info: 'Total × A ÷ (A + B + C), rounded to cents.' },
    { id: 'shareB', label: 'Share B', format: 'number', precision: 2, info: 'Total × B ÷ (A + B + C), rounded to cents.' },
    { id: 'shareC', label: 'Share C', format: 'number', precision: 2, info: 'Total × C ÷ (A + B + C), rounded to cents. 0 when C is unused.' },
    { id: 'pctA', label: 'Share A as a percent', format: 'percent', precision: 2, info: 'A ÷ (A + B + C).' },
    { id: 'pctB', label: 'Share B as a percent', format: 'percent', precision: 2, info: 'B ÷ (A + B + C).' },
    { id: 'pctC', label: 'Share C as a percent', format: 'percent', precision: 2, info: 'C ÷ (A + B + C).' },
    { id: 'parts', label: 'Total parts', format: 'number', precision: 4, info: 'A + B + C, the number of equal parts the total is cut into.' },
  ],
  compute: (v) => {
    const total = num(v.total);
    const a = num(v.a);
    const b = num(v.b);
    const c = num(v.c) ?? 0;
    if (total === null || a === null || b === null) return { shareA: null };
    if (a < 0 || b < 0 || c < 0) return { shareA: null, error: 'Parts cannot be negative. Use 0 for a share you do not need.' };
    if (total < 0) return { shareA: null, error: 'Enter a total of 0 or more.' };
    const sum = a + b + c;
    if (sum <= 0) return { shareA: null, error: 'The parts add up to 0. Give at least one share a number above 0.' };
    // Work in whole cents; any rounding cent goes to the largest share so the shares add up to the total.
    const totalCents = Math.round(total * 100);
    const parts = [a, b, c];
    const cents = parts.map((p) => Math.round((totalCents * p) / sum));
    const diff = totalCents - cents.reduce((x, y) => x + y, 0);
    const big = parts.indexOf(Math.max(...parts));
    cents[big] += diff;
    const [sa, sb, sc] = cents.map((x) => x / 100);
    const shown = [
      { label: `A (${a})`, value: sa },
      { label: `B (${b})`, value: sb },
      { label: `C (${c})`, value: sc },
    ].filter((s) => s.value > 0);
    return {
      shareA: sa, shareB: sb, shareC: sc,
      pctA: a / sum, pctB: b / sum, pctC: c / sum,
      parts: sum,
      badge: `${a}:${b}${c > 0 ? `:${c}` : ''} split`,
      chart: { type: 'donut', title: 'Who gets what', format: { format: 'number', precision: 2 }, slices: shown.length ? shown : [{ label: 'Nothing to split', value: 1 }], centerValue: fmt(sa + sb + sc), centerLabel: 'total' },
      steps: [
        `Total parts = ${a} + ${b} + ${c} = ${sum}`,
        `Share A = ${fmt(total)} × ${a} ÷ ${sum} = ${fmt(sa)}`,
        `Share B = ${fmt(total)} × ${b} ÷ ${sum} = ${fmt(sb)}`,
        `Share C = ${fmt(total)} × ${c} ÷ ${sum} = ${fmt(sc)}`,
      ],
      note: diff !== 0 ? `Rounding to cents left ${fmt(Math.abs(diff / 100))} over, so it was ${diff > 0 ? 'added to' : 'taken from'} the largest share to make the shares add up exactly.` : undefined,
    };
  },
  content: {
    formula: ['Total parts = A + B + C', 'Share = total × parts for that share ÷ total parts', 'Percent = parts for that share ÷ total parts', 'Any rounding cent goes to the largest share'],
    body: [
      'A ratio such as 3:2:1 says how many equal parts each person gets. Add the parts to get the number of equal slices, then give each share that many slices of the total. For $1,000 at 3:2:1 there are 6 parts, so one part is $166.67 and the shares are $500.00, $333.33 and $166.67.',
      'Rounding to cents can leave the shares a cent off the total. Here any leftover cent is added to the largest share, so the shares always add up to the total exactly. The percentages are shown unrounded in the maths and to two decimals on screen.',
      'Use it to split a bonus, a gift fund or an inheritance between people, or to scale a recipe or a mix in a fixed ratio. This is arithmetic only: it does not say what a fair ratio is. If you only need to simplify a ratio or solve a proportion, use the ratio calculator.',
    ],
    faq: [
      { q: 'How do I split $1,000 in a 3:2:1 ratio?', a: 'There are 3 + 2 + 1 = 6 parts. The shares are $500.00, $333.33 and $166.67, which add up to $1,000.00 exactly. In percent that is 50%, 33.33% and 16.67%.' },
      { q: 'How do I split $2,500 in a 5:3:2 ratio?', a: 'There are 10 parts, so the shares are $1,250, $750 and $500.' },
      { q: 'Can I split into only two shares?', a: 'Yes. Set share C to 0 and it is left out.' },
      { q: 'What happens when the shares do not divide evenly?', a: 'Each share is rounded to the cent, and any leftover cent is added to the largest share so the total stays exact.' },
      { q: 'Can the parts be decimals?', a: 'Yes, for example 1.5:1. Only the proportions matter, so 3:2 and 1.5:1 give the same split.' },
    ],
    sources: [],
  },
  related: ['ratio', 'percentage', 'windfall-split'],
  examples: [
    // 6 parts; 1000 x 3/6 = 500; x 2/6 = 333.33; x 1/6 = 166.67; sums to 1000.00; percents 1/2, 1/3, 1/6
    { values: { total: 1000, a: 3, b: 2, c: 1 }, expect: { shareA: 500, shareB: 333.33, shareC: 166.67, pctA: 0.5, pctB: 1 / 3, pctC: 1 / 6, parts: 6 }, tolerance: 1e-6 },
    // 10 parts: 2500 x 5/10 = 1250; x 3/10 = 750; x 2/10 = 500
    { values: { total: 2500, a: 5, b: 3, c: 2 }, expect: { shareA: 1250, shareB: 750, shareC: 500 }, tolerance: 1e-9 },
    // two shares: 100 at 1:2:0 -> 33.33 and 66.67; the rounding cent goes to the largest share
    { values: { total: 100, a: 1, b: 2, c: 0 }, expect: { shareA: 33.33, shareB: 66.67, shareC: 0 }, tolerance: 1e-9 },
  ],
});
