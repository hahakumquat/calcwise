import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const MAX_N = 1000;

/** Binomial(n, 0.5) pmf for i = 0..n, computed in log space. */
function pmfHalf(n: number): number[] {
  const lf = [0];
  for (let i = 1; i <= n; i++) lf.push(lf[i - 1] + Math.log(i));
  const out: number[] = [];
  for (let i = 0; i <= n; i++) out.push(Math.exp(lf[n] - lf[i] - lf[n - i] - n * Math.LN2));
  return out;
}

export default defineCalculator({
  slug: 'sign-test',
  title: 'Sign Test Calculator',
  category: 'statistics',
  description: 'Run an exact sign test from the number of positive and negative paired differences. Get the p-value, share positive and a chart of the null distribution.',
  keywords: ['sign test calculator', 'sign test', 'paired sign test', 'nonparametric sign test', 'sign test p value', 'binomial sign test'],
  updated: '2026-12-13',
  inputs: [
    { id: 'pos', label: 'Pairs with a positive difference', type: 'number', default: 14, min: 0, max: MAX_N, step: 1, info: 'How many pairs went up (after minus before is above zero). Whole number.' },
    { id: 'neg', label: 'Pairs with a negative difference', type: 'number', default: 6, min: 0, max: MAX_N, step: 1, info: 'How many pairs went down (after minus before is below zero). Whole number.' },
    { id: 'ties', label: 'Ties (zero difference)', type: 'number', default: 0, min: 0, step: 1, optional: true, info: 'Pairs with no change. They are dropped and do not affect the p-value.' },
    {
      id: 'alt', label: 'Alternative hypothesis', type: 'select', default: 'two',
      info: 'Two-sided asks whether positives and negatives differ; greater asks whether positives are more common; less asks whether negatives are more common.',
      options: [
        { value: 'two', label: 'Two-sided (different)' },
        { value: 'greater', label: 'Greater (more positive)' },
        { value: 'less', label: 'Less (more negative)' },
      ],
    },
  ],
  outputs: [
    { id: 'p', label: 'p-value', primary: true, precision: 4, info: 'The exact binomial probability of a split at least this lopsided if positives and negatives were equally likely.' },
    { id: 'n', label: 'Pairs used (n)', format: 'integer', info: 'Positive plus negative pairs. Ties are not counted.' },
    { id: 'share', label: 'Share positive', precision: 4, info: 'Positive pairs divided by n, as a fraction.' },
    { id: 'tail', label: 'One-sided tail probability', precision: 6, info: 'The probability in the tail that matches your data (the smaller side for a two-sided test).' },
  ],
  compute: (v) => {
    const pos = num(v.pos);
    const neg = num(v.neg);
    const tiesRaw = num(v.ties);
    const ties = tiesRaw === null ? 0 : tiesRaw;
    const alt = String(v.alt ?? 'two');
    if (pos === null || neg === null) return { p: null };
    if (!Number.isInteger(pos) || !Number.isInteger(neg) || pos < 0 || neg < 0 || !Number.isInteger(ties) || ties < 0) {
      return { p: null, error: 'Counts must be whole numbers of zero or more.' };
    }
    const n = pos + neg;
    if (n === 0) return { p: null, error: 'Enter at least one pair with a positive or negative difference. Ties alone cannot be tested.' };
    if (n > MAX_N) return { p: null, error: 'n is too large for the exact sum (limit 1,000 non-tied pairs). Use a normal approximation instead.' };

    const pm = pmfHalf(n);
    const cumLow = (k: number) => Math.min(1, pm.slice(0, k + 1).reduce((a, b) => a + b, 0));
    const cumHigh = (k: number) => Math.min(1, pm.slice(k).reduce((a, b) => a + b, 0));
    const m = Math.min(pos, neg);
    let tail: number;
    let p: number;
    if (alt === 'greater') {
      tail = cumHigh(pos);
      p = tail;
    } else if (alt === 'less') {
      tail = cumLow(pos);
      p = tail;
    } else {
      tail = cumLow(m);
      p = Math.min(1, 2 * tail);
    }
    const share = pos / n;

    let lo = 0;
    let hi = n;
    if (n > 40) {
      const mu = n / 2;
      const sd = Math.sqrt(n) / 2;
      lo = Math.min(Math.max(0, Math.floor(mu - 4 * sd)), pos);
      hi = Math.max(Math.min(n, Math.ceil(mu + 4 * sd)), pos);
      if (hi - lo > 40) {
        lo = Math.max(0, Math.min(pos, Math.round(mu) - 20));
        hi = Math.min(n, lo + 40);
      }
    }
    const cats: string[] = [];
    const vals: number[] = [];
    for (let i = lo; i <= hi; i++) {
      cats.push(String(i));
      vals.push(pm[i]);
    }

    const sig = p < 0.05;
    const altText = alt === 'greater' ? 'P(X ≥ positives)' : alt === 'less' ? 'P(X ≤ positives)' : '2 × P(X ≤ smaller count)';
    return {
      p, n, share, tail,
      tone: sig ? 'good' : p < 0.1 ? 'ok' : 'warn',
      badge: sig ? 'Significant at 5%' : p < 0.1 ? 'Borderline' : 'Not significant at 5%',
      chart: {
        type: 'bar',
        title: `Number of positive pairs if + and − are equally likely (n = ${n}; yours highlighted)`,
        categories: cats,
        series: [{ name: 'Probability', values: vals }],
        highlight: pos - lo,
      },
      steps: [
        `Positives = ${pos}, negatives = ${neg}, ties dropped = ${ties}; n = ${n}`,
        `Under the null each pair is positive with probability 0.5, so the positive count is Binomial(${n}, 0.5)`,
        `One-sided tail = ${fmt(tail, 6)}`,
        `p = ${altText} = ${fmt(p, 6)}`,
      ],
      note: `Share positive = ${fmt(share, 4)}. The test counts signs only, so it ignores how big each difference is.`,
    };
  },
  content: {
    formula: ['n = positives + negatives (ties are dropped)', 'One-sided tail = Σ C(n, i) for i = 0..k, divided by 2ⁿ', 'Two-sided p = min(1, 2 × smaller tail)'],
    body: [
      'The sign test is one of the simplest nonparametric tests. For paired data such as before and after scores, it looks only at whether each difference is positive or negative. If nothing changed on average, positive and negative differences are equally likely, so the number of positives follows a binomial distribution with p = 0.5.',
      'Enter how many pairs went up and how many went down. Pairs with no change are ties; they are dropped, which reduces n. The p-value is the exact binomial tail, so it is valid for small samples and needs no normal approximation. Choose the two-sided option unless you decided the direction before collecting data.',
      'Because it ignores the size of the differences, the sign test has less power than the paired t-test or a rank test, but it makes almost no assumptions. It works for ordinal data and for outliers that would distort a mean. It is built for small to moderate samples and is limited here to 1,000 non-tied pairs.',
    ],
    faq: [
      { q: 'What does the sign test tell me?', a: 'Whether positive and negative paired differences are equally common. With 14 positives and 6 negatives (n = 20) the two-sided p-value is 0.1153, so that split is not significant at the 5% level.' },
      { q: 'How is the p-value calculated?', a: 'For n = 20 and a smaller count of 6, the tail is (1 + 20 + 190 + 1,140 + 4,845 + 15,504 + 38,760) ÷ 2²⁰ = 60,460 ÷ 1,048,576 = 0.0577. Doubling it gives the two-sided p of 0.1153.' },
      { q: 'What happens to ties?', a: 'Pairs with zero difference are dropped, which reduces n. They are not counted for or against either side.' },
      { q: 'Does the sign test use the size of differences?', a: 'No. It only uses signs. If the sizes matter, use a rank-based test such as the Wilcoxon signed-rank test, which has more power.' },
      { q: 'When should I use it?', a: 'Use it for paired data when the differences are not roughly normal, are ordinal, or you only recorded the direction. It is meant for small samples; with a large n the exact sum is limited to 1,000 pairs.' },
    ],
    sources: [
      { label: 'Wikipedia: Sign test', url: 'https://en.wikipedia.org/wiki/Sign_test' },
      { label: 'NIST e-Handbook of Statistical Methods', url: 'https://www.itl.nist.gov/div898/handbook/' },
    ],
  },
  related: ['binomial-probability', 'p-value', 'wilson-score-interval', 'ab-test'],
  examples: [
    // n=20, min=6: sum C(20,i) i=0..6 = 1+20+190+1140+4845+15504+38760 = 60460; /1048576 = 0.057659; two-sided 0.115318; share 14/20
    { values: { pos: 14, neg: 6, ties: 0, alt: 'two' }, expect: { p: 0.115318, n: 20, share: 0.7, tail: 0.057659 }, tolerance: 1e-5 },
    // greater: P(X>=14) = P(X<=6) by symmetry = 0.057659
    { values: { pos: 14, neg: 6, ties: 3, alt: 'greater' }, expect: { p: 0.057659, n: 20 }, tolerance: 1e-5 },
    // n=4, pos=4: P(X>=4) = 1/16 = 0.0625; two-sided 0.125
    { values: { pos: 4, neg: 0, ties: 0, alt: 'two' }, expect: { p: 0.125, tail: 0.0625 }, tolerance: 1e-9 },
  ],
});
