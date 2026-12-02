import { defineCalculator } from '../../lib/types';
import { num, lnGamma, tCdf } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

/** Student's t density with df degrees of freedom. */
function tPdf(t: number, df: number): number {
  return Math.exp(lnGamma((df + 1) / 2) - lnGamma(df / 2) - 0.5 * Math.log(df * Math.PI) - ((df + 1) / 2) * Math.log1p((t * t) / df));
}

export default defineCalculator({
  slug: 'students-t-distribution',
  title: "Student's t Distribution Calculator",
  category: 'statistics',
  description: "Find the Student's t cumulative probability, one-tailed and two-tailed p-values and density from the degrees of freedom and a t value, with a chart.",
  keywords: ["student's t distribution calculator", 't distribution cdf', 't distribution p-value', 't value to probability', 't distribution density', 't distribution degrees of freedom'],
  updated: '2026-12-02',
  inputs: [
    { id: 'df', label: 'Degrees of freedom (df)', type: 'number', default: 10, min: 1, max: 100000, step: 1, info: 'A positive whole number. For a one-sample t-test it is the sample size minus 1.' },
    { id: 't', label: 't value', type: 'number', default: 2, min: -1000, max: 1000, step: 0.1, info: 'The t statistic you are asking about. It can be negative.' },
  ],
  outputs: [
    { id: 'cdf', label: 'P(T ≤ t)', format: 'percent', precision: 3, primary: true, info: 'The chance a t-distributed value is at most t.' },
    { id: 'right', label: 'P(T > t), right tail', format: 'percent', precision: 3, info: '1 minus the cumulative probability. The one-tailed p-value for a positive t.' },
    { id: 'two', label: 'Two-tailed p-value', format: 'percent', precision: 3, info: 'P(|T| ≥ |t|) = 2 × the smaller tail. The usual p-value for a two-sided t-test.' },
    { id: 'pdf', label: 'Density f(t)', precision: 6, info: 'The height of the curve at t. A height, not a probability.' },
    { id: 'mean', label: 'Mean', precision: 4, info: '0 when df is at least 2. Blank when df = 1, where the mean does not exist.' },
    { id: 'variance', label: 'Variance', precision: 4, info: 'df ÷ (df − 2) when df is above 2. Blank for df of 2 or less, where it is infinite or undefined.' },
  ],
  compute: (v) => {
    const df = num(v.df), t = num(v.t);
    if (df === null || t === null) return { cdf: null };
    if (df < 1 || !Number.isInteger(df)) return { cdf: null, error: 'Degrees of freedom must be a whole number of at least 1.' };
    const cdf = Math.min(1, Math.max(0, tCdf(t, df)));
    const right = Math.min(1, Math.max(0, tCdf(-t, df)));
    const two = Math.min(1, 2 * Math.min(cdf, right));
    const pdf = tPdf(t, df);
    const mean = df > 1 ? 0 : null;
    const variance = df > 2 ? df / (df - 2) : null;
    const sd = variance === null ? 3 : Math.sqrt(variance);
    const half = Math.max(4 * sd, Math.abs(t) * 1.25, 4);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i <= 80; i++) {
      const x = -half + (2 * half * i) / 80;
      xs.push(+x.toPrecision(5));
      ys.push(tPdf(x, df));
    }
    return {
      cdf, right, two, pdf, mean, variance,
      tone: 'ok',
      badge: two < 0.05 ? 'Two-tailed p below 0.05' : 'Two-tailed p 0.05 or more',
      note: `With ${fmt(df)} degrees of freedom, the chance of a value at or below t = ${fmt(t, 4)} is ${fmt(cdf * 100, 4)}%. The right tail is ${fmt(right * 100, 4)}% and the two-tailed p-value is ${fmt(two * 100, 4)}%.`,
      chart: {
        type: 'line',
        title: "Student's t density f(x)",
        x: xs,
        xLabel: 't',
        yLabel: 'Density',
        series: [{ name: 'Density', values: ys }],
        markers: [{ x: +t.toPrecision(5), label: `t = ${fmt(t, 4)}` }],
      },
      steps: [
        `df = ${fmt(df)}, t = ${fmt(t)}`,
        `P(T ≤ t) = ${fmt(cdf, 6)}`,
        `P(T > t) = ${fmt(right, 6)}`,
        `Two-tailed p = 2 × min(${fmt(cdf, 6)}, ${fmt(right, 6)}) = ${fmt(two, 6)}`,
      ],
    };
  },
  content: {
    formula: ['f(t) = Γ((df + 1) ÷ 2) ÷ (√(df × π) × Γ(df ÷ 2)) × (1 + t² ÷ df)^(−(df + 1) ÷ 2)', 'P(T ≤ t) = 1 − ½ × I(df ÷ (df + t²); df ÷ 2, ½) for t ≥ 0, with I the regularized incomplete beta function', 'Two-tailed p = 2 × P(T > |t|)', 'Mean = 0 for df > 1; variance = df ÷ (df − 2) for df > 2'],
    body: [
      "Student's t distribution describes a sample mean standardised by the sample standard deviation instead of the true one. It looks like a normal curve but has heavier tails, and the fewer the degrees of freedom the heavier they are. As df grows it approaches the standard normal.",
      'Enter the degrees of freedom and a t value. The calculator gives the cumulative probability, the right-tail and two-tailed p-values and the density. The two-tailed value is the p-value for a two-sided t-test; the right tail is the one-sided p-value for a positive t.',
      'The mean exists only when df is above 1 and the variance only when df is above 2. With df = 1 the distribution is the Cauchy distribution.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'With df = 1 the cumulative probability has the closed form 1/2 + arctan(t) ÷ π. At t = 1 that is 0.5 + 0.25 = 0.75, so the right tail is 25% and the two-tailed p-value is 50%. The density is 1 ÷ (π × (1 + t²)) = 1 ÷ (2π) ≈ 0.1592.',
        ],
      },
    ],
    faq: [
      { q: 'What is P(T ≤ 1) when df = 1?', a: 'Exactly 0.75, or 75%. The right tail is 25% and the two-tailed p-value is 50%.' },
      { q: 'What is the density when df = 2 and t = 1?', a: 'About 0.1925, which is 3^(−3/2). The cumulative probability is about 78.87%.' },
      { q: 'What are the mean and variance when df = 5?', a: 'The mean is 0 and the variance is 5 ÷ 3 ≈ 1.6667.' },
      { q: 'Why are the mean and variance blank for small df?', a: 'The mean does not exist when df is 1, and the variance is infinite when df is 2 and undefined when df is 1. The calculator leaves them blank.' },
      { q: 'What is the 5% two-tailed critical value for df = 10?', a: 'About 2.228. At t = 2.228 with df = 10 the two-tailed p-value is close to 5%.' },
    ],
    sources: [
      { label: "Student's t-distribution (Wikipedia)", url: 'https://en.wikipedia.org/wiki/Student%27s_t-distribution' },
      { label: "NIST/SEMATECH e-Handbook of Statistical Methods: Student's t distribution", url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3664.htm' },
    ],
  },
  related: ['normal-distribution', 'p-value', 'confidence-interval', 'chi-square-distribution'],
  examples: [
    // df1 t1: cdf 1/2+atan(1)/pi=.75; right .25; two .5; pdf 1/(2pi)=.15915494; mean blank
    { values: { df: 1, t: 1 }, expect: { cdf: 0.75, right: 0.25, two: 0.5, pdf: 0.15915494 }, tolerance: 1e-6 },
    // df2 t1: cdf 1/2+t/(2*sqrt(2+t^2))=.5+1/(2*sqrt3)=.78867513; pdf 3^-1.5=.19245009; mean 0
    { values: { df: 2, t: 1 }, expect: { cdf: 0.78867513, pdf: 0.19245009, mean: 0 }, tolerance: 1e-6 },
    // df3 t0: cdf .5; pdf 6*sqrt3/(9*pi)=.36755260; variance 3
    { values: { df: 3, t: 0 }, expect: { cdf: 0.5, pdf: 0.3675526, mean: 0, variance: 3 }, tolerance: 1e-6 },
    // df5: variance 5/3
    { values: { df: 5, t: 0 }, expect: { variance: 5 / 3 }, tolerance: 1e-9 },
  ],
});
