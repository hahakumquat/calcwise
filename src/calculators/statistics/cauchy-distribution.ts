import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'cauchy-distribution',
  title: 'Cauchy Distribution Calculator',
  category: 'statistics',
  description: 'Find the Cauchy distribution cumulative probability, density, right tail and quartiles from the location and scale, with a chart and why it has no mean.',
  keywords: ['cauchy distribution calculator', 'cauchy cdf', 'cauchy pdf', 'lorentz distribution', 'cauchy distribution quartiles', 'cauchy no mean'],
  updated: '2026-12-02',
  inputs: [
    { id: 'x0', label: 'Location (x₀)', type: 'number', default: 0, min: -1000000, max: 1000000, step: 0.5, info: 'The centre and peak of the curve. It is the median and the mode.' },
    { id: 'gamma', label: 'Scale (γ)', type: 'number', default: 1, min: 0.0001, max: 1000000, step: 0.5, info: 'Half the width of the curve at half its peak height. It must be positive.' },
    { id: 'x', label: 'Value (x)', type: 'number', default: 1, min: -1000000, max: 1000000, step: 0.5, info: 'The value you are asking about.' },
  ],
  outputs: [
    { id: 'cdf', label: 'P(X ≤ x)', format: 'percent', precision: 3, primary: true, info: '1/2 + arctan((x − x₀) ÷ γ) ÷ π. The chance the value is at most x.' },
    { id: 'right', label: 'P(X > x), right tail', format: 'percent', precision: 3, info: '1 minus the cumulative probability.' },
    { id: 'pdf', label: 'Density f(x)', precision: 6, info: '1 ÷ (π × γ × (1 + ((x − x₀) ÷ γ)²)). A height, not a probability.' },
    { id: 'q1', label: 'First quartile (25%)', precision: 4, info: 'x₀ − γ. A quarter of the probability lies below it.' },
    { id: 'q3', label: 'Third quartile (75%)', precision: 4, info: 'x₀ + γ. Three quarters of the probability lie below it.' },
  ],
  compute: (v) => {
    const x0 = num(v.x0), g = num(v.gamma), x = num(v.x);
    if (x0 === null || g === null || x === null) return { cdf: null };
    if (g <= 0) return { cdf: null, error: 'The scale must be greater than 0.' };
    const z = (x - x0) / g;
    const cdf = 0.5 + Math.atan(z) / Math.PI;
    // Right tail computed directly so it stays accurate far out in the tail.
    const right = 0.5 - Math.atan(z) / Math.PI;
    const pdf = 1 / (Math.PI * g * (1 + z * z));
    const q1 = x0 - g, q3 = x0 + g;
    const half = Math.max(5 * g, Math.abs(x - x0) * 1.25);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i <= 80; i++) {
      const t = x0 - half + (2 * half * i) / 80;
      xs.push(+t.toPrecision(6));
      ys.push(1 / (Math.PI * g * (1 + ((t - x0) / g) ** 2)));
    }
    return {
      cdf, right, pdf, q1, q3,
      tone: 'ok',
      badge: 'Mean and variance do not exist',
      note: `The chance of a value at or below ${fmt(x, 4)} is ${fmt(cdf * 100, 4)}%. The middle half of the probability lies between ${fmt(q1, 4)} and ${fmt(q3, 4)}. The Cauchy distribution has no mean or variance, so use the median ${fmt(x0, 4)} and the scale ${fmt(g, 4)} to describe it.`,
      chart: {
        type: 'line',
        title: 'Cauchy density f(t)',
        x: xs,
        xLabel: 'Value (t)',
        yLabel: 'Density',
        series: [{ name: 'Density', values: ys }],
        markers: [{ x: +x.toPrecision(6), label: `x = ${fmt(x, 4)}` }],
      },
      steps: [
        `z = (x − x₀) ÷ γ = (${fmt(x)} − ${fmt(x0)}) ÷ ${fmt(g)} = ${fmt(z, 6)}`,
        `P(X ≤ x) = 1/2 + arctan(z) ÷ π = ${fmt(cdf, 6)}`,
        `f(x) = 1 ÷ (π × γ × (1 + z²)) = ${fmt(pdf, 6)}`,
        `Quartiles: x₀ − γ = ${fmt(q1, 4)} and x₀ + γ = ${fmt(q3, 4)}`,
      ],
    };
  },
  content: {
    formula: ['f(x) = 1 ÷ (π × γ × (1 + ((x − x₀) ÷ γ)²))', 'P(X ≤ x) = 1/2 + arctan((x − x₀) ÷ γ) ÷ π', 'Median = mode = x₀; quartiles x₀ ± γ', 'Mean, variance: do not exist'],
    body: [
      'The Cauchy distribution is a bell-shaped curve with very heavy tails. It is the distribution of the ratio of two independent standard normal values, and it appears in physics as the Lorentz line shape. The Student t distribution with 1 degree of freedom is a Cauchy distribution with location 0 and scale 1.',
      'It has two parameters: the location x₀, which is the centre, and the scale γ, which is the distance from the centre to each quartile. Enter both and a value x to get the cumulative probability, the right tail and the density.',
      'The tails are so heavy that the mean and variance do not exist: averaging more Cauchy values does not settle down, and the average of n of them has the same distribution as one. Describe it with the median and the scale instead.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'With x₀ = 0, γ = 1 and x = 1, arctan(1) = π ÷ 4, so the cumulative probability is 1/2 + 1/4 = 75%. The density at the centre is 1 ÷ (π × 1) ≈ 0.3183, and the quartiles are −1 and 1.',
        ],
      },
    ],
    faq: [
      { q: 'What is P(X ≤ x₀ + γ)?', a: 'Exactly 0.75, because arctan(1) = π ÷ 4. That is why the third quartile is x₀ + γ.' },
      { q: 'What is the peak density?', a: '1 ÷ (π × γ). With γ = 1 it is about 0.3183.' },
      { q: 'Why does the Cauchy distribution have no mean?', a: 'The integral that defines the mean does not converge, because the tails fall off only like 1 ÷ x². The calculator shows the median and quartiles instead.' },
      { q: 'What is the probability of being at least 1 above the location with γ = 1?', a: '25%, by symmetry with the 75% cumulative value. The right tail at x = x₀ + γ is 25%.' },
      { q: 'How is it related to the t distribution?', a: 'Student t with 1 degree of freedom is a Cauchy distribution with x₀ = 0 and γ = 1.' },
    ],
    sources: [
      { label: 'Cauchy distribution (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Cauchy_distribution' },
      { label: 'NIST/SEMATECH e-Handbook of Statistical Methods: Cauchy distribution', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3663.htm' },
    ],
  },
  related: ['students-t-distribution', 'normal-distribution', 'logistic-distribution', 'uniform-distribution', 'laplace-distribution'],
  examples: [
    // x0 0, g 1, x 1: cdf .5+atan(1)/pi=.75; right .25; pdf 1/(2pi)=.15915494; quartiles -1, 1
    { values: { x0: 0, gamma: 1, x: 1 }, expect: { cdf: 0.75, right: 0.25, pdf: 0.15915494, q1: -1, q3: 1 }, tolerance: 1e-6 },
    // x0 2, g 4, x 2: cdf .5; pdf 1/(4pi)=.07957747; quartiles -2, 6
    { values: { x0: 2, gamma: 4, x: 2 }, expect: { cdf: 0.5, pdf: 0.07957747, q1: -2, q3: 6 }, tolerance: 1e-6 },
    // x0 3, g 2, x 5 = x0+g: cdf .75; pdf 1/(pi*2*2)=.07957747
    { values: { x0: 3, gamma: 2, x: 5 }, expect: { cdf: 0.75, pdf: 0.07957747 }, tolerance: 1e-6 },
  ],
});
