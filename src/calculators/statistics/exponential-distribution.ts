import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'exponential-distribution',
  title: 'Exponential Distribution Calculator',
  category: 'statistics',
  description: 'Find the chance a waiting time is under or over x for a given rate, plus the density, mean and median, with steps and a curve chart.',
  keywords: ['exponential distribution calculator', 'exponential probability', 'waiting time probability', 'exponential cdf', 'exponential distribution formula', 'time between events', 'memoryless property'],
  updated: '2026-12-02',
  inputs: [
    { id: 'rate', label: 'Rate (λ)', type: 'number', default: 0.5, min: 0.0001, max: 10000, step: 0.1, info: 'Average number of events per unit of time. A rate of 0.5 per minute means one event every 2 minutes on average.' },
    { id: 'x', label: 'Time (x)', type: 'number', default: 3, min: 0, max: 100000, step: 0.1, info: 'The waiting time you are asking about, in the same time unit as the rate.' },
  ],
  outputs: [
    { id: 'cdf', label: 'P(X ≤ x): event within x', format: 'percent', precision: 3, primary: true, info: '1 − e^(−λx). The chance the wait for the next event is at most x.' },
    { id: 'survival', label: 'P(X > x): wait longer than x', format: 'percent', precision: 3, info: 'e^(−λx). The chance nothing has happened by time x.' },
    { id: 'pdf', label: 'Density f(x)', precision: 6, info: 'λ × e^(−λx). The height of the curve at x. It is not a probability by itself.' },
    { id: 'mean', label: 'Mean wait', precision: 4, info: '1 ÷ λ. Also the standard deviation.' },
    { id: 'median', label: 'Median wait', precision: 4, info: 'ln 2 ÷ λ, about 69.3% of the mean. Half of all waits are shorter.' },
  ],
  compute: (v) => {
    const rate = num(v.rate);
    const x = num(v.x);
    if (rate === null || x === null) return { cdf: null };
    if (rate <= 0) return { cdf: null, error: 'Rate must be above 0.' };
    if (x < 0) return { cdf: null, error: 'Time cannot be negative.' };
    const survival = Math.exp(-rate * x);
    const cdf = 1 - survival;
    const pdf = rate * survival;
    const mean = 1 / rate;
    const median = Math.LN2 / rate;
    // Chart window: 0 to the larger of 4 means and 1.25x.
    const end = Math.max(4 * mean, x * 1.25);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i <= 60; i++) {
      const t = (end * i) / 60;
      xs.push(+t.toPrecision(5));
      ys.push(rate * Math.exp(-rate * t));
    }
    return {
      cdf, survival, pdf, mean, median,
      tone: 'ok',
      badge: x > mean ? 'Longer than the mean wait' : 'Shorter than the mean wait',
      note: `With ${fmt(rate)} events per unit time, the average wait is ${fmt(mean, 5)}. The chance of waiting longer than ${fmt(x)} is ${fmt(survival * 100, 4)}%.`,
      chart: {
        type: 'line',
        title: 'Exponential density f(t) = λe^(−λt)',
        x: xs,
        xLabel: 'Time (t)',
        yLabel: 'Density',
        series: [{ name: 'Density', values: ys }],
        markers: [{ x: +x.toPrecision(5), label: `x = ${fmt(x, 4)}` }],
      },
      steps: [
        `λ = ${fmt(rate)}, x = ${fmt(x)}, so λx = ${fmt(rate * x, 6)}`,
        `P(X > x) = e^(−λx) = e^(−${fmt(rate * x, 6)}) = ${fmt(survival, 6)}`,
        `P(X ≤ x) = 1 − ${fmt(survival, 6)} = ${fmt(cdf, 6)}`,
        `f(x) = λ × e^(−λx) = ${fmt(rate)} × ${fmt(survival, 6)} = ${fmt(pdf, 6)}`,
        `Mean = 1 ÷ λ = ${fmt(mean, 6)}; median = ln 2 ÷ λ = ${fmt(median, 6)}`,
      ],
    };
  },
  content: {
    formula: ['f(x) = λ × e^(−λx), x ≥ 0', 'P(X ≤ x) = 1 − e^(−λx)', 'P(X > x) = e^(−λx)', 'Mean = SD = 1 ÷ λ; median = ln 2 ÷ λ'],
    body: [
      'The exponential distribution models the waiting time until the next event when events arrive at a steady average rate, independently of each other. Typical examples are the time between customer arrivals, between server requests, or between radioactive decays. It is the continuous partner of the Poisson distribution: if counts per interval are Poisson, the gaps between events are exponential.',
      'It is "memoryless". If you have already waited a while, the chance of waiting a further amount is the same as if you had just started. The mean and the standard deviation are both 1 ÷ λ, and the median is smaller than the mean (ln 2 ÷ λ) because the curve has a long right tail.',
      'Use the same time unit for the rate and for x. If events come 6 per hour and you care about 10 minutes, enter x = 10 ÷ 60 ≈ 0.1667 hours, or convert the rate to 0.1 per minute.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Customers arrive at a rate of λ = 0.5 per minute. The chance the next one arrives within 3 minutes is 1 − e^(−1.5) = 1 − 0.2231 = 77.69%. The chance of waiting more than 3 minutes is e^(−1.5) ≈ 22.31%. The mean wait is 2 minutes and the median is ln 2 ÷ 0.5 ≈ 1.386 minutes.',
        ],
      },
    ],
    faq: [
      { q: 'What is the chance of an event within 3 minutes when the rate is 0.5 per minute?', a: '1 − e^(−1.5) ≈ 0.7769, or 77.69%. The chance of waiting longer is about 22.31%.' },
      { q: 'What is the mean of an exponential distribution?', a: '1 ÷ λ. For λ = 0.5 that is 2, and the standard deviation is also 2.' },
      { q: 'Why is the median below the mean?', a: 'The curve has a long right tail that pulls the mean up. The median is ln 2 ÷ λ, about 0.693 of the mean; for λ = 0.5 it is 1.386.' },
      { q: 'What does the memoryless property mean?', a: 'P(X > s + t | X > s) = P(X > t). Having waited s already does not change the chance of waiting t more.' },
      { q: 'Is the density value a probability?', a: 'No. f(x) is the height of the curve and can exceed 1 for a large rate. Probabilities come from the area under it, which is what P(X ≤ x) gives.' },
    ],
    sources: [
      { label: 'Exponential distribution (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Exponential_distribution' },
      { label: 'NIST/SEMATECH e-Handbook of Statistical Methods: exponential distribution', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3667.htm' },
    ],
  },
  related: ['poisson-probability', 'geometric-distribution', 'normal-distribution', 'expected-value', 'rayleigh-distribution'],
  examples: [
    // rate .5, x 3: e^-1.5 = 0.22313016; cdf .77686984; pdf .5*.22313016 = .11156508; mean 2; median ln2/.5 = 1.38629436
    { values: { rate: 0.5, x: 3 }, expect: { cdf: 0.776869840, survival: 0.223130160, pdf: 0.111565080, mean: 2, median: 1.386294361 }, tolerance: 1e-6 },
    // rate 2, x .5: e^-1 = .36787944; cdf .63212056; pdf .73575888; mean .5; median .34657359
    { values: { rate: 2, x: 0.5 }, expect: { cdf: 0.632120559, survival: 0.367879441, pdf: 0.735758882, mean: 0.5, median: 0.34657359 }, tolerance: 1e-6 },
  ],
});
