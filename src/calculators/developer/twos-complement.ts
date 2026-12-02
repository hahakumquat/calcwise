import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'twos-complement',
  title: "Two's Complement Converter",
  category: 'developer',
  description: "Convert a signed decimal number to two's complement binary and hex for 4, 8, 16 or 32 bits, see the valid range, and get an overflow warning if it does not fit.",
  keywords: ["two's complement calculator", 'twos complement converter', 'signed binary', 'negative binary', 'signed integer range', 'decimal to two\'s complement'],
  updated: '2026-12-02',
  layout: 'wide',
  inputs: [
    { id: 'dec', label: 'Decimal value', type: 'number', default: -37, step: 1, info: 'A whole number, positive or negative.' },
    { id: 'bits', label: 'Bit width', type: 'select', default: '8', info: 'How many bits the signed integer uses. 8 matches int8 or a byte, 32 matches int32.', options: [{ value: '4', label: '4 bits' }, { value: '8', label: '8 bits' }, { value: '16', label: '16 bits' }, { value: '32', label: '32 bits' }] },
  ],
  outputs: [
    { id: 'binary', label: "Two's complement binary", format: 'code', primary: true, info: 'The bit pattern stored for this value, padded to the chosen width.' },
    { id: 'hex', label: 'Hexadecimal', format: 'code', info: 'The same bit pattern in hex.' },
    { id: 'unsigned', label: 'As unsigned value', format: 'integer', info: 'The value if the same bits were read as an unsigned number.' },
    { id: 'decoded', label: 'Decoded back to decimal', format: 'integer', info: 'The bits read back as signed: a value of 2^(n-1) or more means value minus 2^n.' },
    { id: 'min', label: 'Smallest value', format: 'integer', info: '-2^(n-1) for this width.' },
    { id: 'max', label: 'Largest value', format: 'integer', info: '2^(n-1) - 1 for this width.' },
  ],
  compute: (v) => {
    const x = num(v.dec);
    const n = Number(v.bits) || 8;
    if (x === null) return { binary: null, note: 'Enter a whole number.' };
    if (!Number.isInteger(x)) return { binary: null, error: 'Enter a whole number, not a fraction.' };
    const lo = -(2 ** (n - 1));
    const hi = 2 ** (n - 1) - 1;
    if (x < lo || x > hi) return { binary: null, min: lo, max: hi, error: `Overflow: ${x} does not fit in ${n} bits. The range is ${lo} to ${hi}.` };
    const enc = x < 0 ? x + 2 ** n : x;
    const bin = enc.toString(2).padStart(n, '0');
    const dec = enc >= 2 ** (n - 1) ? enc - 2 ** n : enc;
    return {
      binary: bin,
      hex: '0x' + enc.toString(16).toUpperCase().padStart(Math.ceil(n / 4), '0'),
      unsigned: enc,
      decoded: dec,
      min: lo,
      max: hi,
      tone: 'ok',
      badge: x < 0 ? 'Negative: sign bit 1' : 'Non-negative: sign bit 0',
      note: x < 0 ? `${x} + 2^${n} = ${enc}, written in ${n} bits.` : `Non-negative values are written as plain binary.`,
    };
  },
  content: {
    formula: ['n-bit range: −2^(n−1) to 2^(n−1) − 1', 'x < 0: stored = x + 2^n', 'stored ≥ 2^(n−1): value = stored − 2^n'],
    body: [
      "Two's complement is how nearly every computer stores signed integers. The top bit is the sign bit: 0 for zero and positive values, 1 for negative ones. With n bits you can store -2^(n-1) up to 2^(n-1) - 1, so 8 bits cover -128 to 127.",
      'To encode a negative number add 2^n, which is the same as inverting every bit of the positive value and adding 1. To decode, read the bits as an unsigned number and, if it is 2^(n-1) or more, subtract 2^n.',
      'If the number does not fit the chosen width the calculator reports an overflow instead of wrapping. Everything runs in your browser.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          '-37 in 8 bits: 256 − 37 = 219 = 11011011 in binary = 0xDB. Check by inverting 37 (00100101) to 11011010 and adding 1 to get 11011011. Decoding: 219 is at least 128, so 219 − 256 = −37.',
        ],
      },
    ],
    faq: [
      { q: "What is -37 in 8-bit two's complement?", a: '11011011, which is 0xDB. 256 − 37 = 219.' },
      { q: 'What is the range of an 8-bit signed integer?', a: '-128 to 127.' },
      { q: 'What happens if the number is too big?', a: 'The calculator shows an overflow message with the valid range rather than wrapping around.' },
      { q: "Why is there one more negative number than positive?", a: 'Zero uses a non-negative bit pattern, which leaves one extra pattern on the negative side. 8 bits reach -128 but only 127.' },
      { q: "How do I get a two's complement by hand?", a: 'Write the positive value in binary, invert every bit, then add 1.' },
    ],
    sources: [
      { label: "Two's complement (Wikipedia)", url: 'https://en.wikipedia.org/wiki/Two%27s_complement' },
    ],
  },
  related: ['number-base-converter', 'base64', 'hash-generator'],
  examples: [
    // 256 - 37 = 219 = 11011011 = 0xDB; decode 219 - 256 = -37
    { values: { dec: -37, bits: '8' }, expect: { binary: '11011011', hex: '0xDB', unsigned: 219, decoded: -37, min: -128, max: 127 } },
    // -1 in 16 bits = 2^16 - 1 = 0xFFFF
    { values: { dec: -1, bits: '16' }, expect: { binary: '1111111111111111', hex: '0xFFFF', decoded: -1 } },
    { values: { dec: 100, bits: '8' }, expect: { binary: '01100100', hex: '0x64' } },
    // -128 = 256 - 128 = 128 = 10000000
    { values: { dec: -128, bits: '8' }, expect: { binary: '10000000', hex: '0x80' } },
    { values: { dec: 128, bits: '8' }, expect: { error: 'Overflow: 128 does not fit in 8 bits. The range is -128 to 127.' } },
  ],
});
