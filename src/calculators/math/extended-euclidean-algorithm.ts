import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'extended-euclidean-algorithm',
  title: 'Extended Euclidean Algorithm Calculator',
  category: 'math',
  description: 'Find gcd(a, b) and the Bézout coefficients x and y with a·x + b·y = gcd, plus the lcm, with every division step and a check shown.',
  keywords: ['extended euclidean algorithm calculator', 'bezout coefficients', 'bezout identity calculator', 'gcd with steps', 'ax + by = gcd', 'euclidean algorithm steps'],
  updated: '2026-12-02',
  inputs: [
    { id: 'a', label: 'Number a', type: 'number', default: 240, min: 0, max: 1000000000, step: 1, info: 'A whole number from 0 to 1,000,000,000.' },
    { id: 'b', label: 'Number b', type: 'number', default: 46, min: 0, max: 1000000000, step: 1, info: 'A whole number from 0 to 1,000,000,000.' },
  ],
  outputs: [
    { id: 'gcd', label: 'gcd(a, b)', format: 'integer', primary: true, info: 'The greatest common divisor: the largest whole number dividing both a and b.' },
    { id: 'x', label: 'Coefficient x', format: 'integer', info: 'The multiplier of a in a·x + b·y = gcd. One of infinitely many valid pairs.' },
    { id: 'y', label: 'Coefficient y', format: 'integer', info: 'The multiplier of b in a·x + b·y = gcd.' },
    { id: 'lcm', label: 'lcm(a, b)', format: 'text', info: 'The least common multiple, a × b ÷ gcd. It is 0 when a or b is 0.' },
    { id: 'check', label: 'Check', format: 'text', info: 'a·x + b·y worked out with the coefficients above.' },
  ],
  compute: (v) => {
    const a = num(v.a), b = num(v.b);
    if (a === null || b === null) return { gcd: null };
    if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 || a > 1e9 || b > 1e9) return { gcd: null, error: 'Enter whole numbers from 0 to 1,000,000,000.' };
    // Invariant: r = a·s + b·t for each remainder r.
    let r0 = a, r1 = b, s0 = 1, s1 = 0, t0 = 0, t1 = 1;
    const steps: string[] = [];
    const rems: number[] = [a, b];
    while (r1 !== 0) {
      const q = Math.floor(r0 / r1);
      const r2 = r0 - q * r1;
      steps.push(`${r0} = ${q} × ${r1} + ${r2}`);
      [r0, r1] = [r1, r2];
      [s0, s1] = [s1, s0 - q * s1];
      [t0, t1] = [t1, t0 - q * t1];
      rems.push(r2);
    }
    const g = r0, x = s0, y = t0;
    const l = g === 0 ? 0n : (BigInt(a) / BigInt(g)) * BigInt(b);
    const total = BigInt(a) * BigInt(x) + BigInt(b) * BigInt(y);
    if (steps.length === 0) steps.push(b === 0 ? `b = 0, so gcd(${a}, 0) = ${a}` : `a = 0, so gcd(0, ${b}) = ${b}`);
    steps.push(`Working back up: ${a} × ${x} + ${b} × ${y} = ${total}`);
    return {
      gcd: g, x, y,
      lcm: l.toString(),
      check: `${a} × ${x} + ${b} × ${y} = ${total}`,
      tone: 'good',
      badge: g === 1 ? 'Coprime' : 'gcd found',
      note: g === 0 ? 'gcd(0, 0) is taken as 0, and every coefficient pair works.' : `Other solutions are x + k·${b / g} and y − k·${a / g} for any whole number k.`,
      chart: {
        type: 'bar',
        title: 'Remainders shrinking to the gcd',
        categories: rems.map((_, i) => (i === 0 ? 'a' : i === 1 ? 'b' : `r${i - 1}`)),
        series: [{ name: 'Remainder', values: rems }],
        format: { format: 'integer' },
      },
      steps,
    };
  },
  content: {
    formula: ['a = q × b + r, then repeat with (b, r) until the remainder is 0', 'The last non-zero remainder is gcd(a, b)', "Bézout's identity: a·x + b·y = gcd(a, b)", 'lcm(a, b) = a × b ÷ gcd(a, b)'],
    body: [
      "The Euclidean algorithm finds the greatest common divisor of two numbers by repeated division: divide, keep the remainder, and repeat with the previous divisor and the remainder until the remainder is 0. The extended version also tracks how each remainder is built from a and b, which gives whole numbers x and y with a·x + b·y = gcd(a, b). This is Bézout's identity.",
      'Enter two whole numbers from 0 to 1,000,000,000. The calculator shows every division step, the gcd, one pair of coefficients x and y, the lcm and a check that a·x + b·y really equals the gcd. The coefficients are not unique: adding b ÷ gcd to x and subtracting a ÷ gcd from y gives another valid pair.',
      'The coefficients are what you need to find a modular inverse, to solve linear Diophantine equations and in the Chinese remainder theorem. For a modular inverse directly, use the modular inverse calculator.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'For 240 and 46: 240 = 5 × 46 + 10, 46 = 4 × 10 + 6, 10 = 1 × 6 + 4, 6 = 1 × 4 + 2, 4 = 2 × 2 + 0. The last non-zero remainder is 2, so gcd = 2. Back-substituting gives 2 = 240 × (−9) + 46 × 47, since −2160 + 2162 = 2. The lcm is 240 × 46 ÷ 2 = 5520.',
        ],
      },
    ],
    faq: [
      { q: 'What is gcd(240, 46)?', a: '2. The coefficients are x = −9 and y = 47, because 240 × (−9) + 46 × 47 = −2160 + 2162 = 2. The lcm is 5520.' },
      { q: 'What happens when one number is 0?', a: 'gcd(a, 0) = a, with x = 1 and y = 0. For gcd(0, b) = b, x = 0 and y = 1. The lcm is 0.' },
      { q: 'What is gcd(0, 0)?', a: 'By convention 0. Every pair x, y works, and the calculator shows x = 0 and y = 0.' },
      { q: 'Are x and y unique?', a: 'No. If (x, y) works, so does (x + k × b ÷ gcd, y − k × a ÷ gcd) for any whole number k. The calculator gives the pair the algorithm produces.' },
      { q: 'What does it mean if the gcd is 1?', a: 'The numbers are coprime. Then x is the inverse of a modulo b (when b is at least 2), after reducing x into the range 0 to b − 1.' },
    ],
    sources: [
      { label: 'Extended Euclidean algorithm (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Extended_Euclidean_algorithm' },
      { label: "Bézout's identity (Wikipedia)", url: 'https://en.wikipedia.org/wiki/B%C3%A9zout%27s_identity' },
    ],
  },
  related: ['gcf-lcm', 'modular-inverse', 'euler-totient', 'modulo-calculator'],
  examples: [
    // 240=5*46+10; 46=4*10+6; 10=6+4; 6=4+2; 4=2*2. gcd 2; 240*-9+46*47=-2160+2162=2; lcm 240*46/2=5520
    { values: { a: 240, b: 46 }, expect: { gcd: 2, x: -9, y: 47, lcm: '5520', check: '240 × -9 + 46 × 47 = 2' }, tolerance: 0 },
    // 0 cases: gcd(0,5)=5 -> 0*0+5*1; gcd(7,0)=7 -> 1*7; gcd(0,0)=0
    { values: { a: 0, b: 5 }, expect: { gcd: 5, x: 0, y: 1, lcm: '0' }, tolerance: 0 },
    { values: { a: 7, b: 0 }, expect: { gcd: 7, x: 1, y: 0, lcm: '0' }, tolerance: 0 },
    { values: { a: 0, b: 0 }, expect: { gcd: 0, lcm: '0' }, tolerance: 0 },
    // 17,5: 17=3*5+2; 5=2*2+1; 2=2*1. gcd 1; 17*-2+5*7=-34+35=1
    { values: { a: 17, b: 5 }, expect: { gcd: 1, x: -2, y: 7, lcm: '85' }, tolerance: 0 },
  ],
});
