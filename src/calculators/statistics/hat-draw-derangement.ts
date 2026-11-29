import { defineCalculator } from '../../lib/types';
import { num, choose } from '../../lib/math';

/** Derangements D(0..n) as floats: D(n) = (n − 1)(D(n−1) + D(n−2)). */
function derangements(n: number): number[] {
  const d = [1, 0];
  for (let i = 2; i <= n; i++) d[i] = (i - 1) * (d[i - 1] + d[i - 2]);
  return d.slice(0, n + 1);
}
const fact = (n: number) => {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
};
const pct = (x: number) => `${(x * 100).toFixed(2)}%`;

export default defineCalculator({
  slug: 'hat-draw-derangement',
  title: 'Secret Santa Odds Calculator',
  category: 'statistics',
  description: 'Find the chance that someone draws their own name in a Secret Santa hat draw, and the chance nobody does. It settles near 36.8% for any group.',
  keywords: ['secret santa odds', 'chance someone draws their own name', 'derangement calculator', 'secret santa probability', 'hat check problem', 'nobody draws themselves'],
  updated: '2026-11-29',
  popular: false,
  inputs: [
    { id: 'n', label: 'People in the draw', type: 'number', default: 5, min: 2, max: 20, step: 1, info: 'Everyone who puts a name in the hat. Between 2 and 20.' },
    { id: 'k', label: 'Exactly this many draw themselves', type: 'number', optional: true, min: 0, step: 1, info: 'Optional. Enter a number to see the chance that exactly that many people pull their own name.' },
  ],
  outputs: [
    { id: 'nobody', label: 'Chance nobody draws themselves', format: 'percent', precision: 2, primary: true, info: 'D(n) ÷ n!, where D(n) counts the arrangements with no fixed point (derangements).' },
    { id: 'someone', label: 'Chance at least one person draws themselves', format: 'percent', precision: 2, info: '1 − D(n) ÷ n!.' },
    { id: 'derangements', label: 'Valid arrangements (derangements)', format: 'integer', info: 'D(n), the number of ways to hand out names with nobody getting their own.' },
    { id: 'total', label: 'All possible arrangements', format: 'integer', info: 'n!, every way the names could be handed out.' },
    { id: 'exactK', label: 'Chance exactly k draw themselves', format: 'percent', precision: 2, info: 'C(n, k) × D(n − k) ÷ n!. Shown only when you enter k.' },
  ],
  compute: (v) => {
    const raw = num(v.n);
    if (raw === null || raw < 2 || raw > 20) return { nobody: null };
    const n = Math.round(raw);
    const kRaw = num(v.k);
    if (kRaw !== null && (kRaw < 0 || kRaw > n)) return { nobody: null };
    const D = derangements(n);
    const total = fact(n);
    const nobody = D[n] / total;
    const someone = 1 - nobody;
    const exactK = kRaw === null ? null : (choose(n, Math.round(kRaw)) * D[n - Math.round(kRaw)]) / total;
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 2; i <= 20; i++) {
      xs.push(i);
      ys.push(+((derangements(i)[i] / fact(i)) * 100).toFixed(3));
    }
    return {
      nobody,
      someone,
      derangements: D[n],
      total,
      exactK,
      tone: 'ok',
      badge: `${pct(someone)} someone gets themselves`,
      note: `With ${n} people, a raw hat draw leaves nobody with their own name ${pct(nobody)} of the time, so ${pct(someone)} of the time at least one person draws themselves. The chance barely changes as the group grows: it approaches 1/e, about 36.79%.`,
      chart: {
        type: 'line',
        title: 'Chance nobody draws themselves, by group size',
        x: xs,
        xLabel: 'People in the draw',
        yFormat: { format: 'number', suffix: '%' },
        series: [{ name: 'Nobody draws themselves', values: ys }],
        markers: [{ x: n, label: `${n} people` }],
      },
      steps: [
        `Derangements D(${n}) = ${D[n].toLocaleString('en-US')}`,
        `All arrangements ${n}! = ${total.toLocaleString('en-US')}`,
        `Chance nobody draws themselves = ${D[n].toLocaleString('en-US')} ÷ ${total.toLocaleString('en-US')} = ${pct(nobody)}`,
      ],
    };
  },
  content: {
    formula: [
      'D(n) = (n − 1) × (D(n − 1) + D(n − 2)), with D(0) = 1 and D(1) = 0',
      'P(nobody draws themselves) = D(n) ÷ n!',
      'P(at least one) = 1 − D(n) ÷ n!',
      'P(exactly k) = C(n, k) × D(n − k) ÷ n!',
    ],
    body: [
      'In a plain hat draw, everyone pulls a name at random, and nothing stops you pulling your own. The number of ways to hand out names so that nobody gets their own is called a derangement count, written D(n). Dividing by all n! arrangements gives the chance of a clean draw.',
      'With 5 people, D(5) = 44 and 5! = 120, so the chance nobody draws themselves is 36.67% and the chance at least one person does is 63.33%. With 4 people it is 9 out of 24, or 37.5%. With 10 people it is 1,334,961 out of 3,628,800, or 36.79%. The values settle quickly near 1/e, about 36.79%, no matter how big the group is.',
      'That is for a raw draw with no redraws. If your group simply redraws whenever someone gets themselves, the final result is always a valid one. To build a pairing that never has that problem, use the Secret Santa generator.',
    ],
    faq: [
      { q: 'What are the odds someone draws their own name?', a: 'For 5 people it is 63.33%. For 4 it is 62.5%, and for 10 people it is 63.21%. It stays near 63.2% for any larger group.' },
      { q: 'What are the odds nobody draws themselves?', a: 'For 5 people, 44 ÷ 120 = 36.67%. For 4 people, 9 ÷ 24 = 37.5%. For 10, 36.79%.' },
      { q: 'Why does the answer not change with group size?', a: 'The chance converges on 1/e, about 36.79%. Each person has a small chance of drawing themselves, and there are more people, and the two effects nearly cancel.' },
      { q: 'What is a derangement?', a: 'An arrangement of items in which none lands in its original place. For Secret Santa, it is a draw where nobody gets their own name.' },
      { q: 'How do I avoid the problem?', a: 'Redraw if anyone gets themselves, or use the Secret Santa generator, which builds a valid pairing for you.' },
    ],
    sources: [{ label: 'Wolfram MathWorld: Derangement', url: 'https://mathworld.wolfram.com/Derangement.html' }],
  },
  related: ['secret-santa', 'birthday-paradox', 'permutation-combination', 'probability', 'factorial-calculator'],
  examples: [
    // D(2)=1, D(3)=2, D(4)=9, D(5)=4×(9+2)=44; 44/120 = 0.366667; exactly 1: C(5,1)×D(4)=45 → 45/120 = 0.375
    { values: { n: 5, k: 1 }, expect: { derangements: 44, total: 120, nobody: 0.366667, someone: 0.633333, exactK: 0.375 }, tolerance: 1e-5 },
    // n=4: 9/24 = 0.375
    { values: { n: 4 }, expect: { derangements: 9, total: 24, nobody: 0.375 }, tolerance: 1e-6 },
    // n=10: 1,334,961 / 3,628,800 = 0.367879
    { values: { n: 10 }, expect: { derangements: 1334961, total: 3628800, nobody: 0.367879 }, tolerance: 1e-5 },
    // n=5, k=2: C(5,2)×D(3) = 10×2 = 20 → 20/120 = 0.166667
    { values: { n: 5, k: 2 }, expect: { exactK: 0.166667 }, tolerance: 1e-5 },
  ],
});
