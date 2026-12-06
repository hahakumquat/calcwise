import { defineCalculator } from '../../lib/types';
import { sum, mean } from '../../lib/math';
import { fmt, nums } from '../../lib/helpers/math-extra';

/** Ranks with ties given the average of the ranks they span. */
function ranks(a: number[]): number[] {
  const idx = a.map((v, i) => [v, i] as [number, number]).sort((p, q) => p[0] - q[0]);
  const out = new Array<number>(a.length);
  let i = 0;
  while (i < idx.length) {
    let j = i;
    while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
    const r = (i + j) / 2 + 1;
    for (let k = i; k <= j; k++) out[idx[k][1]] = r;
    i = j + 1;
  }
  return out;
}

function strength(r: number): string {
  const a = Math.abs(r);
  const s = a >= 0.9 ? 'Very strong' : a >= 0.7 ? 'Strong' : a >= 0.5 ? 'Moderate' : a >= 0.3 ? 'Weak' : 'Very weak or no';
  return `${s} ${r > 0 ? 'positive' : r < 0 ? 'negative' : ''} monotonic relationship`.replace(/\s+/g, ' ');
}

export default defineCalculator({
  slug: 'spearman-rank-correlation',
  title: 'Spearman Rank Correlation Calculator',
  category: 'statistics',
  description: 'Paste paired X and Y data to get Spearman’s rho, the rank correlation that handles ties and curved but steadily rising or falling relationships.',
  keywords: ['spearman correlation calculator', 'spearman rho', 'rank correlation', 'spearmans rank coefficient', 'monotonic correlation'],
  updated: '2026-12-06',
  inputs: [
    { id: 'x', label: 'X values', type: 'list', default: '86, 97, 99, 100, 101, 103, 106, 110, 112, 113', placeholder: 'e.g. hours of TV per week', info: 'The first variable for each pair. Separate values with commas or spaces.' },
    { id: 'y', label: 'Y values', type: 'list', default: '2, 20, 28, 27, 50, 29, 7, 17, 6, 12', placeholder: 'same count as X', info: 'The second variable for each pair, in the same order and with the same count as X.' },
  ],
  outputs: [
    { id: 'rho', label: 'Spearman’s rho (ρ)', primary: true, precision: 4, info: 'From −1 to +1: how well the ranks of X and Y move together, whatever the shape of the curve.' },
    { id: 'd2', label: 'Sum of squared rank differences', precision: 2, info: 'Σd², where d is the gap between a pair’s X rank and Y rank.' },
    { id: 'n', label: 'Number of pairs', format: 'integer', info: 'How many (X, Y) pairs were used.' },
  ],
  compute: (v) => {
    const xs = nums(v.x);
    const ys = nums(v.y);
    if (!xs.length || !ys.length) return { rho: null };
    if (xs.length !== ys.length) return { rho: null, error: `X has ${xs.length} values but Y has ${ys.length}. Each X needs a matching Y.` };
    const n = xs.length;
    if (n < 3) return { rho: null, error: 'Enter at least three pairs.' };
    const rx = ranks(xs);
    const ry = ranks(ys);
    const mx = mean(rx);
    const my = mean(ry);
    const sxy = sum(rx.map((r, i) => (r - mx) * (ry[i] - my)));
    const sxx = sum(rx.map((r) => (r - mx) ** 2));
    const syy = sum(ry.map((r) => (r - my) ** 2));
    if (sxx === 0 || syy === 0) return { rho: null, error: 'Rho is undefined when all X values (or all Y values) are identical.' };
    const rho = Math.max(-1, Math.min(1, sxy / Math.sqrt(sxx * syy)));
    const d2 = sum(rx.map((r, i) => (r - ry[i]) ** 2));
    return {
      rho, d2, n,
      chart: { type: 'scatter', title: 'Ranks of X against ranks of Y', points: rx.map((r, i): [number, number] => [r, ry[i]]), xLabel: 'Rank of X', yLabel: 'Rank of Y' },
      steps: [
        'Rank X and Y separately (tied values share the average rank).',
        `Σd² = ${fmt(d2)} over n = ${n} pairs`,
        `ρ = Pearson correlation of the ranks = ${fmt(rho, 4)}`,
      ],
      note: `${strength(rho)}. Rho looks at order only, so a steady curve can still score close to ±1.`,
    };
  },
  content: {
    formula: ['No ties: ρ = 1 − 6·Σd² ÷ (n·(n² − 1)), where d = rank of X − rank of Y.', 'With ties: ρ is the Pearson correlation of the ranks (this calculator always uses that form).'],
    body: [
      'Spearman’s rank correlation measures how well the order of one variable predicts the order of another. It runs from −1 (the ranks are exactly reversed) through 0 (no consistent order) to +1 (identical order).',
      'Because it uses ranks instead of raw values, it is not thrown off by outliers and it picks up curved relationships that only ever rise or only ever fall. For a straight-line relationship use the Pearson correlation calculator instead.',
      'Everything runs in your browser and nothing is saved. This version gives rho only and does not compute a p-value.',
    ],
    faq: [
      { q: 'What is rho for the default data?', a: 'Σd² = 194 with n = 10, so ρ = 1 − 6 × 194 ÷ (10 × 99) = 1 − 1164 ÷ 990 = −0.1758, a very weak negative relationship.' },
      { q: 'How are ties handled?', a: 'Tied values get the average of the ranks they span, and rho is then the Pearson correlation of those ranks.' },
      { q: 'When should I use Spearman instead of Pearson?', a: 'When the data are ranks, contain outliers, or the relationship is steadily rising or falling but not a straight line.' },
      { q: 'How many pairs do I need?', a: 'At least three. More pairs give a steadier estimate.' },
    ],
    sources: [{ label: 'Wikipedia, Spearman’s rank correlation coefficient', url: 'https://en.wikipedia.org/wiki/Spearman%27s_rank_correlation_coefficient' }],
  },
  related: ['correlation', 'standard-deviation', 'z-score'],
  examples: [
    // sum d^2 = 194, rho = 1 - 1164/990
    { values: { x: [86, 97, 99, 100, 101, 103, 106, 110, 112, 113], y: [2, 20, 28, 27, 50, 29, 7, 17, 6, 12] }, expect: { rho: -0.175757575, d2: 194, n: 10 }, tolerance: 1e-6 },
    // monotonic curve: y = x^2 -> rho 1
    { values: { x: [1, 2, 3, 4, 5], y: [1, 4, 9, 16, 25] }, expect: { rho: 1, d2: 0 }, tolerance: 1e-9 },
    // ties: x ranks 1,2.5,2.5,4 ; y ranks 1,2,3,4 -> hand: rho = 0.9486833
    { values: { x: [1, 2, 2, 3], y: [1, 2, 3, 4] }, expect: { rho: 0.9486833 }, tolerance: 1e-6 },
  ],
});
