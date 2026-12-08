import { defineCalculator } from '../../lib/types';
import { str } from '../../lib/helpers/text';

interface Dec { neg: boolean; digits: bigint; exp10: number }

/** Parse a plain decimal such as -118.625, .5 or 1.5e-3 into digits * 10^exp10 exactly. */
function parseDecimal(raw: string): Dec | null {
  const m = /^([+-]?)(\d*)\.?(\d*)(?:e([+-]?\d+))?$/i.exec(raw.trim());
  if (!m || (m[2] + m[3]).length === 0) return null;
  const exp10 = (m[4] ? Number(m[4]) : 0) - m[3].length;
  return { neg: m[1] === '-', digits: BigInt(m[2] + m[3]), exp10 };
}

/** Exact decimal text of num / 10^scale (num may be negative), trailing zeros trimmed. */
function fmtScaled(num: bigint, scale: number): string {
  const neg = num < 0n;
  let s = (neg ? -num : num).toString();
  if (scale > 0) {
    s = s.padStart(scale + 1, '0');
    const int = s.slice(0, s.length - scale);
    const frac = s.slice(s.length - scale).replace(/0+$/, '');
    s = frac ? `${int}.${frac}` : int;
  }
  return (neg && num !== 0n ? '-' : '') + s;
}

export default defineCalculator({
  slug: 'ieee754-float-converter',
  title: 'IEEE 754 Float Converter',
  category: 'developer',
  description: 'Convert a decimal to IEEE 754 single (32-bit) or double (64-bit) precision: hex, sign, exponent, fraction bits, the exact stored value and the rounding error.',
  keywords: ['ieee 754 converter', 'float to binary', 'decimal to ieee 754', 'float32 to hex', 'double precision converter', 'floating point representation', 'why 0.1 is not exact', 'binary32 binary64'],
  updated: '2026-12-08',
  layout: 'wide',
  inputs: [
    { id: 'dec', label: 'Decimal number', type: 'text', default: '-118.625', placeholder: 'e.g. 0.1 or -1.5e-3', info: 'A decimal such as 0.1, -118.625 or 6.02e23. The calculator reads your exact digits, so it can show how far the stored float is from what you typed.' },
    { id: 'width', label: 'Precision', type: 'select', segmented: true, default: '32', info: 'Single precision (binary32, float) uses 32 bits. Double precision (binary64, double, the JavaScript number) uses 64 bits.', options: [{ value: '32', label: '32-bit (float)' }, { value: '64', label: '64-bit (double)' }] },
  ],
  outputs: [
    { id: 'hex', label: 'Hexadecimal', format: 'code', primary: true, info: 'The raw bit pattern of the stored float, written in hex.' },
    { id: 'sign', label: 'Sign bit', format: 'integer', info: '0 for positive (and +0), 1 for negative (and -0).' },
    { id: 'expBits', label: 'Exponent bits', format: 'code', info: 'The exponent field as stored: 8 bits for 32-bit, 11 bits for 64-bit.' },
    { id: 'biased', label: 'Biased exponent', format: 'integer', info: 'The exponent field read as an unsigned number.' },
    { id: 'unbiased', label: 'Unbiased exponent', format: 'integer', info: 'Biased exponent minus the bias (127 or 1023). The value is 1.fraction times 2 to this power. Subnormals use 1 minus the bias.' },
    { id: 'fracBits', label: 'Fraction bits', format: 'code', info: 'The stored fraction (mantissa) bits: 23 for 32-bit, 52 for 64-bit. A leading 1 is implied for normal numbers.' },
    { id: 'stored', label: 'Exact stored value', format: 'code', info: 'The exact decimal value of the float, not a shortened print-out. Every float is a fraction with a power of two underneath.' },
    { id: 'roundErr', label: 'Rounding error (stored - entered)', format: 'code', info: 'The exact difference between the stored float and the decimal you typed. 0 means the number is stored exactly.' },
  ],
  compute: (v) => {
    const raw = str(v.dec).trim();
    const is64 = str(v.width) === '64';
    if (!raw) return { hex: null, note: 'Enter a decimal number.' };
    const d = parseDecimal(raw);
    if (!d) return { hex: null, error: 'Enter a plain decimal such as 0.1, -118.625 or 1.5e-3.' };
    if (Math.abs(d.exp10) > 5000 || d.digits.toString().length > 800) return { hex: null, error: 'That number is too long or has too large an exponent to convert here.' };

    const bits = is64 ? 64 : 32;
    const expLen = is64 ? 11 : 8;
    const fracLen = is64 ? 52 : 23;
    const bias = is64 ? 1023 : 127;
    const dv = new DataView(new ArrayBuffer(8));
    const x = Number(raw);
    let word: bigint;
    if (is64) {
      dv.setFloat64(0, x);
      word = dv.getBigUint64(0);
    } else {
      dv.setFloat32(0, x);
      word = BigInt(dv.getUint32(0));
    }
    const sign = Number(word >> BigInt(bits - 1));
    const expField = Number((word >> BigInt(fracLen)) & ((1n << BigInt(expLen)) - 1n));
    const frac = word & ((1n << BigInt(fracLen)) - 1n);
    const bin = (n: bigint, len: number) => n.toString(2).padStart(len, '0');
    const out = {
      hex: '0x' + word.toString(16).toUpperCase().padStart(bits / 4, '0'),
      sign,
      expBits: bin(BigInt(expField), expLen),
      biased: expField,
      unbiased: expField === 0 ? 1 - bias : expField - bias,
      fracBits: bin(frac, fracLen),
    };
    const name = is64 ? 'binary64' : 'binary32';

    if (expField === (1 << expLen) - 1) {
      // all-ones exponent: infinity (fraction 0). NaN cannot arise from a plain decimal.
      return { ...out, stored: sign ? '-Infinity' : 'Infinity', roundErr: 'n/a (overflow)', tone: 'warn', badge: 'Overflow: Infinity', note: `${raw} is larger than the biggest finite ${name} value, so it rounds to ${sign ? '-' : '+'}Infinity.` };
    }

    // exact stored value = m * 2^e
    const subnormal = expField === 0;
    const m = subnormal ? frac : (1n << BigInt(fracLen)) | frac;
    const e = (subnormal ? 1 : expField) - bias - fracLen;
    const q = Math.max(0, -e);
    const storedDigits = e >= 0 ? m << BigInt(e) : m * 5n ** BigInt(q); // value = storedDigits / 10^q
    const storedSigned = sign ? -storedDigits : storedDigits;
    const stored = (sign && storedDigits === 0n ? '-' : '') + fmtScaled(storedSigned, q);

    // exact error = stored - entered over a common power of ten
    const s = Math.max(q, -d.exp10, 0);
    const storedS = storedSigned * 10n ** BigInt(s - q);
    const enteredS = (d.neg ? -d.digits : d.digits) * 10n ** BigInt(s + d.exp10);
    const diff = storedS - enteredS;
    const error = fmtScaled(diff, s);

    const isZero = word << 1n === 0n || (word & ~(1n << BigInt(bits - 1))) === 0n;
    let badge = diff === 0n ? 'Stored exactly' : 'Rounded to fit';
    let tone: 'good' | 'ok' | 'warn' = diff === 0n ? 'good' : 'ok';
    let note = diff === 0n
      ? `${raw} has an exact ${name} representation.`
      : `${raw} has no exact ${name} representation, so the nearest float is stored.`;
    if (subnormal && !isZero) { badge = 'Subnormal'; tone = 'warn'; note += ' The exponent field is 0, so there is no implied leading 1 and precision is reduced.'; }
    if (isZero) { badge = sign ? 'Negative zero' : 'Zero'; note = sign ? '-0 has its own bit pattern and compares equal to 0.' : 'Zero is all bits clear.'; if (diff !== 0n) { badge = 'Underflow to zero'; tone = 'warn'; note = `${raw} is too small for ${name}, so it rounds to ${sign ? '-0' : '0'}.`; } }
    return { ...out, stored, roundErr: error, tone, badge, note };
  },
  content: {
    formula: ['value = (-1)^sign × 1.fraction × 2^(exponent − bias)', 'binary32: 1 + 8 + 23 bits, bias 127', 'binary64: 1 + 11 + 52 bits, bias 1023'],
    body: [
      'IEEE 754 is the standard that almost every CPU, programming language and database uses for floating-point numbers. A float is stored as three fields: a sign bit, an exponent, and a fraction. Single precision (binary32, float) packs them into 32 bits; double precision (binary64, double, and the JavaScript number) uses 64.',
      'For a normal number the value is 1.fraction in binary, times 2 raised to the exponent minus the bias. The bias (127 or 1023) lets the exponent field store negative powers as plain unsigned numbers. An exponent field of 0 marks zero and subnormal numbers, and all ones marks infinity and NaN.',
      'Because the fraction is binary, only values that are a whole number of binary fractions, such as 0.5 or 118.625, are stored exactly. Others, such as 0.1, are rounded to the nearest representable float. This calculator shows the exact stored value and the exact error using whole-number arithmetic, not a rounded print-out. Everything runs in your browser.',
    ],
    sections: [
      {
        heading: 'Worked example: -118.625 as a 32-bit float',
        paragraphs: [
          '118.625 is 1110110.101 in binary, which is 1.110110101 × 2^6. The number is negative, so the sign bit is 1. The exponent is 6 + 127 = 133 = 10000101. The fraction is 11011010100000000000000 (the digits after the leading 1, padded to 23 bits). Together: 1 10000101 11011010100000000000000 = 0xC2ED4000. The value is exact, so the rounding error is 0.',
        ],
      },
      {
        heading: 'Why 0.1 is never exact',
        paragraphs: [
          '0.1 is a repeating fraction in binary (0.000110011001100...), so it has to be cut off. As a 32-bit float it becomes 0x3DCCCCCD, exactly 0.100000001490116119384765625. As a 64-bit float it becomes 0x3FB999999999999A, exactly 0.1000000000000000055511151231257827021181583404541015625. The 64-bit error is about 5.55 × 10^-18, small enough that printing usually hides it.',
        ],
      },
    ],
    faq: [
      { q: 'What is -118.625 as a 32-bit float?', a: '0xC2ED4000: sign 1, biased exponent 133 (unbiased 6), fraction 11011010100000000000000. It is stored exactly.' },
      { q: 'Why does 0.1 + 0.2 not equal 0.3?', a: 'None of the three is stored exactly. In 64-bit, 0.1 is stored as 0.1000000000000000055511151231257827... and 0.2 as double that. Their sum rounds to the float 0.3000000000000000444..., while 0.3 itself is stored as 0.2999999999999999888... They are neighbouring floats, not the same one. Enter each value above to see the stored digits.' },
      { q: 'What is 0.1 as a float?', a: 'In 32 bits it is 0x3DCCCCCD, exactly 0.100000001490116119384765625. In 64 bits it is 0x3FB999999999999A, exactly 0.1000000000000000055511151231257827021181583404541015625.' },
      { q: 'What do the bias values 127 and 1023 mean?', a: 'They are added to the real exponent so the field can be stored as an unsigned number. 32-bit uses 127 and 64-bit uses 1023. A biased exponent of 133 in 32-bit means 2^6.' },
      { q: 'What happens with numbers that are too big or too small?', a: 'Too big rounds to Infinity (all-ones exponent, zero fraction). Very small values become subnormal numbers with exponent field 0 and less precision, and below that they round to 0.' },
      { q: 'Is -0 different from 0?', a: 'Yes in the bits: -0 has the sign bit set (0x80000000 in 32-bit). The two compare as equal in most languages.' },
    ],
    sources: [
      { label: 'IEEE 754-2019, IEEE Standard for Floating-Point Arithmetic', url: 'https://standards.ieee.org/ieee/754/6210/' },
      { label: 'IEEE 754 (Wikipedia)', url: 'https://en.wikipedia.org/wiki/IEEE_754' },
    ],
  },
  related: ['twos-complement', 'number-base-converter', 'scientific-notation'],
  examples: [
    // 118.625 = 1110110.101b = 1.110110101b x 2^6; biased 6 + 127 = 133 = 10000101; hex C2ED4000
    { values: { dec: '-118.625', width: '32' }, expect: { hex: '0xC2ED4000', sign: 1, biased: 133, unbiased: 6, expBits: '10000101', fracBits: '11011010100000000000000', stored: '-118.625', roundErr: '0' } },
    // 0.1 rounds to 0x3DCCCCCD; error = 0.100000001490116119384765625 - 0.1
    { values: { dec: '0.1', width: '32' }, expect: { hex: '0x3DCCCCCD', stored: '0.100000001490116119384765625', roundErr: '0.000000001490116119384765625', biased: 123, unbiased: -4 } },
    { values: { dec: '0.1', width: '64' }, expect: { hex: '0x3FB999999999999A', stored: '0.1000000000000000055511151231257827021181583404541015625', roundErr: '0.0000000000000000055511151231257827021181583404541015625', biased: 1019 } },
    { values: { dec: '-0', width: '32' }, expect: { hex: '0x80000000', sign: 1, biased: 0, stored: '-0' } },
    // 1e39 > max float32 (about 3.4028e38)
    { values: { dec: '1e39', width: '32' }, expect: { hex: '0x7F800000', stored: 'Infinity', biased: 255 } },
    { values: { dec: 'abc', width: '64' }, expect: { error: 'Enter a plain decimal such as 0.1, -118.625 or 1.5e-3.' } },
  ],
});
