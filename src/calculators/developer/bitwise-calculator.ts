import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const MAX = 2 ** 31 - 1;
const bin = (x: number) => (x >>> 0).toString(2).padStart(32, '0').replace(/(.{8})(?=.)/g, '$1 ');
const u32 = (x: number) => x >>> 0;

export default defineCalculator({
  slug: 'bitwise-calculator',
  title: 'Bitwise Calculator (AND, OR, XOR, NOT, Shift)',
  category: 'developer',
  description: 'Work out AND, OR, XOR, NOT and left or right shifts for two whole numbers, with 32-bit binary shown for every result. Runs in your browser.',
  keywords: ['bitwise calculator', 'bitwise operations', 'and or xor calculator', 'bit shift calculator', 'binary and calculator', 'bitwise not 32-bit', 'left shift right shift'],
  updated: '2026-12-02',
  layout: 'wide',
  inputs: [
    { id: 'a', label: 'Number A', type: 'number', default: 12, min: 0, max: MAX, step: 1, info: 'A whole number from 0 to 2,147,483,647 (2^31 − 1).' },
    { id: 'b', label: 'Number B', type: 'number', default: 10, min: 0, max: MAX, step: 1, info: 'A second whole number from 0 to 2,147,483,647, used for AND, OR and XOR.' },
    { id: 'n', label: 'Shift amount', type: 'number', default: 2, min: 0, max: 31, step: 1, info: 'How many bit positions to shift A left or right, from 0 to 31.' },
  ],
  outputs: [
    { id: 'and', label: 'A AND B', format: 'integer', primary: true, info: 'Each bit is 1 only when it is 1 in both A and B.' },
    { id: 'or', label: 'A OR B', format: 'integer', info: 'Each bit is 1 when it is 1 in A, in B, or in both.' },
    { id: 'xor', label: 'A XOR B', format: 'integer', info: 'Each bit is 1 when A and B differ in that position.' },
    { id: 'not', label: 'NOT A (32-bit unsigned)', format: 'integer', info: 'Every one of the 32 bits of A flipped, read as an unsigned number: 2^32 − 1 − A.' },
    { id: 'notSigned', label: 'NOT A (32-bit signed)', format: 'integer', info: 'The same flipped bits read as a signed two\'s complement number: −A − 1.' },
    { id: 'shl', label: 'A << shift (32-bit)', format: 'integer', info: 'A shifted left, keeping only the low 32 bits and reading them as unsigned. Equals A × 2^shift when it fits.' },
    { id: 'shr', label: 'A >> shift', format: 'integer', info: 'A shifted right, dropping the low bits. Equals A divided by 2^shift, rounded down.' },
    { id: 'binary', label: 'Everything in 32-bit binary', format: 'code', info: 'Each operand and result written as 32 bits, grouped in bytes.' },
  ],
  compute: (v) => {
    const a = num(v.a);
    const b = num(v.b);
    const n = num(v.n);
    if (a === null || b === null || n === null) return { and: null };
    if (!Number.isInteger(a) || !Number.isInteger(b) || !Number.isInteger(n)) return { and: null, error: 'Use whole numbers only.' };
    if (a < 0 || b < 0 || a > MAX || b > MAX) return { and: null, error: 'A and B must be between 0 and 2,147,483,647.' };
    if (n < 0 || n > 31) return { and: null, error: 'The shift amount must be between 0 and 31.' };
    const and = u32(a & b);
    const or = u32(a | b);
    const xor = u32(a ^ b);
    const not = u32(~a);
    const notSigned = ~a;
    const shl = u32(a << n);
    const shr = a >> n;
    const pad = (s: string) => s.padEnd(16);
    const binary = [
      `${pad('A')}${bin(a)}`,
      `${pad('B')}${bin(b)}`,
      `${pad('A AND B')}${bin(and)}`,
      `${pad('A OR B')}${bin(or)}`,
      `${pad('A XOR B')}${bin(xor)}`,
      `${pad('NOT A')}${bin(not)}`,
      `${pad(`A << ${n}`)}${bin(shl)}`,
      `${pad(`A >> ${n}`)}${bin(shr)}`,
    ].join('\n');
    return {
      and, or, xor, not, notSigned, shl, shr, binary,
      tone: 'ok',
      badge: 'Bitwise results',
      note: shl !== a * 2 ** n ? `A << ${n} overflowed 32 bits, so only the low 32 bits are kept (A × 2^${n} would be ${a * 2 ** n}).` : `Binary shown is 32 bits wide, like a 32-bit integer in C, Java or JavaScript.`,
      chart: {
        type: 'bar',
        title: 'Values of each result',
        categories: ['A', 'B', 'AND', 'OR', 'XOR', `A<<${n}`, `A>>${n}`],
        series: [{ name: 'Value', values: [a, b, and, or, xor, shl, shr] }],
        format: { format: 'integer' },
      },
      steps: [
        `A = ${bin(a)} (${a}), B = ${bin(b)} (${b})`,
        `AND ${and}, OR ${or}, XOR ${xor}`,
        `NOT A = 2^32 − 1 − ${a} = ${not} (signed ${notSigned})`,
        `A << ${n} = ${shl}, A >> ${n} = ${shr}`,
      ],
    };
  },
  content: {
    formula: ['AND: bit is 1 if both bits are 1', 'OR: bit is 1 if either bit is 1', 'XOR: bit is 1 if the bits differ', 'NOT A (32-bit unsigned) = 2^32 − 1 − A; signed = −A − 1', 'A << n = A × 2^n (mod 2^32); A >> n = floor(A ÷ 2^n)'],
    body: [
      'Bitwise operators work on the individual binary digits of a number. AND keeps only the bits set in both inputs, OR keeps bits set in either, and XOR keeps bits that differ. NOT flips every bit, and shifts slide the whole bit pattern left or right.',
      'This calculator treats numbers as 32-bit integers, the same width as an int in C or Java and the width JavaScript uses for its bitwise operators. NOT is shown both as an unsigned value (0 to 4,294,967,295) and as a signed two\'s complement value, where NOT A is always −A − 1.',
      'A left shift by n multiplies by 2^n as long as the result fits in 32 bits; bits shifted past the top are discarded. A right shift divides by 2^n and rounds down. Inputs are limited to 0 to 2^31 − 1 so every value is non-negative in signed 32-bit form. Everything runs in your browser.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'With A = 12 (1100) and B = 10 (1010): AND gives 1000 = 8, OR gives 1110 = 14 and XOR gives 0110 = 6. Shifting 12 left by 2 gives 110000 = 48, and shifting right by 2 gives 11 = 3. NOT 12 is 4,294,967,283 as unsigned, or −13 as signed.',
        ],
      },
    ],
    faq: [
      { q: 'What is 12 AND 10?', a: '8. In binary 1100 AND 1010 = 1000.' },
      { q: 'What is 12 OR 10 and 12 XOR 10?', a: '12 OR 10 = 14 (1110) and 12 XOR 10 = 6 (0110).' },
      { q: 'What is 12 shifted left and right by 2?', a: '12 << 2 = 48, which is 12 × 4. 12 >> 2 = 3, which is 12 ÷ 4.' },
      { q: 'What is NOT 12 in 32 bits?', a: '4,294,967,283 as an unsigned 32-bit number, which is 2^32 − 1 − 12. Read as a signed number it is −13.' },
      { q: 'Why is NOT of a positive number negative?', a: 'Flipping all bits sets the top (sign) bit. In two\'s complement that makes the value negative: NOT A = −A − 1.' },
    ],
    sources: [
      { label: 'Bitwise operation (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Bitwise_operation' },
      { label: 'ECMAScript Language Specification, bitwise operators on 32-bit integers' },
    ],
  },
  related: ['twos-complement', 'number-base-converter', 'chmod-calculator'],
  examples: [
    // 1100 & 1010 = 1000 = 8; | = 1110 = 14; ^ = 0110 = 6; 12<<2 = 48; 12>>2 = 3
    // NOT 12 = 2^32 - 1 - 12 = 4294967283; signed = -13
    { values: { a: 12, b: 10, n: 2 }, expect: { and: 8, or: 14, xor: 6, not: 4294967283, notSigned: -13, shl: 48, shr: 3 } },
    // 255 & 15 = 15; 255 | 256 = 511; 255 ^ 15 = 240; 255<<24 = 4278190080 (low 32 bits); 255>>4 = 15
    { values: { a: 255, b: 15, n: 24 }, expect: { and: 15, or: 255, xor: 240, shl: 4278190080 } },
  ],
});
