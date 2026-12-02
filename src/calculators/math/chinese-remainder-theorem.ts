import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const big = (x: number) => BigInt(x);
const mod = (a: bigint, m: bigint) => ((a % m) + m) % m;

function egcd(a: bigint, b: bigint): [bigint, bigint, bigint] {
  // returns [g, x, y] with a*x + b*y = g
  let [r0, r1, s0, s1, t0, t1] = [a, b, 1n, 0n, 0n, 1n];
  while (r1 !== 0n) {
    const q = r0 / r1;
    [r0, r1] = [r1, r0 - q * r1];
    [s0, s1] = [s1, s0 - q * s1];
    [t0, t1] = [t1, t0 - q * t1];
  }
  return [r0, s0, t0];
}

/** Merge x ≡ a (mod m) with x ≡ b (mod n). Returns null when the two are inconsistent. */
function combine(a: bigint, m: bigint, b: bigint, n: bigint): { r: bigint; mod: bigint; g: bigint } | null {
  const [g, p] = egcd(m, n);
  if ((b - a) % g !== 0n) return null;
  const n1 = n / g;
  const l = m * n1;
  const t = mod(((b - a) / g) * p, n1);
  return { r: mod(a + m * t, l), mod: l, g };
}

export default defineCalculator({
  slug: 'chinese-remainder-theorem',
  title: 'Chinese Remainder Theorem Calculator',
  category: 'math',
  description: 'Solve up to three simultaneous congruences x ≡ a (mod m) with the Chinese remainder theorem, including non-coprime moduli, with every merge step shown.',
  keywords: ['chinese remainder theorem calculator', 'crt calculator', 'system of congruences solver', 'simultaneous congruences', 'solve x congruent mod', 'sunzi remainder theorem'],
  updated: '2026-12-02',
  inputs: [
    { id: 'a1', label: 'Remainder a₁', type: 'number', default: 2, min: -1000000000, max: 1000000000, step: 1, info: 'The first remainder: x ≡ a₁ (mod m₁). Negative values are reduced mod m₁.' },
    { id: 'm1', label: 'Modulus m₁', type: 'number', default: 3, min: 1, max: 1000000, step: 1, info: 'A whole number from 1 to 1,000,000.' },
    { id: 'a2', label: 'Remainder a₂', type: 'number', default: 3, min: -1000000000, max: 1000000000, step: 1, info: 'The second remainder: x ≡ a₂ (mod m₂).' },
    { id: 'm2', label: 'Modulus m₂', type: 'number', default: 5, min: 1, max: 1000000, step: 1, info: 'A whole number from 1 to 1,000,000. It need not be coprime to m₁.' },
    { id: 'a3', label: 'Remainder a₃ (optional)', type: 'number', default: 2, min: -1000000000, max: 1000000000, step: 1, info: 'The third remainder: x ≡ a₃ (mod m₃). Ignored when m₃ is blank, 0 or 1.' },
    { id: 'm3', label: 'Modulus m₃ (optional)', type: 'number', default: 7, min: 0, max: 1000000, step: 1, info: 'Leave blank, 0 or 1 to solve just two congruences.' },
  ],
  outputs: [
    { id: 'sol', label: 'Solution', format: 'text', primary: true, info: 'Every integer x that satisfies all the congruences, written as x ≡ r (mod M).' },
    { id: 'x', label: 'Smallest non-negative x', format: 'text', info: 'The least x ≥ 0 that satisfies every congruence. All others differ from it by a multiple of M.' },
    { id: 'M', label: 'Combined modulus M', format: 'text', info: 'The least common multiple of the moduli. The solution repeats every M.' },
  ],
  compute: (v) => {
    const a1 = num(v.a1), m1 = num(v.m1), a2 = num(v.a2), m2 = num(v.m2);
    if (a1 === null || m1 === null || a2 === null || m2 === null) return { sol: null };
    const a3 = num(v.a3) ?? 0;
    const m3raw = num(v.m3);
    const m3 = m3raw === null || m3raw === 0 ? 1 : m3raw;
    const okInt = (x: number, lo: number, hi: number) => Number.isInteger(x) && x >= lo && x <= hi;
    if (![a1, a2, a3].every((a) => okInt(a, -1e9, 1e9)) || ![m1, m2, m3].every((m) => okInt(m, 1, 1e6)))
      return { sol: null, error: 'Enter whole numbers: moduli from 1 to 1,000,000 and remainders within ±1,000,000,000.' };
    const useThird = m3 > 1;
    const eqs: [number, number][] = [[a1, m1], [a2, m2]];
    if (useThird) eqs.push([a3, m3]);
    const label = (a: number, m: number) => `x ≡ ${mod(big(a), big(m))} (mod ${m})`;
    const steps: string[] = [`Reduce: ${eqs.map(([a, m]) => label(a, m)).join('; ')}`];
    let r = mod(big(eqs[0][0]), big(eqs[0][1]));
    let M = big(eqs[0][1]);
    for (let i = 1; i < eqs.length; i++) {
      const [a, m] = eqs[i];
      const b = mod(big(a), big(m));
      const c = combine(r, M, b, big(m));
      if (!c)
        return {
          sol: null,
          error: `No solution: x ≡ ${r} (mod ${M}) and x ≡ ${b} (mod ${m}) clash, because gcd(${M}, ${m}) = ${egcd(M, big(m))[0]} does not divide ${b - r < 0n ? r - b : b - r}.`,
          steps,
        };
      steps.push(`Merge x ≡ ${r} (mod ${M}) with x ≡ ${b} (mod ${m}): gcd = ${c.g}, giving x ≡ ${c.r} (mod ${c.mod})`);
      r = c.r;
      M = c.mod;
    }
    const sol = `x ≡ ${r} (mod ${M})`;
    const chk = eqs.map(([a, m]) => `${r} mod ${m} = ${r % big(m)}`).join(', ');
    steps.push(`Check: ${chk}`);
    return {
      sol, x: r.toString(), M: M.toString(),
      tone: 'good',
      badge: 'Solution found',
      note: `Every x of the form ${r} + ${M}k works. The smallest non-negative one is ${r}.`,
      chart: {
        type: 'bar',
        title: `Remainder of x = ${r} for each modulus`,
        categories: eqs.map(([, m]) => `mod ${m}`),
        series: [
          { name: 'Remainder', values: eqs.map(([, m]) => Number(r % big(m))) },
          { name: 'Modulus', values: eqs.map(([, m]) => m) },
        ],
        format: { format: 'integer' },
      },
      steps,
    };
  },
  content: {
    formula: ['x ≡ a₁ (mod m₁), x ≡ a₂ (mod m₂), x ≡ a₃ (mod m₃)', 'Coprime moduli: unique solution mod m₁ × m₂ × m₃', 'General: solvable iff a₁ ≡ a₂ (mod gcd(m₁, m₂)); then the modulus is lcm(m₁, m₂)'],
    body: [
      'The Chinese remainder theorem says that if the moduli are pairwise coprime, a system of congruences x ≡ aᵢ (mod mᵢ) always has a solution, and it is unique modulo the product of the moduli. The classic case comes from the Sunzi Suanjing, an ancient Chinese text.',
      'This calculator merges the congruences two at a time using the extended Euclidean algorithm. To combine x ≡ a (mod m) with x ≡ b (mod n), it finds g = gcd(m, n). The pair is consistent only when g divides b − a. If so, the merged congruence has modulus lcm(m, n), and if not there is no solution at all.',
      'That makes it work for moduli that share factors, not just coprime ones. The third congruence is optional: leave its modulus blank, 0 or 1 to solve only two. Arithmetic uses exact big integers, so the combined modulus can be larger than the usual safe integer range.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Solve x ≡ 2 (mod 3), x ≡ 3 (mod 5), x ≡ 2 (mod 7). Merging the first two gives x ≡ 8 (mod 15), because 8 leaves remainder 2 on division by 3 and 3 on division by 5. Merging that with x ≡ 2 (mod 7) gives x ≡ 23 (mod 105). Check: 23 = 7 × 3 + 2, 23 = 4 × 5 + 3 and 23 = 3 × 7 + 2.',
        ],
      },
    ],
    faq: [
      { q: 'What is the solution of x ≡ 2 (mod 3), 3 (mod 5), 2 (mod 7)?', a: 'x ≡ 23 (mod 105). This is the classic problem from the Sunzi Suanjing.' },
      { q: 'What if the moduli are not coprime?', a: 'A solution exists only if the remainders agree modulo the gcd. For x ≡ 1 (mod 4) and x ≡ 3 (mod 6) the gcd is 2 and both remainders are odd, so x ≡ 9 (mod 12). For x ≡ 2 (mod 4) and x ≡ 3 (mod 6) one is even and one is odd, so there is no solution.' },
      { q: 'How do I solve just two congruences?', a: 'Leave the third modulus blank, 0 or 1. A modulus of 1 holds for every integer, so it adds no condition.' },
      { q: 'What is the combined modulus?', a: 'The least common multiple of the moduli. With coprime moduli this is their product, for example 3 × 5 × 7 = 105.' },
      { q: 'What happens with negative remainders?', a: 'They are reduced first. For example x ≡ −1 (mod 5) is the same as x ≡ 4 (mod 5).' },
    ],
    sources: [
      { label: 'Chinese remainder theorem (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Chinese_remainder_theorem' },
      { label: 'Hardy & Wright, An Introduction to the Theory of Numbers, chapter 5' },
    ],
  },
  related: ['modular-inverse', 'extended-euclidean-algorithm', 'gcf-lcm', 'modulo-calculator'],
  examples: [
    // Sunzi: 23%3=2, 23%5=3, 23%7=2; unique mod 105 (python brute force agrees)
    { values: { a1: 2, m1: 3, a2: 3, m2: 5, a3: 2, m3: 7 }, expect: { sol: 'x ≡ 23 (mod 105)', x: '23', M: '105' } },
    // gcd(4,6)=2 divides 3-1=2; 9%4=1, 9%6=3; lcm 12 (python brute force agrees)
    { values: { a1: 1, m1: 4, a2: 3, m2: 6, a3: 0, m3: 1 }, expect: { sol: 'x ≡ 9 (mod 12)', M: '12' } },
    // gcd(4,6)=2 does not divide 3-2=1: no solution
    { values: { a1: 2, m1: 4, a2: 3, m2: 6, a3: 0, m3: null }, expect: { error: 'No solution: x ≡ 2 (mod 4) and x ≡ 3 (mod 6) clash, because gcd(4, 6) = 2 does not divide 1.' } },
    // 136%5=1, 136%7=3, 136%11=4; modulus 385 (python brute force agrees)
    { values: { a1: 1, m1: 5, a2: 3, m2: 7, a3: 4, m3: 11 }, expect: { x: '136', M: '385' } },
    // negative remainder: -1 mod 5 = 4, 2 mod 3 = 2 -> x ≡ 14 mod 15 (14%5=4, 14%3=2)
    { values: { a1: -1, m1: 5, a2: 2, m2: 3, a3: 0, m3: 0 }, expect: { sol: 'x ≡ 14 (mod 15)' } },
  ],
});
