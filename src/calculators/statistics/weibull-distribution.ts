import { defineCalculator } from '../../lib/types';
import { num, lnGamma } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const gamma = (z: number) => Math.exp(lnGamma(z));

export default defineCalculator({
  slug: 'weibull-distribution',
  title: 'Weibull Distribution Calculator',
  category: 'statistics',
  description: 'Find the Weibull probability of failing by time x from the shape and scale, plus survival, density, hazard rate, mean and median, with a curve chart.',
  keywords: ['weibull distribution calculator', 'weibull cdf', 'weibull reliability', 'weibull mean and median', 'weibull shape and scale', 'failure probability calculator', 'weibull hazard rate'],
  updated: '2026-12-02',
  inputs: [
    { id: 'shape', label: 'Shape (k)', type: 'number', default: 2, min: 0.1, max: 50, step: 0.1, info: 'Below 1 the failure rate falls over time (early failures), at 1 it is constant (exponential), above 1 it rises (wear-out).' },
    { id: 'scale', label: 'Scale (λ)', type: 'number', default: 10, min: 0.0001, max: 1000000, step: 0.5, info: 'The characteristic life, in your time unit. About 63.2% of items fail by time x = λ whatever the shape.' },
    { id: 'x', label: 'Time (x)', type: 'number', default: 5, min: 0, max: 10000000, step: 0.5, info: 'The time you are asking about, in the same unit as the scale.' },
  ],
  outputs: [
    { id: 'cdf', label: 'P(X ≤ x): fails by x', format: 'percent', precision: 3, primary: true, info: '1 − e^(−(x/λ)^k). The chance the event has happened by time x.' },
    { id: 'survival', label: 'P(X > x): survives past x', format: 'percent', precision: 3, info: 'e^(−(x/λ)^k), the reliability at time x.' },
    { id: 'pdf', label: 'Density f(x)', precision: 6, info: '(k/λ) × (x/λ)^(k−1) × e^(−(x/λ)^k). The height of the curve at x, not a probability. Blank when it is infinite (x = 0 with k below 1).' },
    { id: 'hazard', label: 'Hazard rate h(x)', precision: 6, info: '(k/λ) × (x/λ)^(k−1). The instantaneous failure rate at x among items still working. Blank when infinite.' },
    { id: 'mean', label: 'Mean', precision: 4, info: 'λ × Γ(1 + 1/k).' },
    { id: 'median', label: 'Median', precision: 4, info: 'λ × (ln 2)^(1/k). Half of all lifetimes are shorter.' },
  ],
  compute: (v) => {
    const k = num(v.shape);
    const lam = num(v.scale);
    const x = num(v.x);
    if (k === null || lam === null || x === null) return { cdf: null };
    if (k <= 0) return { cdf: null, error: 'Shape must be above 0.' };
    if (lam <= 0) return { cdf: null, error: 'Scale must be above 0.' };
    if (x < 0) return { cdf: null, error: 'Time cannot be negative.' };
    const z = (x / lam) ** k;
    const survival = Math.exp(-z);
    const cdf = 1 - survival;
    const hazardRaw = (k / lam) * (x / lam) ** (k - 1);
    const hazard = Number.isFinite(hazardRaw) ? hazardRaw : null;
    const pdf = hazard === null ? null : hazard * survival;
    const mean = lam * gamma(1 + 1 / k);
    const median = lam * Math.LN2 ** (1 / k);
    const end = Math.max(2 * lam, x * 1.25);
    const xs: number[] = [];
    const ys: (number | null)[] = [];
    for (let i = 0; i <= 60; i++) {
      const t = (end * i) / 60;
      xs.push(+t.toPrecision(5));
      const h = (k / lam) * (t / lam) ** (k - 1);
      ys.push(Number.isFinite(h) ? h * Math.exp(-((t / lam) ** k)) : null);
    }
    return {
      cdf, survival, pdf, hazard, mean, median,
      tone: 'ok',
      badge: k < 1 ? 'Failure rate falls over time' : k === 1 ? 'Constant failure rate' : 'Failure rate rises over time',
      note: `With shape ${fmt(k)} and scale ${fmt(lam)}, the mean is ${fmt(mean, 5)} and the median is ${fmt(median, 5)}. The chance of surviving past ${fmt(x)} is ${fmt(survival * 100, 4)}%.`,
      chart: {
        type: 'line',
        title: 'Weibull density f(t)',
        x: xs,
        xLabel: 'Time (t)',
        yLabel: 'Density',
        series: [{ name: 'Density', values: ys }],
        markers: [{ x: +x.toPrecision(5), label: `x = ${fmt(x, 4)}` }],
      },
      steps: [
        `k = ${fmt(k)}, λ = ${fmt(lam)}, x = ${fmt(x)}, so (x ÷ λ)^k = ${fmt(z, 6)}`,
        `P(X > x) = e^(−${fmt(z, 6)}) = ${fmt(survival, 6)}`,
        `P(X ≤ x) = 1 − ${fmt(survival, 6)} = ${fmt(cdf, 6)}`,
        `Mean = λ × Γ(1 + 1/k) = ${fmt(lam)} × ${fmt(gamma(1 + 1 / k), 6)} = ${fmt(mean, 6)}`,
        `Median = λ × (ln 2)^(1/k) = ${fmt(median, 6)}`,
      ],
    };
  },
  content: {
    formula: ['f(x) = (k/λ) × (x/λ)^(k−1) × e^(−(x/λ)^k), x ≥ 0', 'P(X ≤ x) = 1 − e^(−(x/λ)^k)', 'Hazard h(x) = (k/λ) × (x/λ)^(k−1)', 'Mean = λ × Γ(1 + 1/k); median = λ × (ln 2)^(1/k)'],
    body: [
      'The Weibull distribution is the standard model for how long things last. It is used in reliability engineering for component lifetimes, in wind-speed studies and in survival analysis. It has two parameters: the scale λ, a typical lifetime, and the shape k, which says how the risk of failure changes with age.',
      'When k is below 1 the hazard falls over time, as with early "infant mortality" failures. When k equals 1 the hazard is constant and the Weibull becomes the exponential distribution. When k is above 1 the hazard rises, as with wear-out. A useful anchor: whatever the shape, 1 − e^(−1) ≈ 63.2% of items fail by x = λ.',
      'Use the same time unit for the scale and x. The mean uses the gamma function, which this page evaluates numerically.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'With k = 2 and λ = 10, the chance of failing by x = 5 is 1 − e^(−(0.5)²) = 1 − e^(−0.25) = 22.12%. The survival chance is 77.88%, the mean is 10 × Γ(1.5) ≈ 8.862 and the median is 10 × √(ln 2) ≈ 8.326.',
        ],
      },
    ],
    faq: [
      { q: 'What is the failure probability for k = 2, λ = 10 at x = 5?', a: '1 − e^(−0.25) ≈ 0.2212, or 22.12%. The chance of surviving past 5 is about 77.88%.' },
      { q: 'What is the mean when k = 2 and λ = 10?', a: 'λ × Γ(1.5) = 10 × 0.886227 ≈ 8.862. The median is 10 × √(ln 2) ≈ 8.326.' },
      { q: 'How does the Weibull relate to the exponential?', a: 'With k = 1 it is exponential with rate 1 ÷ λ. For λ = 2 and x = 3 the failure probability is 1 − e^(−1.5) ≈ 77.69%, and the mean and median are 2 and 1.386.' },
      { q: 'What does the shape parameter mean?', a: 'It controls the hazard rate. Below 1 it falls with time, at 1 it is constant, above 1 it rises. For k = 3, λ = 100, x = 80 the hazard is 0.0192 per time unit.' },
      { q: 'What fraction fails by x = λ?', a: '1 − e^(−1) ≈ 63.2%, for any shape.' },
    ],
    sources: [
      { label: 'Weibull distribution (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Weibull_distribution' },
      { label: 'NIST/SEMATECH e-Handbook of Statistical Methods: Weibull distribution', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3668.htm' },
    ],
  },
  related: ['exponential-distribution', 'poisson-probability', 'normal-distribution', 'geometric-distribution'],
  examples: [
    // k2 L10 x5: z=.25; surv e^-.25=.77880078; cdf .22119922; hazard .2*.5=.1; pdf .1*.77880078=.07788008; mean 10*Γ(1.5)=8.86226925; median 10*sqrt(ln2)=8.32554611
    { values: { shape: 2, scale: 10, x: 5 }, expect: { cdf: 0.22119922, survival: 0.77880078, pdf: 0.07788008, hazard: 0.1, mean: 8.86226925, median: 8.32554611 }, tolerance: 1e-6 },
    // k1 L2 x3 is exponential rate .5: cdf .77686984, pdf .11156508, mean 2, median 1.38629436
    { values: { shape: 1, scale: 2, x: 3 }, expect: { cdf: 0.77686984, pdf: 0.11156508, mean: 2, median: 1.38629436 }, tolerance: 1e-6 },
    // k3 L100 x80: z=.512; cdf .40070421; hazard .03*.64 = .0192; mean 89.29795116; median 88.49970445
    { values: { shape: 3, scale: 100, x: 80 }, expect: { cdf: 0.40070421, hazard: 0.0192, mean: 89.29795116, median: 88.49970445 }, tolerance: 1e-6 },
  ],
});
