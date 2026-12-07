import { defineCalculator } from '../../lib/types';
import { num, lnGamma, fCdf } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

/** F density; null where it is infinite (x = 0 with d1 = 1). */
function fPdf(x: number, d1: number, d2: number): number | null {
  if (x < 0) return 0;
  if (x === 0) return d1 === 1 ? null : d1 === 2 ? 1 : 0;
  const lnB = lnGamma(d1 / 2) + lnGamma(d2 / 2) - lnGamma((d1 + d2) / 2);
  return Math.exp((d1 / 2) * Math.log(d1) + (d2 / 2) * Math.log(d2) + (d1 / 2 - 1) * Math.log(x) - ((d1 + d2) / 2) * Math.log(d2 + d1 * x) - lnB);
}

export default defineCalculator({
  slug: 'f-distribution',
  title: 'F Distribution Calculator',
  category: 'statistics',
  description: 'Find the F distribution cumulative probability, right-tail p-value, density and mean from the numerator and denominator degrees of freedom, with a chart.',
  keywords: ['f distribution calculator', 'f distribution cdf', 'f test p-value', 'f distribution right tail', 'f distribution density', 'anova f value to p'],
  updated: '2026-12-02',
  inputs: [
    { id: 'd1', label: 'Numerator degrees of freedom (d1)', type: 'number', default: 5, min: 1, max: 100000, step: 1, info: 'A positive whole number. In ANOVA it is the number of groups minus 1.' },
    { id: 'd2', label: 'Denominator degrees of freedom (d2)', type: 'number', default: 10, min: 1, max: 100000, step: 1, info: 'A positive whole number. In ANOVA it is the total sample size minus the number of groups.' },
    { id: 'x', label: 'F value (x)', type: 'number', default: 3, min: 0, max: 100000, step: 0.1, info: 'The F statistic you are asking about. It cannot be negative.' },
  ],
  outputs: [
    { id: 'cdf', label: 'P(X ≤ x)', format: 'percent', precision: 3, primary: true, info: 'The regularized incomplete beta function at d1·x ÷ (d1·x + d2). The chance the value is at most x.' },
    { id: 'right', label: 'P(X > x), right tail', format: 'percent', precision: 3, info: '1 minus the cumulative probability. For an F test this is the p-value.' },
    { id: 'mean', label: 'Mean', precision: 4, info: 'd2 ÷ (d2 − 2) when d2 is above 2. Blank otherwise, where the mean does not exist.' },
    { id: 'pdf', label: 'Density f(x)', precision: 6, info: 'The height of the curve at x. A height, not a probability. Blank when infinite (x = 0 with d1 = 1).' },
  ],
  compute: (v) => {
    const d1 = num(v.d1), d2 = num(v.d2), x = num(v.x);
    if (d1 === null || d2 === null || x === null) return { cdf: null };
    if (d1 < 1 || d2 < 1 || !Number.isInteger(d1) || !Number.isInteger(d2)) return { cdf: null, error: 'Both degrees of freedom must be whole numbers of at least 1.' };
    if (x < 0) return { cdf: null, error: 'The F value cannot be negative.' };
    const cdf = Math.min(1, Math.max(0, fCdf(x, d1, d2)));
    const right = 1 - cdf;
    const mean = d2 > 2 ? d2 / (d2 - 2) : null;
    const pdf = fPdf(x, d1, d2);
    const end = Math.max(d2 > 4 ? mean! + 4 * Math.sqrt((2 * d2 * d2 * (d1 + d2 - 2)) / (d1 * (d2 - 2) * (d2 - 2) * (d2 - 4))) : 5, x * 1.25, 3);
    const xs: number[] = [];
    const ys: (number | null)[] = [];
    for (let i = 0; i <= 80; i++) {
      const t = (end * i) / 80;
      xs.push(+t.toPrecision(5));
      ys.push(fPdf(t, d1, d2));
    }
    return {
      cdf, right, mean, pdf,
      tone: 'ok',
      badge: right < 0.05 ? 'Right tail below 5%' : 'Right tail 5% or more',
      note: `With ${fmt(d1)} and ${fmt(d2)} degrees of freedom, the chance of a value at or below ${fmt(x)} is ${fmt(cdf * 100, 4)}%. The right-tail probability, the p-value of an F test, is ${fmt(right * 100, 4)}%.`,
      chart: {
        type: 'line',
        title: 'F density f(t)',
        x: xs,
        xLabel: 'Value (t)',
        yLabel: 'Density',
        series: [{ name: 'Density', values: ys }],
        markers: [{ x: +x.toPrecision(5), label: `x = ${fmt(x, 4)}` }],
      },
      steps: [
        `d1 = ${fmt(d1)}, d2 = ${fmt(d2)}, x = ${fmt(x)}`,
        `Beta argument = d1·x ÷ (d1·x + d2) = ${fmt((d1 * x) / (d1 * x + d2), 6)}`,
        `P(X ≤ x) = ${fmt(cdf, 6)}`,
        `P(X > x) = 1 − ${fmt(cdf, 6)} = ${fmt(right, 6)}`,
      ],
    };
  },
  content: {
    formula: ['X = (U1 ÷ d1) ÷ (U2 ÷ d2), with U1, U2 independent chi-square variables', 'P(X ≤ x) = I(d1·x ÷ (d1·x + d2); d1 ÷ 2, d2 ÷ 2), the regularized incomplete beta function', 'Mean = d2 ÷ (d2 − 2) for d2 > 2', 'd1 = 2: P(X > x) = (d2 ÷ (d2 + 2x))^(d2 ÷ 2)'],
    body: [
      'The F distribution is the ratio of two independent chi-square values, each divided by its degrees of freedom. It is positive and right-skewed, and it is the reference curve for ANOVA, for comparing two variances and for the overall F test in regression.',
      'Enter the numerator degrees of freedom d1, the denominator degrees of freedom d2 and an F value. The calculator gives the cumulative probability, the right-tail probability (the p-value when x is a test statistic), the mean and the density.',
      'The mean exists only when d2 is above 2, so it is left blank otherwise. Order matters: swapping d1 and d2 gives a different distribution.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'With d1 = 2, d2 = 4 and x = 2, the right tail is (4 ÷ (4 + 4))² = 0.25, so the cumulative probability is 75%. The density is 2 × 4² ÷ (B(1, 2) × 8³) = 32 ÷ 256 = 0.125, and the mean is 4 ÷ 2 = 2.',
        ],
      },
    ],
    faq: [
      { q: 'What is P(X ≤ 2) for d1 = 2 and d2 = 4?', a: 'Exactly 0.75, or 75%. The right tail is 25%.' },
      { q: 'What is the density for d1 = 2, d2 = 4 at x = 2?', a: '0.125.' },
      { q: 'What is the cumulative probability for d1 = d2 = 2 at x = 1?', a: '0.5, because the cumulative function is x ÷ (1 + x). The density there is 0.25 and the mean does not exist.' },
      { q: 'Why is the mean blank?', a: 'The mean d2 ÷ (d2 − 2) exists only when d2 is above 2. For d2 = 1 or 2 it is infinite or undefined, so the calculator leaves it blank.' },
      { q: 'Is the right tail the p-value?', a: 'For an F test, yes: the p-value is the probability of a statistic at least as large as the one you observed, which is P(X > x).' },
    ],
    sources: [
      { label: 'F-distribution (Wikipedia)', url: 'https://en.wikipedia.org/wiki/F-distribution' },
      { label: 'NIST/SEMATECH e-Handbook of Statistical Methods: F distribution', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3665.htm' },
    ],
  },
  related: ['chi-square-distribution', 'p-value', 'normal-distribution', 'beta-distribution', 'triangular-distribution'],
  examples: [
    // d1 2, d2 4, x 2: sf (4/8)^2=.25; cdf .75; pdf 2*16/(.5*512)=.125; mean 4/2=2
    { values: { d1: 2, d2: 4, x: 2 }, expect: { cdf: 0.75, right: 0.25, pdf: 0.125, mean: 2 }, tolerance: 1e-6 },
    // d1 2, d2 2, x 1: cdf x/(1+x)=.5; pdf (1+x)^-2=.25
    { values: { d1: 2, d2: 2, x: 1 }, expect: { cdf: 0.5, pdf: 0.25 }, tolerance: 1e-6 },
    // d1 2, d2 6, x 1: sf (6/8)^3=.421875; mean 6/4=1.5
    { values: { d1: 2, d2: 6, x: 1 }, expect: { right: 0.421875, mean: 1.5 }, tolerance: 1e-6 },
  ],
});
