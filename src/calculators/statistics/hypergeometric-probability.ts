import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const MAX_N = 100000;

export default defineCalculator({
  slug: 'hypergeometric-probability',
  title: 'Hypergeometric Probability Calculator',
  category: 'statistics',
  description: 'Find the chance of exactly k, at most k or at least k successes when drawing without replacement, such as hearts in a 5-card hand, with a chart.',
  keywords: ['hypergeometric distribution calculator', 'hypergeometric probability', 'drawing without replacement', 'card probability calculator', 'hypergeometric pmf', 'hypgeomdist'],
  updated: '2026-11-29',
  inputs: [
    { id: 'N', label: 'Population size (N)', type: 'number', default: 52, min: 1, max: MAX_N, step: 1, info: 'The total number of items you draw from, such as 52 cards in a deck (whole number, up to 100,000).' },
    { id: 'K', label: 'Successes in population (K)', type: 'number', default: 13, min: 0, max: MAX_N, step: 1, info: 'How many of the N items count as a success, such as 13 hearts in a deck. Cannot exceed N.' },
    { id: 'n', label: 'Draws (n)', type: 'number', default: 5, min: 1, max: MAX_N, step: 1, info: 'How many items you draw without putting any back, such as a 5-card hand. Cannot exceed N.' },
    { id: 'k', label: 'Successes wanted (k)', type: 'number', default: 2, min: 0, max: MAX_N, step: 1, info: 'The number of successes among your draws that you are asking about. Cannot exceed n.' },
  ],
  outputs: [
    { id: 'exact', label: 'P(X = k) — exactly k', primary: true, format: 'percent', precision: 2, info: 'C(K,k) × C(N−K, n−k) ÷ C(N,n).' },
    { id: 'atMost', label: 'P(X ≤ k) — at most k', format: 'percent', precision: 2, info: 'The chance of k or fewer successes in your draw.' },
    { id: 'atLeast', label: 'P(X ≥ k) — at least k', format: 'percent', precision: 2, info: 'The chance of k or more successes in your draw.' },
    { id: 'mean', label: 'Mean (n × K ÷ N)', format: 'number', precision: 4, info: 'The expected number of successes in the draw.' },
  ],
  compute: (v) => {
    const N = num(v.N), K = num(v.K), n = num(v.n), k = num(v.k);
    if (N === null || K === null || n === null || k === null) return { exact: null };
    if (!Number.isInteger(N) || N < 1 || N > MAX_N) return { exact: null, error: `Population size must be a whole number from 1 to ${MAX_N.toLocaleString('en-US')}.` };
    if (!Number.isInteger(K) || K < 0 || K > N) return { exact: null, error: 'Successes in the population (K) must be a whole number from 0 to N.' };
    if (!Number.isInteger(n) || n < 1 || n > N) return { exact: null, error: 'Draws (n) must be a whole number from 1 to N.' };
    if (!Number.isInteger(k) || k < 0 || k > n) return { exact: null, error: 'Successes wanted (k) must be a whole number from 0 to n.' };

    // log-factorials by summing logs (stable for large N)
    const lf = new Float64Array(N + 1);
    for (let i = 1; i <= N; i++) lf[i] = lf[i - 1] + Math.log(i);
    const lc = (a: number, b: number) => lf[a] - lf[b] - lf[a - b];
    const lTotal = lc(N, n);
    const kmin = Math.max(0, n - (N - K));
    const kmax = Math.min(n, K);
    const pm = (i: number) => (i < kmin || i > kmax ? 0 : Math.exp(lc(K, i) + lc(N - K, n - i) - lTotal));

    let atMost = 0;
    let atLeast = 0;
    for (let i = kmin; i <= kmax; i++) {
      const p = pm(i);
      if (i <= k) atMost += p;
      if (i >= k) atLeast += p;
    }
    atMost = Math.min(1, atMost);
    atLeast = Math.min(1, atLeast);
    const exact = pm(k);
    const mean = (n * K) / N;

    // Chart window: up to 41 bars inside the possible range, covering k when possible.
    let lo = kmin;
    let hi = kmax;
    if (hi - lo > 40) {
      lo = Math.max(kmin, Math.min(k - 20, kmax - 40));
      hi = lo + 40;
    }
    const cats: string[] = [];
    const vals: number[] = [];
    for (let i = lo; i <= hi; i++) {
      cats.push(String(i));
      vals.push(pm(i));
    }
    const pct = (x: number) => `${fmt(x * 100, 4)}%`;

    return {
      exact,
      atMost,
      atLeast,
      mean,
      tone: exact >= 0.2 ? 'good' : exact >= 0.05 ? 'ok' : 'warn',
      badge: exact >= 0.2 ? 'Likely outcome' : exact >= 0.05 ? 'Plausible outcome' : 'Unlikely outcome',
      note: k < kmin || k > kmax ? 'That number of successes is impossible with these values, so the exact chance is zero.' : undefined,
      chart: {
        type: 'bar',
        title: `Chance of each number of successes (k = ${k} highlighted)`,
        categories: cats,
        series: [{ name: 'Probability', values: vals }],
        highlight: k >= lo && k <= hi ? k - lo : undefined,
        format: { format: 'percent' },
      },
      steps: [
        `N = ${N}, K = ${K}, n = ${n}, k = ${k}`,
        `P(X = ${k}) = C(${K}, ${k}) × C(${N - K}, ${n - k}) ÷ C(${N}, ${n}) = ${pct(exact)}`,
        `P(X ≤ ${k}) = sum of P(X = i) for i up to ${k} = ${pct(atMost)}`,
        `P(X ≥ ${k}) = sum of P(X = i) for i from ${k} = ${pct(atLeast)}`,
        `Mean = n × K ÷ N = ${n} × ${K} ÷ ${N} = ${fmt(mean, 6)}`,
      ],
    };
  },
  content: {
    formula: ['P(X = k) = C(K, k) × C(N − K, n − k) ÷ C(N, n)', 'Mean = n × K ÷ N'],
    body: [
      'The hypergeometric distribution gives the chance of getting k successes in n draws when you do not put items back. It fits card hands, lottery-style picks, quality inspection of a small batch and choosing a committee. Enter the population size N, the number of successes K in it, the number of draws n and the count k you want.',
      'Example: a 52-card deck has 13 hearts. In a 5-card hand, the chance of exactly 2 hearts is C(13,2) × C(39,3) ÷ C(52,5) = 78 × 9,139 ÷ 2,598,960 = 0.2743, or 27.43%. The chance of no hearts is 575,757 ÷ 2,598,960 = 22.15%.',
      'Unlike the binomial distribution, each draw changes what is left, so the chance shifts as you go. When the population is much larger than the number of draws the two give nearly the same answer. Probabilities are computed with logarithms, so large populations do not overflow, and N is capped at 100,000. Everything runs in your browser.',
    ],
    faq: [
      { q: 'What is the chance of exactly 2 hearts in a 5-card hand?', a: 'C(13,2) × C(39,3) ÷ C(52,5) = 78 × 9,139 ÷ 2,598,960 = 0.2743, about 27.43%.' },
      { q: 'What is the chance of no hearts in 5 cards?', a: 'C(39,5) ÷ C(52,5) = 575,757 ÷ 2,598,960 = 0.2215, about 22.15%.' },
      { q: 'What is the difference from the binomial distribution?', a: 'Binomial assumes each trial has the same chance, as with replacement. Hypergeometric draws without replacement, so the chance changes after every draw.' },
      { q: 'What is the expected number of hearts in 5 cards?', a: 'The mean is n × K ÷ N = 5 × 13 ÷ 52 = 1.25 hearts.' },
      { q: 'How do I find at least k?', a: 'Add the exact probabilities from k up to the largest possible number of successes. The calculator does this for you.' },
    ],
    sources: [{ label: 'Wikipedia: Hypergeometric distribution', url: 'https://en.wikipedia.org/wiki/Hypergeometric_distribution' }],
  },
  related: ['binomial-probability', 'permutation-combination', 'probability', 'expected-value'],
  examples: [
    // C(13,2)=78, C(39,3)=9139, C(52,5)=2598960; 712842/2598960 = 0.27427971
    { values: { N: 52, K: 13, n: 5, k: 2 }, expect: { exact: 0.2742797118847539, mean: 1.25 }, tolerance: 1e-9 },
    // k = 0: C(39,5) = 575757 -> 0.22153361
    { values: { N: 52, K: 13, n: 5, k: 0 }, expect: { exact: 0.22153361344537814 }, tolerance: 1e-9 },
    // N=10,K=4,n=3,k=1: 4*15/120 = 0.5; P0 = 20/120; atMost = 80/120... P0+P1 = 20/120+60/120 = 2/3; atLeast = 1 - 20/120 = 5/6; mean 1.2
    { values: { N: 10, K: 4, n: 3, k: 1 }, expect: { exact: 0.5, atMost: 2 / 3, atLeast: 5 / 6, mean: 1.2 }, tolerance: 1e-9 },
  ],
});
