import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const MAX_N = 1000;

/** P(N = n) for n = r..nMax, computed in log space. Index i holds n = r + i. */
function pmfs(r: number, p: number, nMax: number): number[] {
  const lf = [0];
  for (let i = 1; i <= nMax; i++) lf.push(lf[i - 1] + Math.log(i));
  const out: number[] = [];
  for (let n = r; n <= nMax; n++) {
    if (p === 1) {
      out.push(n === r ? 1 : 0);
      continue;
    }
    // C(n - 1, r - 1) p^r (1 - p)^(n - r)
    const lc = lf[n - 1] - lf[r - 1] - lf[n - r];
    out.push(Math.exp(lc + r * Math.log(p) + (n - r) * Math.log(1 - p)));
  }
  return out;
}

export default defineCalculator({
  slug: 'negative-binomial-probability',
  title: 'Negative Binomial Probability Calculator',
  category: 'statistics',
  description: 'Find the chance that your r-th success lands on trial n, or within n trials, plus the mean and standard deviation of the trials needed, with steps and a chart.',
  keywords: ['negative binomial calculator', 'negative binomial distribution', 'trials until r successes', 'negative binomial probability', 'pascal distribution', 'nbinompdf', 'rth success'],
  updated: '2026-12-02',
  inputs: [
    { id: 'r', label: 'Successes wanted (r)', type: 'number', default: 3, min: 1, max: MAX_N, step: 1, info: 'How many successes you are waiting for. A whole number of at least 1. With r = 1 this is the geometric distribution.' },
    { id: 'p', label: 'Success probability (p)', type: 'number', default: 0.5, min: 0.0001, max: 1, step: 0.01, info: 'The chance of success on each trial, as a decimal above 0 and up to 1.' },
    { id: 'n', label: 'Trial number (n)', type: 'number', default: 5, min: 1, max: MAX_N, step: 1, info: 'The trial you are asking about. It must be at least r, because you cannot get r successes in fewer than r trials. Up to 1,000.' },
  ],
  outputs: [
    { id: 'exact', label: 'P(N = n): r-th success on trial n', precision: 6, primary: true, info: 'C(n − 1, r − 1) × p^r × (1 − p)^(n − r): exactly r − 1 successes in the first n − 1 trials, then a success on trial n.' },
    { id: 'atMost', label: 'P(N ≤ n): r successes within n trials', precision: 6, info: 'The sum of the exact probabilities for trials r up to n.' },
    { id: 'atLeast', label: 'P(N ≥ n): needs n or more trials', precision: 6, info: '1 − P(N ≤ n − 1): the chance that you do not yet have r successes after n − 1 trials.' },
    { id: 'mean', label: 'Expected number of trials', precision: 4, info: 'r ÷ p: the average number of trials needed for r successes.' },
    { id: 'sd', label: 'Standard deviation', precision: 4, info: '√(r × (1 − p)) ÷ p.' },
  ],
  compute: (v) => {
    const r = num(v.r);
    const p = num(v.p);
    const n = num(v.n);
    if (r === null || p === null || n === null) return { exact: null };
    if (!Number.isInteger(r) || r < 1) return { exact: null, error: 'Successes wanted must be a whole number of at least 1.' };
    if (r > MAX_N) return { exact: null, error: `Successes wanted can be at most ${MAX_N.toLocaleString('en-US')}.` };
    if (p <= 0 || p > 1) return { exact: null, error: 'Success probability must be above 0 and at most 1.' };
    if (!Number.isInteger(n) || n < 1) return { exact: null, error: 'Trial number must be a whole number of at least 1.' };
    if (n > MAX_N) return { exact: null, error: `Trial number can be at most ${MAX_N.toLocaleString('en-US')}.` };
    if (n < r) return { exact: null, error: 'Trial number must be at least the number of successes wanted.' };

    const pm = pmfs(r, p, n);
    const exact = pm[n - r];
    const atMost = Math.min(1, pm.reduce((a, b) => a + b, 0));
    const before = pm.slice(0, n - r).reduce((a, b) => a + b, 0);
    const atLeast = Math.max(0, 1 - before);
    const mean = r / p;
    const sd = Math.sqrt(r * (1 - p)) / p;

    // Chart: trials r.. up to at most 40 bars, always including n.
    const hi = Math.min(MAX_N, Math.max(n, Math.ceil(mean + 3 * sd)));
    const lo = Math.max(r, hi - 39);
    const all = pmfs(r, p, hi);
    const cats: string[] = [];
    const vals: number[] = [];
    for (let i = lo; i <= hi; i++) {
      cats.push(String(i));
      vals.push(all[i - r]);
    }

    return {
      exact, atMost, atLeast, mean, sd,
      tone: exact >= 0.2 ? 'good' : exact >= 0.05 ? 'ok' : 'warn',
      badge: exact >= 0.2 ? 'Likely outcome' : exact >= 0.05 ? 'Plausible outcome' : 'Unlikely outcome',
      note: `Waiting for ${r} success${r === 1 ? '' : 'es'} at p = ${fmt(p)} takes ${fmt(mean, 4)} trials on average.`,
      chart: {
        type: 'bar',
        title: `Chance the ${r}-th success lands on each trial (trial ${n} highlighted)`,
        categories: cats,
        series: [{ name: 'Probability', values: vals }],
        highlight: n - lo,
      },
      steps: [
        `r = ${r}, p = ${fmt(p)}, n = ${n}`,
        `P(N = ${n}) = C(${n - 1}, ${r - 1}) × ${fmt(p)}^${r} × ${fmt(1 - p)}^${n - r} = ${fmt(exact, 6)}`,
        `P(N ≤ ${n}) = sum of P(N = i) for i = ${r} to ${n} = ${fmt(atMost, 6)}`,
        `P(N ≥ ${n}) = 1 − P(N ≤ ${n - 1}) = ${fmt(atLeast, 6)}`,
        `Mean = r ÷ p = ${fmt(mean, 6)}; SD = √(r × (1 − p)) ÷ p = ${fmt(sd, 6)}`,
      ],
    };
  },
  content: {
    formula: ['P(N = n) = C(n − 1, r − 1) × p^r × (1 − p)^(n − r), for n ≥ r', 'Mean = r ÷ p', 'SD = √(r × (1 − p)) ÷ p'],
    body: [
      'The negative binomial distribution (also called the Pascal distribution when r is a whole number) tells you how many independent trials it takes to collect r successes when every trial has the same chance p. It generalises the geometric distribution, which is the case r = 1.',
      'This calculator counts trials, so n is the trial on which the r-th success happens and the smallest possible n is r. Some textbooks and software count only the failures before the r-th success; to convert, subtract r from n.',
      'The last trial must be a success, which is why the formula chooses where the other r − 1 successes fall among the first n − 1 trials. The model assumes independent trials and a constant p.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'You want 3 successes with p = 0.5 and ask about trial 5. The first 4 trials must hold exactly 2 successes: C(4, 2) = 6 ways. Then trial 5 is a success. So P = 6 × 0.5³ × 0.5² = 6 ÷ 32 = 0.1875. The expected number of trials is 3 ÷ 0.5 = 6.',
        ],
      },
    ],
    faq: [
      { q: 'What is the chance the 3rd success is on trial 5 with p = 0.5?', a: 'C(4,2) × 0.5³ × 0.5² = 6 ÷ 32 = 0.1875, about 18.8%. The chance of getting 3 successes within 5 trials is 0.5.' },
      { q: 'How many trials do I need on average?', a: 'r ÷ p. For r = 3 and p = 0.5 that is 6 trials, with a standard deviation of √1.5 ÷ 0.5 ≈ 2.449.' },
      { q: 'How is this different from the binomial distribution?', a: 'The binomial fixes the number of trials and counts successes. The negative binomial fixes the number of successes and counts trials.' },
      { q: 'Why must n be at least r?', a: 'You cannot get r successes in fewer than r trials, so the probability is 0 for any n below r. The calculator asks for n ≥ r.' },
      { q: 'Does it count failures or trials?', a: 'Trials, including the final success. If your source counts failures, the number of failures is n − r.' },
    ],
    sources: [
      { label: 'Negative binomial distribution (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Negative_binomial_distribution' },
      { label: 'NIST/SEMATECH e-Handbook of Statistical Methods: probability distributions', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda366.htm' },
    ],
  },
  related: ['binomial-probability', 'geometric-distribution', 'poisson-probability', 'permutation-combination'],
  examples: [
    // r3 p.5 n5: C(4,2)=6 *.125*.25 = .1875; P(3)=.125, P(4)=3*.125*.5=.1875, P(5)=.1875 -> .5; atLeast 1-(.125+.1875)=.6875; mean 6; sd sqrt(1.5)/.5 = 2.449490
    { values: { r: 3, p: 0.5, n: 5 }, expect: { exact: 0.1875, atMost: 0.5, atLeast: 0.6875, mean: 6, sd: 2.449489743 }, tolerance: 1e-9 },
    // r2 p.25 n4: P(2)=.0625, P(3)=2*.0625*.75=.09375, P(4)=3*.0625*.5625=.10546875; sum .26171875; atLeast 1-.15625 = .84375; mean 8; sd sqrt(1.5)/.25 = 4.898979
    { values: { r: 2, p: 0.25, n: 4 }, expect: { exact: 0.10546875, atMost: 0.26171875, atLeast: 0.84375, mean: 8, sd: 4.898979486 }, tolerance: 1e-9 },
    // r1 p.3 n1: geometric, first trial success = .3
    { values: { r: 1, p: 0.3, n: 1 }, expect: { exact: 0.3, atMost: 0.3, atLeast: 1 }, tolerance: 1e-9 },
  ],
});
