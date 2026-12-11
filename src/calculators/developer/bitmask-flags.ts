import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const FLAGS = [
  { name: 'read', bit: 1 },
  { name: 'write', bit: 2 },
  { name: 'exec', bit: 4 },
];

const bin = (n: number) => n.toString(2).padStart(8, '0');

export default defineCalculator({
  slug: 'bitmask-flags',
  title: 'Bitmask Flag Decoder and Bitwise Calculator',
  category: 'developer',
  description: 'Decode a flags value into read, write and exec bits and see AND, OR, XOR and clear-bit results against a mask, with binary shown for each.',
  keywords: ['bitmask calculator', 'bitwise flags decoder', 'bitwise and or xor calculator', 'permission bits calculator', 'check if bit is set', 'clear a bit bitwise', 'flags bitmask'],
  updated: '2026-12-11',
  inputs: [
    { id: 'value', label: 'Flags value', type: 'number', default: 5, min: 0, max: 4294967295, step: 1, info: 'The whole number holding your flags, for example a permission value such as 5. Up to 4294967295 (32 bits).' },
    { id: 'mask', label: 'Mask', type: 'number', default: 4, min: 0, max: 4294967295, step: 1, info: 'The bit or bits to test or change, for example 4 for the third bit.' },
  ],
  outputs: [
    { id: 'flags', label: 'Flags set (read=1, write=2, exec=4)', primary: true, format: 'text', info: 'Which of the three standard permission bits are set in the value. Other bits are shown in the binary below.' },
    { id: 'binary', label: 'Value in binary', format: 'code', info: 'The flags value in base 2, padded to at least 8 digits.' },
    { id: 'and', label: 'value AND mask', format: 'integer', info: 'Keeps only the bits set in both numbers. Non-zero means at least one mask bit is set in the value.' },
    { id: 'or', label: 'value OR mask', format: 'integer', info: 'Sets every mask bit in the value.' },
    { id: 'xor', label: 'value XOR mask', format: 'integer', info: 'Flips every mask bit in the value.' },
    { id: 'cleared', label: 'Clear the mask bits', format: 'integer', info: 'value AND NOT mask: turns the mask bits off and keeps the rest.' },
    { id: 'allSet', label: 'All mask bits set?', format: 'text', info: 'Yes when value AND mask equals the mask.' },
  ],
  compute: (v) => {
    const a = num(v.value), m = num(v.mask);
    if (a === null || m === null) return { flags: null };
    if (!Number.isInteger(a) || !Number.isInteger(m) || a < 0 || m < 0 || a > 4294967295 || m > 4294967295) {
      return { flags: null, error: 'Enter whole numbers from 0 to 4294967295.' };
    }
    const and = (a & m) >>> 0;
    const or = (a | m) >>> 0;
    const xor = (a ^ m) >>> 0;
    const cleared = (a & ~m) >>> 0;
    const set = FLAGS.filter((f) => (a & f.bit) !== 0).map((f) => f.name);
    const flags = set.length ? set.join(', ') : 'none';
    const allSet = and === m ? 'Yes' : 'No';
    return {
      flags,
      binary: bin(a),
      and,
      or,
      xor,
      cleared,
      allSet,
      chart: {
        type: 'bar' as const,
        title: 'Results for the value and mask',
        categories: ['Value', 'Mask', 'AND', 'OR', 'XOR', 'Cleared'],
        series: [{ name: 'Result', values: [a, m, and, or, xor, cleared] }],
        format: { format: 'integer' as const },
        highlight: 2,
      },
      tone: 'ok',
      badge: flags,
      steps: [
        `${a} in binary is ${bin(a)}; ${m} is ${bin(m)}.`,
        `AND ${bin(and)} = ${and}; OR ${bin(or)} = ${or}; XOR ${bin(xor)} = ${xor}.`,
        `Clearing the mask bits: ${a} AND NOT ${m} = ${cleared}.`,
      ],
      note: 'Bit values are read=1, write=2, exec=4 (the Unix permission convention). Results are treated as unsigned 32-bit numbers.',
    };
  },
  content: {
    formula: ['Test: value AND mask (non-zero means a mask bit is set)', 'Set: value OR mask', 'Toggle: value XOR mask', 'Clear: value AND NOT mask'],
    body: [
      'A bitmask packs several on/off flags into one whole number. Each flag owns one bit: 1, 2, 4, 8 and so on. Adding the values of the flags that are on gives the number you store.',
      'To check a flag, AND the value with its bit. A non-zero result means it is set. To turn a flag on use OR, to flip it use XOR, and to turn it off use AND with the inverted bit.',
      'The three flags shown use the common permission convention: read is 1, write is 2 and exec is 4. A value of 5 is binary 101, so read and exec are on and write is off.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Value 5 (binary 101) with mask 4 (binary 100): AND gives 4, so the exec bit is set. OR gives 5, XOR gives 1 and clearing the mask gives 1. With mask 2 instead, AND gives 0 because write is off, and OR gives 7.',
        ],
      },
    ],
    faq: [
      { q: 'How do I check whether a bit is set?', a: 'AND the value with the bit. 5 AND 4 = 4, which is non-zero, so the bit worth 4 is set. 5 AND 2 = 0, so the bit worth 2 is not.' },
      { q: 'How do I turn a flag off?', a: 'AND the value with the inverted bit. For value 5 and mask 1, 5 AND NOT 1 = 4.' },
      { q: 'What does permission value 5 mean?', a: 'Binary 101: read (1) and exec (4) are on, write (2) is off.' },
      { q: 'What is the largest number supported?', a: '4294967295, the biggest unsigned 32-bit value.' },
    ],
    sources: [
      { label: 'Bitwise operations, ISO C and ECMAScript specifications; POSIX file permission bits (read 4, write 2, execute 1 per class in chmod notation, shown here as 1, 2, 4 flags).' },
    ],
  },
  related: ['hamming-code-7-4', 'amdahls-law', 'api-rate-limit-budget'],
  examples: [
    // 5 = 101, mask 4 = 100: AND 100 = 4; OR 101 = 5; XOR 001 = 1; clear = 001 = 1
    { values: { value: 5, mask: 4 }, expect: { flags: 'read, exec', binary: '00000101', and: 4, or: 5, xor: 1, cleared: 1, allSet: 'Yes' } },
    // mask 2 = 010: AND 0; OR 111 = 7; XOR 7; clear = 5
    { values: { value: 5, mask: 2 }, expect: { and: 0, or: 7, xor: 7, cleared: 5, allSet: 'No' } },
    // mask 1: clear -> 100 = 4
    { values: { value: 5, mask: 1 }, expect: { cleared: 4 } },
    { values: { value: -1, mask: 1 }, expect: { error: 'Enter whole numbers from 0 to 4294967295.' } },
  ],
});
