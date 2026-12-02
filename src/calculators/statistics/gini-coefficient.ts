import { defineCalculator } from '../../lib/types';
import { fmt, nums } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'gini-coefficient',
  title: 'Gini Coefficient Calculator',
  category: 'statistics',
  description: 'Enter a list of incomes or wealth values to get the Gini coefficient of inequality, the share held by the top half, and a Lorenz curve chart.',
  keywords: ['gini coefficient calculator', 'income inequality calculator', 'lorenz curve', 'gini index', 'wealth inequality measure', 'how to calculate gini coefficient'],
  updated: '2026-12-02',
  inputs: [
    { id: 'data', label: 'Incomes or values', type: 'list', default: '20, 30, 50, 100, 300', placeholder: 'One value per person or household', help: 'At least 2 values, none negative, not all zero.', info: 'Incomes, wealth or any non-negative quantity, one value per person or group. Separate with commas, spaces or new lines.' },
  ],
  outputs: [
    { id: 'gini', label: 'Gini coefficient', format: 'number', precision: 4, primary: true, info: '0 means everyone has the same amount; values near 1 mean one person holds almost everything.' },
    { id: 'gini100', label: 'Gini index (0 to 100)', format: 'number', precision: 2, info: 'The coefficient × 100, the form often quoted by statistics agencies.' },
    { id: 'topHalf', label: 'Share held by the top half', format: 'percent', precision: 2, info: 'The part of the total owned by the richer half of the list. For an odd count the middle value is counted in the lower half.' },
    { id: 'mean', label: 'Mean', format: 'number', precision: 4, info: 'The total divided by the number of values.' },
    { id: 'n', label: 'Count', format: 'integer', info: 'How many values you entered.' },
  ],
  compute: (v) => {
    const xs = nums(v.data);
    if (!xs.length) return { gini: null };
    if (xs.length < 2) return { gini: null, error: 'Enter at least 2 values.' };
    if (xs.some((x) => x < 0)) return { gini: null, error: 'Values cannot be negative.' };
    const total = xs.reduce((a, b) => a + b, 0);
    if (total <= 0) return { gini: null, error: 'The values must add up to more than 0.' };
    const s = [...xs].sort((a, b) => a - b);
    const n = s.length;
    const weighted = s.reduce((acc, x, i) => acc + (2 * (i + 1) - n - 1) * x, 0);
    const gini = weighted / (n * total);
    const topHalf = s.slice(Math.floor((n + 1) / 2)).reduce((a, b) => a + b, 0) / total;
    const cum: number[] = [0];
    s.reduce((acc, x) => { const t = acc + x; cum.push(t / total); return t; }, 0);
    const r = (x: number) => +x.toFixed(6);
    const tone = gini < 0.3 ? 'ok' : gini < 0.5 ? 'warn' : 'bad';
    return {
      gini, gini100: gini * 100, topHalf, mean: total / n, n,
      tone,
      badge: gini < 0.3 ? 'Fairly equal' : gini < 0.5 ? 'Moderate inequality' : 'High inequality',
      note: `The richer half holds ${fmt(r(topHalf * 100), 4)}% of the total. A Gini of ${fmt(r(gini), 4)} sits between 0 (perfect equality) and 1 (one holder has everything).`,
      chart: {
        type: 'line',
        title: 'Lorenz curve: cumulative share held by the poorest',
        x: cum.map((_, i) => r((i / n) * 100)),
        xLabel: 'Cumulative % of people (poorest first)',
        yLabel: 'Cumulative share',
        yFormat: { format: 'percent' },
        series: [
          { name: 'Lorenz curve', values: cum.map(r) },
          { name: 'Perfect equality', values: cum.map((_, i) => r(i / n)) },
        ],
      },
      steps: [
        `Sorted: ${s.slice(0, 12).map((x) => fmt(x, 6)).join(', ')}${n > 12 ? ', …' : ''}; total = ${fmt(r(total))}, n = ${n}`,
        `Σ (2i − n − 1) × xᵢ over the sorted list = ${fmt(r(weighted))}`,
        `G = ${fmt(r(weighted))} ÷ (${n} × ${fmt(r(total))}) = ${fmt(r(gini))}`,
      ],
    };
  },
  content: {
    formula: ['G = Σ (2i − n − 1) × xᵢ ÷ (n × Σ x), with x sorted from smallest to largest and i = 1 to n', 'Equivalent: G = 1 − 2 × (area under the Lorenz curve)'],
    body: [
      'The Gini coefficient summarises inequality in a single number from 0 to 1. At 0 every person has the same income. At 1 (approached as the group grows) one person has everything and the rest have nothing. Economists use it to compare countries, regions or years; the same index is often quoted on a 0 to 100 scale.',
      'This calculator sorts your values from smallest to largest and applies the standard formula for a finite list. The chart shows the Lorenz curve: the cumulative share of the total held by the poorest people. The further it bows below the straight equality line, the higher the Gini.',
      'Treat the result as a description of the numbers you entered, not of a whole population unless the list covers it. A Gini says nothing about the overall level of income, only about how it is spread. Because it is a single number, very different distributions can share the same value.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'For 1, 2, 3 and 4 (n = 4, total = 10) the weights 2i − n − 1 are −3, −1, 1 and 3. The sum is −3 − 2 + 3 + 12 = 10, so G = 10 ÷ (4 × 10) = 0.25.',
        ],
      },
    ],
    faq: [
      { q: 'What is the Gini coefficient of 1, 2, 3 and 4?', a: '0.25. The weighted sum is 10 and n × total = 4 × 10 = 40, so G = 10 ÷ 40.' },
      { q: 'What is the Gini of 20, 30, 50, 100 and 300?', a: '0.504. The total is 500, the weighted sum is 1,260 and 5 × 500 = 2,500, so G = 1,260 ÷ 2,500 = 0.504, and the top two values (100 and 300) hold 400 ÷ 500 = 80% of the total.' },
      { q: 'What does a Gini of 0 mean?', a: 'Perfect equality: every value is the same. For example 10, 10 and 10 gives exactly 0.' },
      { q: 'What is the highest possible Gini for a finite list?', a: 'With n values and one holder having everything, G = (n − 1) ÷ n. For 0, 0, 0 and 100 that is 0.75.' },
      { q: 'Can I use it for wealth as well as income?', a: 'Yes, any non-negative quantity works. Negative values (debts) are not accepted here.' },
    ],
    sources: [
      { label: 'Gini coefficient (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Gini_coefficient' },
      { label: 'Lorenz curve (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Lorenz_curve' },
    ],
  },
  related: ['coefficient-of-variation', 'mean-median-mode', 'percentile-rank', 'standard-deviation'],
  examples: [
    // sorted 1..4, sum (2i-5)x = -3-2+3+12 = 10; 10/(4*10) = 0.25; top half (3+4)/10 = 0.7
    { values: { data: [1, 2, 3, 4] }, expect: { gini: 0.25, gini100: 25, topHalf: 0.7, mean: 2.5, n: 4 } },
    // equal values -> 0
    { values: { data: [10, 10, 10] }, expect: { gini: 0 } },
    // 0,0,0,100: (2*4-5)*100 = 300; 300/(4*100) = 0.75
    { values: { data: [0, 0, 0, 100] }, expect: { gini: 0.75, topHalf: 1 } },
    // 20,30,50,100,300: weights -4,-2,0,2,4 -> -80-60+0+200+1200 = 1260; 1260/(5*500) = 0.504; top half = 100+300 = 400/500 = 0.8
    { values: { data: [20, 30, 50, 100, 300] }, expect: { gini: 0.504, topHalf: 0.8 } },
  ],
});
