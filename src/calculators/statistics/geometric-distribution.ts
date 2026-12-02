import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const MAX_K = 100000;

export default defineCalculator({
  slug: 'geometric-distribution',
  title: 'Geometric Distribution Calculator',
  category: 'statistics',
  description: 'Find the chance that your first success arrives on trial k, within k trials, or after more than k, plus the mean and standard deviation, with steps and a chart.',
  keywords: ['geometric distribution calculator', 'geometric probability', 'trials until first success', 'geometric distribution formula', 'geometric pmf', 'geometpdf', 'expected number of trials'],
  updated: '2026-12-02',
  inputs: [
    { id: 'p', label: 'Success probability (p)', type: 'number', default: 0.2, min: 0.0001, max: 1, step: 0.01, info: 'The chance of success on each trial, as a decimal above 0 and up to 1. For example 1/6 ≈ 0.1667 for rolling a six.' },
    { id: 'k', label: 'Trial number (k)', type: 'number', default: 3, min: 1, max: MAX_K, step: 1, info: 'The trial you are asking about, counting from 1. Whole numbers only. The first success on trial 3 means two failures and then a success.' },
  ],
  outputs: [
    { id: 'exact', label: 'P(X = k): first success on trial k', precision: 6, primary: true, info: '(1 − p)^(k − 1) × p: k − 1 failures in a row, then a success.' },
    { id: 'atMost', label: 'P(X ≤ k): success within k trials', precision: 6, info: '1 − (1 − p)^k: the chance that at least one of the first k trials succeeds.' },
    { id: 'moreThan', label: 'P(X > k): still no success after k trials', precision: 6, info: '(1 − p)^k: all of the first k trials fail.' },
    { id: 'mean', label: 'Expected number of trials', precision: 4, info: '1 ÷ p: the average number of trials needed to get the first success.' },
    { id: 'sd', label: 'Standard deviation', precision: 4, info: '√(1 − p) ÷ p.' },
  ],
  compute: (v) => {
    const p = num(v.p);
    const k = num(v.k);
    if (p === null || k === null) return { exact: null };
    if (p <= 0 || p > 1) return { exact: null, error: 'Success probability must be above 0 and at most 1.' };
    if (!Number.isInteger(k) || k < 1) return { exact: null, error: 'Trial number must be a whole number of at least 1.' };
    if (k > MAX_K) return { exact: null, error: `Trial number can be at most ${MAX_K.toLocaleString('en-US')}.` };
    const q = 1 - p;
    const exact = Math.pow(q, k - 1) * p;
    const moreThan = Math.pow(q, k);
    const atMost = 1 - moreThan;
    const mean = 1 / p;
    const sd = Math.sqrt(q) / p;

    // Chart window: trials 1 up to about the 99th percentile, always including k, at most 30 bars.
    const p99 = p >= 1 ? 1 : Math.ceil(Math.log(0.01) / Math.log(q));
    const end = Math.max(k, Math.min(30, p99));
    const start = Math.max(1, end - 29);
    const cats: string[] = [];
    const vals: number[] = [];
    for (let i = start; i <= end; i++) {
      cats.push(String(i));
      vals.push(Math.pow(q, i - 1) * p);
    }

    return {
      exact, atMost, moreThan, mean, sd,
      tone: exact >= 0.2 ? 'good' : exact >= 0.05 ? 'ok' : 'warn',
      badge: exact >= 0.2 ? 'Likely outcome' : exact >= 0.05 ? 'Plausible outcome' : 'Unlikely outcome',
      note: `With p = ${fmt(p)}, you need ${fmt(mean, 4)} trials on average for the first success.`,
      chart: {
        type: 'bar',
        title: `Chance the first success lands on each trial (trial ${k} highlighted)`,
        categories: cats,
        series: [{ name: 'Probability', values: vals }],
        highlight: k - start,
      },
      steps: [
        `p = ${fmt(p)}, q = 1 − p = ${fmt(q)}, k = ${k}`,
        `P(X = ${k}) = q^${k - 1} × p = ${fmt(exact, 6)}`,
        `P(X > ${k}) = q^${k} = ${fmt(moreThan, 6)}, so P(X ≤ ${k}) = 1 − ${fmt(moreThan, 6)} = ${fmt(atMost, 6)}`,
        `Mean = 1 ÷ p = ${fmt(mean, 6)}; SD = √q ÷ p = ${fmt(sd, 6)}`,
      ],
    };
  },
  content: {
    formula: ['P(X = k) = (1 − p)^(k − 1) × p', 'P(X ≤ k) = 1 − (1 − p)^k', 'Mean = 1 ÷ p', 'SD = √(1 − p) ÷ p'],
    body: [
      'The geometric distribution describes how many independent trials you need until the first success, when every trial has the same chance p of success. Typical examples are the number of rolls until you get a six, the number of sales calls until the first yes, or the number of attempts until a part passes a test.',
      'This calculator counts the trial on which the success happens, so the smallest possible value is 1. Some textbooks and software instead count the failures before the first success, which starts at 0. If your source does that, subtract 1 from k.',
      'The distribution is "memoryless": after a run of failures, the chance of success on the next trial is still p. It assumes the trials are independent and p never changes.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'With p = 0.2 and k = 3, the first success is on trial 3 if the first two trials fail and the third succeeds: 0.8 × 0.8 × 0.2 = 0.128. The chance of at least one success within 3 trials is 1 − 0.8³ = 0.488. The expected number of trials is 1 ÷ 0.2 = 5.',
        ],
      },
    ],
    faq: [
      { q: 'What is the chance the first success is on trial 3 when p = 0.2?', a: '0.8² × 0.2 = 0.128, or 12.8%. The chance of a success within 3 trials is 1 − 0.8³ = 0.488.' },
      { q: 'How many trials do I need on average?', a: '1 ÷ p. For p = 0.2 that is 5 trials, and the standard deviation is √0.8 ÷ 0.2 ≈ 4.472.' },
      { q: 'Does it count failures or trials?', a: 'Trials, including the successful one, so k starts at 1. If your textbook counts failures before the first success, use k − 1 for that count.' },
      { q: 'What if p is 1?', a: 'Success is certain on every trial, so the first success is on trial 1 with probability 1, and the mean is 1.' },
      { q: 'When does the geometric model not apply?', a: 'It needs independent trials with a constant p. If p changes, for example when you draw without replacement from a small pool, the model is only an approximation.' },
    ],
    sources: [
      { label: 'Geometric distribution (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Geometric_distribution' },
      { label: 'NIST/SEMATECH e-Handbook of Statistical Methods: probability distributions', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda366.htm' },
    ],
  },
  related: ['binomial-probability', 'negative-binomial-probability', 'poisson-probability', 'expected-value'],
  examples: [
    // p .2, k 3: .8^2*.2 = .128; 1-.8^3 = .488; .8^3 = .512; mean 5; sd sqrt(.8)/.2 = 4.472136
    { values: { p: 0.2, k: 3 }, expect: { exact: 0.128, atMost: 0.488, moreThan: 0.512, mean: 5, sd: 4.472135955 }, tolerance: 1e-6 },
    // p .5, k 1: .5; 1-.5 = .5; mean 2; sd sqrt(.5)/.5 = 1.414214
    { values: { p: 0.5, k: 1 }, expect: { exact: 0.5, atMost: 0.5, mean: 2, sd: 1.414213562 }, tolerance: 1e-6 },
    // p 1: certain on trial 1
    { values: { p: 1, k: 1 }, expect: { exact: 1, atMost: 1, moreThan: 0, mean: 1, sd: 0 }, tolerance: 1e-9 },
  ],
});
