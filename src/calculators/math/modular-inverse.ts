import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'modular-inverse',
  title: 'Modular Inverse Calculator (Extended Euclid)',
  category: 'math',
  description: 'Find the modular multiplicative inverse of a mod m with the extended Euclidean algorithm, with every step shown and a check that a × x ≡ 1.',
  keywords: ['modular inverse calculator', 'modular multiplicative inverse', 'inverse mod m', 'extended euclidean algorithm calculator', 'a inverse mod n', 'rsa private exponent'],
  updated: '2026-12-02',
  inputs: [
    { id: 'a', label: 'Number a', type: 'number', default: 3, min: -1000000000, max: 1000000000, step: 1, info: 'A whole number. Negative values are reduced mod m first.' },
    { id: 'm', label: 'Modulus m', type: 'number', default: 11, min: 2, max: 1000000000, step: 1, info: 'A whole number of at least 2. The inverse exists only when gcd(a, m) = 1.' },
  ],
  outputs: [
    { id: 'inv', label: 'Inverse x (a × x ≡ 1 mod m)', format: 'integer', primary: true, info: 'The number x from 0 to m − 1 with a × x leaving remainder 1 when divided by m.' },
    { id: 'g', label: 'gcd(a, m)', format: 'integer', info: 'The greatest common divisor. The inverse exists only when this is 1.' },
    { id: 'check', label: 'Check', format: 'text', info: 'The product a × x and its remainder mod m.' },
  ],
  compute: (v) => {
    const a0 = num(v.a), m = num(v.m);
    if (a0 === null || m === null) return { inv: null };
    if (!Number.isInteger(a0) || !Number.isInteger(m) || m < 2 || Math.abs(a0) > 1e9 || m > 1e9) return { inv: null, error: 'Enter whole numbers: m from 2 to 1,000,000,000 and a within ±1,000,000,000.' };
    const a = ((a0 % m) + m) % m;
    // Extended Euclid on (a, m), tracking the coefficient of a.
    let r0 = m, r1 = a, t0 = 0, t1 = 1;
    const steps: string[] = [];
    const rems: number[] = [m, a];
    while (r1 !== 0) {
      const q = Math.floor(r0 / r1);
      steps.push(`${r0} = ${q} × ${r1} + ${r0 - q * r1}`);
      rems.push(r0 - q * r1);
      [r0, r1] = [r1, r0 - q * r1];
      [t0, t1] = [t1, t0 - q * t1];
    }
    const g = r0;
    if (g !== 1) return { inv: null, g, steps, error: `No inverse exists: gcd(${a0}, ${m}) = ${g}, and an inverse needs gcd 1.` };
    const inv = ((t0 % m) + m) % m;
    const prod = BigInt(a) * BigInt(inv);
    const rem = prod % BigInt(m);
    return {
      inv, g,
      check: `${a} × ${inv} = ${prod} = ${(prod - rem) / BigInt(m)} × ${m} + ${rem}`,
      tone: 'good',
      badge: 'Inverse exists',
      chart: {
        type: 'bar',
        title: 'Euclid remainders shrinking to the gcd',
        categories: rems.map((_, i) => (i === 0 ? 'm' : i === 1 ? 'a' : `r${i - 1}`)),
        series: [{ name: 'Remainder', values: rems }],
        format: { format: 'integer' },
      },
      note: 'Only numbers coprime to the modulus have an inverse. For a prime modulus every non-zero a has one.',
      steps: [...steps, `Back-substituting gives x = ${inv} (mod ${m})`],
    };
  },
  content: {
    formula: ['a × x ≡ 1 (mod m)', 'Extended Euclid: find x, y with a·x + m·y = gcd(a, m)', 'Inverse exists only when gcd(a, m) = 1'],
    body: [
      'The modular multiplicative inverse of a modulo m is the number x such that a × x leaves remainder 1 when divided by m. It is the modular version of dividing by a, and it is used in cryptography (for example the private exponent in RSA), in solving linear congruences and in the Chinese remainder theorem.',
      'The inverse exists exactly when a and m share no common factor, that is when gcd(a, m) = 1. The extended Euclidean algorithm finds it: it runs the usual Euclid steps for the gcd and tracks the coefficients so that a·x + m·y = 1, which means a·x ≡ 1 mod m.',
      'The result is given as the unique x between 0 and m − 1. Any x plus a multiple of m is also an inverse.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Inverse of 3 mod 11: 3 × 4 = 12 = 1 × 11 + 1, so x = 4. A bigger one: the inverse of 17 mod 3120 is 2753, because 17 × 2753 = 46801 = 15 × 3120 + 1.'] },
    ],
    faq: [
      { q: 'What is the inverse of 3 mod 11?', a: '4, because 3 × 4 = 12 and 12 leaves remainder 1 when divided by 11. The gcd is 1.' },
      { q: 'What is the inverse of 17 mod 3120?', a: '2753, because 17 × 2753 = 46801 = 15 × 3120 + 1. This is the classic small RSA example.' },
      { q: 'When does a modular inverse not exist?', a: 'When gcd(a, m) is more than 1. For example 4 has no inverse mod 8, since every multiple of 4 is 0 or 4 mod 8.' },
      { q: 'Can a be negative?', a: 'Yes. It is first reduced mod m, so −3 mod 11 becomes 8, whose inverse is 7.' },
      { q: 'Is the inverse unique?', a: 'Modulo m, yes: there is exactly one x from 0 to m − 1. Adding any multiple of m gives other numbers that also work.' },
    ],
    sources: [
      { label: 'Cormen, Leiserson, Rivest, Stein, Introduction to Algorithms, section 31.4 (Solving modular linear equations)' },
      { label: 'Modular multiplicative inverse (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Modular_multiplicative_inverse' },
    ],
  },
  related: ['modulo-calculator', 'gcf-lcm', 'euler-totient'],
  examples: [
    // 3*4=12=1*11+1
    { values: { a: 3, m: 11 }, expect: { inv: 4, g: 1 }, tolerance: 0 },
    // 17*2753=46801=15*3120+1
    { values: { a: 17, m: 3120 }, expect: { inv: 2753, g: 1 }, tolerance: 0 },
    // -3 mod 11 = 8; 8*7=56=5*11+1
    { values: { a: -3, m: 11 }, expect: { inv: 7 }, tolerance: 0 },
  ],
});
