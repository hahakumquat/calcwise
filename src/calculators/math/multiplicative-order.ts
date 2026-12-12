import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { primeFactors } from '../../lib/helpers/math-extra';

function gcd(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return a;
}

export default defineCalculator({
  slug: 'multiplicative-order',
  title: 'Multiplicative Order and Primitive Root',
  category: 'math',
  description: 'Find the multiplicative order of a mod n, check whether a is a primitive root, and list the powers a, a², a³ … mod n until they return to 1.',
  keywords: ['multiplicative order calculator', 'order of a mod n', 'primitive root calculator', 'is a a primitive root mod n', 'order of 2 mod 7'],
  updated: '2026-12-12',
  inputs: [
    { id: 'a', label: 'Number a', type: 'number', default: 3, min: 1, max: 1000000000, step: 1, info: 'A positive whole number. It is reduced mod n first, and it must share no factor with n.' },
    { id: 'n', label: 'Modulus n', type: 'number', default: 7, min: 2, max: 1000000, step: 1, info: 'A whole number from 2 to 1,000,000.' },
  ],
  outputs: [
    { id: 'order', label: 'Order of a mod n', format: 'integer', primary: true, info: 'The smallest k of 1 or more with a^k leaving remainder 1 when divided by n.' },
    { id: 'phi', label: 'φ(n)', format: 'integer', info: 'Euler\'s totient of n. The order always divides it.' },
    { id: 'primitive', label: 'Primitive root?', format: 'text', info: 'Yes when the order equals φ(n), so the powers of a reach every number coprime to n.' },
    { id: 'powers', label: 'Powers a¹, a², … mod n', format: 'code', info: 'The remainders of a^k mod n for k from 1 up to the order (first 200 shown).' },
  ],
  compute: (v) => {
    const a0 = num(v.a), n = num(v.n);
    if (a0 === null || n === null) return { order: null };
    if (!Number.isInteger(a0) || !Number.isInteger(n) || a0 < 1 || a0 > 1e9 || n < 2 || n > 1e6) return { order: null, error: 'Enter whole numbers: a from 1 to 1,000,000,000 and n from 2 to 1,000,000.' };
    const a = a0 % n;
    const g = gcd(a, n);
    if (g !== 1) return { order: null, error: `No order exists: gcd(${a0}, ${n}) = ${g}. The number and the modulus must share no common factor.` };
    let phi = n;
    for (const [p] of primeFactors(n)) phi = (phi / p) * (p - 1);
    const powers: number[] = [];
    let x = a % n, k = 1;
    for (;;) {
      if (powers.length < 200) powers.push(x);
      if (x === 1 % n) break;
      x = (x * a) % n;
      k++;
    }
    const prim = k === phi;
    const shown = powers.slice(0, 40);
    return {
      order: k, phi,
      primitive: prim ? 'Yes' : 'No',
      powers: powers.join(', ') + (k > 200 ? ', …' : ''),
      tone: prim ? 'good' : 'ok',
      badge: prim ? 'Primitive root' : `Order ${k}`,
      note: prim ? `The order ${k} equals φ(${n}), so ${a0} is a primitive root mod ${n}.` : `The order ${k} is less than φ(${n}) = ${phi}, so ${a0} is not a primitive root mod ${n}.`,
      chart: {
        type: 'bar',
        title: `Powers of ${a0} mod ${n}${k > 40 ? ' (first 40)' : ''}`,
        categories: shown.map((_, i) => `${i + 1}`),
        series: [{ name: 'a^k mod n', values: shown }],
        format: { format: 'integer' },
      },
      steps: [
        `gcd(${a0}, ${n}) = 1, so the order exists.`,
        `Powers: ${powers.slice(0, 12).join(', ')}${k > 12 ? ', …' : ''}`,
        `First return to 1 at k = ${k}; φ(${n}) = ${phi}.`,
      ],
    };
  },
  content: {
    formula: ['ord(a mod n) = smallest k ≥ 1 with a^k ≡ 1 (mod n)', 'The order divides φ(n)', 'a is a primitive root mod n when ord = φ(n)'],
    body: [
      'The multiplicative order of a modulo n is the smallest positive k for which a^k leaves remainder 1 when divided by n. It exists only when a and n are coprime. By Euler\'s theorem a^φ(n) ≡ 1, so the order always divides φ(n).',
      'When the order equals φ(n), a is called a primitive root mod n: its powers run through every number coprime to n. Primitive roots exist only for n equal to 1, 2, 4, an odd prime power, or twice an odd prime power.',
      'This tool multiplies step by step until the remainder returns to 1, which is fast for n up to 1,000,000, and lists the powers it found.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Powers of 2 mod 7 are 2, 4, 1, so the order is 3, less than φ(7) = 6. Powers of 3 mod 7 are 3, 2, 6, 4, 5, 1, so the order is 6 = φ(7) and 3 is a primitive root.'] },
    ],
    faq: [
      { q: 'What is the order of 3 mod 7?', a: '6. The powers are 3, 2, 6, 4, 5, 1. That equals φ(7) = 6, so 3 is a primitive root mod 7.' },
      { q: 'What is the order of 2 mod 7?', a: '3, because the powers are 2, 4, 1. It is not a primitive root, since φ(7) = 6.' },
      { q: 'Is 2 a primitive root mod 11?', a: 'Yes. The order of 2 mod 11 is 10, which equals φ(11) = 10.' },
      { q: 'Is 10 a primitive root mod 13?', a: 'No. The order of 10 mod 13 is 6, and φ(13) = 12.' },
      { q: 'What if a and n share a factor?', a: 'Then a^k never returns to 1 and no order exists, so the calculator shows a message instead.' },
    ],
    sources: [{ label: 'Multiplicative order (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Multiplicative_order' }],
  },
  related: ['euler-totient', 'modular-inverse', 'modulo-calculator', 'prime-number-checker'],
  examples: [
    // 3^1..6 mod 7 = 3, 2, 6, 4, 5, 1 -> order 6 = phi(7)
    { values: { a: 3, n: 7 }, expect: { order: 6, phi: 6, primitive: 'Yes', powers: '3, 2, 6, 4, 5, 1' }, tolerance: 0 },
    // 2, 4, 1 -> order 3, phi 6
    { values: { a: 2, n: 7 }, expect: { order: 3, phi: 6, primitive: 'No', powers: '2, 4, 1' }, tolerance: 0 },
    // 2^k mod 11: 2,4,8,5,10,9,7,3,6,1 -> order 10 = phi(11)
    { values: { a: 2, n: 11 }, expect: { order: 10, phi: 10, primitive: 'Yes' }, tolerance: 0 },
    // 10^k mod 13: 10,9,12,3,4,1 -> order 6, phi 12
    { values: { a: 10, n: 13 }, expect: { order: 6, phi: 12, primitive: 'No' }, tolerance: 0 },
  ],
});
