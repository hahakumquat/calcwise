import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

/** Exact Catalan numbers C(0..n) with BigInt: C(i+1) = C(i) * 2(2i+1) / (i+2). */
function catalanList(n: number): bigint[] {
  const out: bigint[] = [1n];
  for (let i = 0; i < n; i++) out.push((out[i] * BigInt(2 * (2 * i + 1))) / BigInt(i + 2));
  return out;
}

export default defineCalculator({
  slug: 'catalan-number',
  title: 'Catalan Number Calculator',
  category: 'math',
  description: 'Find the nth Catalan number, the count of balanced bracket strings, binary trees and polygon triangulations, with the first terms charted.',
  keywords: ['catalan number calculator', 'nth catalan number', 'catalan numbers list', 'balanced parentheses count', 'binary trees count', 'polygon triangulations'],
  updated: '2026-12-02',
  inputs: [
    { id: 'n', label: 'n', type: 'number', default: 10, min: 0, max: 30, step: 1, info: 'Which Catalan number to find, counting from C(0). Whole number from 0 to 30 (larger values do not fit exactly in a browser number).' },
  ],
  outputs: [
    { id: 'cn', label: 'Catalan number C(n)', format: 'integer', primary: true, info: 'C(n) = (2n)! ÷ (n! × (n+1)!). It counts, for example, the valid ways to arrange n pairs of brackets.' },
    { id: 'ratio', label: 'Growth versus C(n − 1)', format: 'number', precision: 4, suffix: '×', info: 'C(n) ÷ C(n − 1). It approaches 4 as n grows. Blank for n = 0.' },
    { id: 'triangulations', label: 'Polygon sides it triangulates', format: 'integer', info: 'C(n) is the number of ways to cut a convex polygon with n + 2 sides into triangles using non-crossing diagonals.' },
  ],
  compute: (v) => {
    const n = num(v.n);
    if (n === null) return { cn: null };
    if (!Number.isInteger(n) || n < 0 || n > 30) return { cn: null, error: 'Enter a whole number from 0 to 30.' };
    const list = catalanList(n);
    const cn = Number(list[n]);
    const ratio = n === 0 ? null : Number(list[n]) / Number(list[n - 1]);
    const shown = list.slice(0, Math.min(n, 12) + 1);
    return {
      cn,
      ratio,
      triangulations: n + 2,
      tone: 'ok',
      badge: `C(${n}) = ${cn.toLocaleString('en-US')}`,
      note: `${n} pair${n === 1 ? '' : 's'} of brackets can be written in ${cn.toLocaleString('en-US')} valid ways.`,
      chart: {
        type: 'bar',
        title: n > 12 ? 'First Catalan numbers (C(0) to C(12))' : 'Catalan numbers up to C(n)',
        categories: shown.map((_, i) => String(i)),
        series: [{ name: 'C(n)', values: shown.map(Number) }],
        format: { format: 'integer' },
        highlight: n <= 12 ? n : undefined,
      },
      steps: [
        `C(n) = (2n)! ÷ (n! × (n+1)!), built here with C(i+1) = C(i) × 2(2i+1) ÷ (i+2)`,
        `Sequence: ${shown.slice(0, 10).join(', ')}${shown.length > 10 ? ', …' : ''}`,
        `C(${n}) = ${cn.toLocaleString('en-US')}`,
      ],
    };
  },
  content: {
    formula: ['C(n) = (2n)! ÷ (n! × (n + 1)!)', 'C(n) = C(2n, n) ÷ (n + 1)', 'C(0) = 1; C(i + 1) = C(i) × 2(2i + 1) ÷ (i + 2)'],
    body: [
      'Catalan numbers are a sequence that keeps turning up in counting problems: 1, 1, 2, 5, 14, 42, 132, 429 and so on. C(n) counts the valid ways to write n pairs of brackets, the number of different binary trees with n nodes, and the ways to split a convex polygon with n + 2 sides into triangles.',
      'They grow fast, by a factor that approaches 4 each step. This calculator builds them exactly with whole-number arithmetic and stops at n = 30, the largest value a browser can show without rounding.',
    ],
    faq: [
      { q: 'What is the 10th Catalan number?', a: 'C(10) = 16,796. Using the formula, C(20, 10) ÷ 11 = 184,756 ÷ 11 = 16,796. Counting from C(0), it is the eleventh number in the list.' },
      { q: 'What are the first Catalan numbers?', a: '1, 1, 2, 5, 14, 42, 132, 429, 1430, 4862, 16796 for n = 0 to 10.' },
      { q: 'How fast do they grow?', a: 'The ratio C(n) ÷ C(n − 1) approaches 4. For n = 10 it is 16,796 ÷ 4,862 = 3.4545.' },
      { q: 'How many ways can 3 pairs of brackets be balanced?', a: 'C(3) = 5: ((())), (()()), (())(), ()(()) and ()()().' },
      { q: 'Why does the calculator stop at 30?', a: 'C(30) = 3,814,986,502,092,304 is below the largest integer a browser stores exactly (about 9.0 × 10^15). C(31) is not.' },
    ],
    sources: [
      { label: 'OEIS A000108: Catalan numbers', url: 'https://oeis.org/A000108' },
    ],
  },
  related: ['permutation-combination', 'fibonacci', 'factorial-calculator', 'sequence-calculator'],
  examples: [
    { values: { n: 10 }, expect: { cn: 16796, ratio: 3.4545454, triangulations: 12 }, tolerance: 1e-6 },
    // C(5) = C(10,5)/6 = 252/6 = 42
    { values: { n: 5 }, expect: { cn: 42 } },
    { values: { n: 0 }, expect: { cn: 1 } },
    // C(20) = 184756 * ... = 6564120420
    { values: { n: 20 }, expect: { cn: 6564120420 } },
  ],
});
