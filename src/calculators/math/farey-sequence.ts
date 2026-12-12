import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const MAX_N = 12;

// Next-term recurrence: from consecutive a/b, c/d in F(n), the next is (k*c - a)/(k*d - b) with k = floor((n + b) / d).
function farey(n: number): Array<[number, number]> {
  const out: Array<[number, number]> = [[0, 1]];
  let a = 0, b = 1, c = 1, d = n;
  out.push([c, d]);
  while (c < d) {
    const k = Math.floor((n + b) / d);
    const e = k * c - a;
    const f = k * d - b;
    a = c; b = d; c = e; d = f;
    out.push([c, d]);
  }
  return out;
}

function phi(k: number): number {
  let count = 0;
  const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
  for (let i = 1; i <= k; i++) if (gcd(i, k) === 1) count++;
  return count;
}

export default defineCalculator({
  slug: 'farey-sequence',
  title: 'Farey Sequence Calculator',
  category: 'math',
  description: 'List the Farey sequence of order n: every reduced fraction between 0 and 1 with denominator up to n, in order, with the term count and neighbour check.',
  metaDescription: 'Generate the Farey sequence F(n) for n up to 12: all reduced fractions from 0 to 1, the number of terms (1 + sum of phi) and the bc - ad = 1 neighbour check.',
  updated: '2026-12-12',
  keywords: ['farey sequence', 'farey sequence generator', 'farey sequence calculator', 'farey fractions', 'farey neighbours', 'number of terms farey sequence'],
  inputs: [
    { id: 'n', label: 'Order (n)', type: 'number', default: 7, min: 1, max: MAX_N, step: 1, info: 'The largest denominator allowed, from 1 to 12.' },
  ],
  outputs: [
    { id: 'count', label: 'Number of terms', format: 'integer', primary: true, info: 'How many fractions are in F(n). Equals 1 + φ(1) + φ(2) + … + φ(n).' },
    { id: 'list', label: 'The sequence', format: 'code', info: 'All reduced fractions a/b from 0/1 to 1/1 with b at most n, in ascending order.' },
    { id: 'phiSum', label: 'Sum of φ(1) to φ(n)', format: 'integer', info: 'Euler totient values added up. The term count is this plus 1.' },
    { id: 'neighbours', label: 'Neighbour check', format: 'text', info: 'For every adjacent pair a/b, c/d the value bc − ad is 1.' },
  ],
  compute: (v) => {
    const n = num(v.n);
    if (n === null) return { count: null };
    if (!Number.isInteger(n) || n < 1 || n > MAX_N) return { count: null, error: `Enter a whole number from 1 to ${MAX_N}.` };
    const seq = farey(n);
    let phiSum = 0;
    const counts: number[] = [];
    for (let k = 1; k <= n; k++) {
      phiSum += phi(k);
      counts.push(1 + phiSum);
    }
    let ok = true;
    for (let i = 0; i + 1 < seq.length; i++) {
      const [a, b] = seq[i];
      const [c, d] = seq[i + 1];
      if (b * c - a * d !== 1) ok = false;
    }
    const pairs = seq.length - 1;
    const phis = Array.from({ length: n }, (_, i) => phi(i + 1));
    return {
      count: seq.length,
      list: seq.map(([a, b]) => `${a}/${b}`).join(', '),
      phiSum,
      neighbours: ok ? `All ${pairs} adjacent pairs have bc − ad = 1` : 'Check failed',
      tone: 'ok',
      badge: `F${n}: ${seq.length} terms`,
      steps: [
        `φ values for 1 to ${n}: ${phis.join(', ')}`,
        `Sum of φ = ${phis.join(' + ')} = ${phiSum}`,
        `Terms = 1 + ${phiSum} = ${seq.length}`,
      ],
      chart: {
        type: 'bar',
        title: 'Number of terms in F(k)',
        categories: counts.map((_, i) => `F${i + 1}`),
        series: [{ name: 'Terms', values: counts }],
        format: { format: 'integer' },
      },
    };
  },
  content: {
    formula: ['F(n) = reduced fractions a/b with 0 ≤ a/b ≤ 1 and b ≤ n, in ascending order', 'Number of terms = 1 + φ(1) + φ(2) + … + φ(n)', 'Neighbours a/b < c/d satisfy bc − ad = 1'],
    body: [
      'The Farey sequence of order n, written F(n), lists every fraction between 0 and 1 that is in lowest terms and has a denominator no larger than n, from smallest to largest. For n = 5 it is 0/1, 1/5, 1/4, 1/3, 2/5, 1/2, 3/5, 2/3, 3/4, 4/5, 1/1.',
      'The count grows with Euler\'s totient function. Each denominator k adds φ(k) new fractions, and 0/1 is the extra term, so F(n) has 1 + φ(1) + … + φ(n) terms. For n = 7 that is 1 + (1 + 1 + 2 + 2 + 4 + 2 + 6) = 19.',
      'Fractions next to each other in a Farey sequence always satisfy bc − ad = 1. In F(7), 2/7 and 1/3 are neighbours: with a/b = 2/7 and c/d = 1/3, bc − ad = 7 × 1 − 2 × 3 = 1. The calculator tests this for every adjacent pair. The order is capped at 12.',
    ],
    faq: [
      { q: 'How many terms does the Farey sequence F7 have?', a: 'F7 has 19 terms. That is 1 + φ(1) + … + φ(7) = 1 + (1 + 1 + 2 + 2 + 4 + 2 + 6) = 19, starting 0/1, 1/7, 1/6, 1/5, 1/4, 2/7, 1/3, 2/5, 3/7, 1/2 and ending 1/1.' },
      { q: 'How many terms does F5 have?', a: 'F5 has 11 terms: 1 + (1 + 1 + 2 + 2 + 4) = 11.' },
      { q: 'What is the neighbour property?', a: 'If a/b and c/d are adjacent in a Farey sequence, then bc − ad = 1. For 1/3 and 2/5 in F7, 3 × 2 − 1 × 5 = 1.' },
      { q: 'Why is 2/4 not in the list?', a: 'Only fractions in lowest terms are listed. 2/4 equals 1/2, which already appears.' },
      { q: 'Why stop at order 12?', a: 'F12 already has 47 terms. Larger orders still follow the same rule, but the list gets hard to read.' },
    ],
    sources: [{ label: 'Wikipedia: Farey sequence', url: 'https://en.wikipedia.org/wiki/Farey_sequence' }, { label: 'OEIS A005728: number of fractions in Farey series of order n', url: 'https://oeis.org/A005728' }],
  },
  related: ['euler-totient', 'fraction', 'continued-fraction', 'gcf-lcm'],
  examples: [
    // F7: 1 + (1+1+2+2+4+2+6) = 19 ; sum phi = 18
    { values: { n: 7 }, expect: { count: 19, phiSum: 18, list: '0/1, 1/7, 1/6, 1/5, 1/4, 2/7, 1/3, 2/5, 3/7, 1/2, 4/7, 3/5, 2/3, 5/7, 3/4, 4/5, 5/6, 6/7, 1/1' } },
    // F5: 1 + (1+1+2+2+4) = 11
    { values: { n: 5 }, expect: { count: 11, phiSum: 10, list: '0/1, 1/5, 1/4, 1/3, 2/5, 1/2, 3/5, 2/3, 3/4, 4/5, 1/1' } },
    // F1: 0/1, 1/1
    { values: { n: 1 }, expect: { count: 2, phiSum: 1, list: '0/1, 1/1' } },
  ],
});
