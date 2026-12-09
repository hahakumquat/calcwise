import { defineCalculator } from '../../lib/types';

export default defineCalculator({
  slug: 'bcd-converter',
  title: 'BCD Converter (Binary-Coded Decimal)',
  category: 'developer',
  description: 'Convert a decimal number to binary-coded decimal (8421 BCD) and excess-3, or decode BCD back to decimal, with the bit count compared to plain binary.',
  keywords: ['bcd converter', 'binary coded decimal calculator', 'decimal to bcd', 'bcd to decimal', '8421 bcd', 'excess-3 code', 'packed bcd'],
  updated: '2026-12-09',
  inputs: [
    { id: 'mode', label: 'Convert', type: 'select', default: 'toBcd', segmented: true, info: 'Choose the direction: decimal to BCD, or BCD back to decimal.', options: [{ value: 'toBcd', label: 'Decimal to BCD' }, { value: 'toDec', label: 'BCD to decimal' }] },
    { id: 'value', label: 'Value', type: 'text', default: '259', placeholder: 'e.g. 259, or 0100 0011 for BCD', help: 'Decimal: up to 30 digits. BCD: groups of 4 bits, each 0000 to 1001.', info: 'For Decimal to BCD enter a whole number. For BCD to decimal enter the bits, spaces allowed.' },
  ],
  outputs: [
    { id: 'result', label: 'Result', format: 'text', primary: true, info: 'The BCD code if you chose Decimal to BCD, otherwise the decimal number.' },
    { id: 'bcd', label: 'BCD (8421)', format: 'code', info: 'Each decimal digit written as its own 4-bit binary group.' },
    { id: 'excess3', label: 'Excess-3', format: 'code', info: 'Each digit plus 3, written as 4 bits.' },
    { id: 'decimal', label: 'Decimal', format: 'text', info: 'The whole number the code represents.' },
    { id: 'bcdBits', label: 'BCD bits used', format: 'integer', info: '4 bits per decimal digit.' },
    { id: 'binBits', label: 'Plain binary bits', format: 'integer', info: 'Bits needed to write the same number in ordinary binary.' },
  ],
  compute: (v) => {
    const mode = String(v.mode ?? 'toBcd');
    const raw = String(v.value ?? '').trim();
    if (!raw) return { result: null };
    let dec: string;
    if (mode === 'toBcd') {
      if (!/^\d+$/.test(raw)) return { result: null, error: 'Enter a whole number using digits 0 to 9.' };
      if (raw.length > 30) return { result: null, error: 'Enter at most 30 digits.' };
      dec = raw.replace(/^0+(?=\d)/, '');
    } else {
      const b = raw.replace(/\s+/g, '');
      if (!/^[01]+$/.test(b)) return { result: null, error: 'BCD uses only the digits 0 and 1.' };
      if (b.length % 4 !== 0) return { result: null, error: 'BCD comes in groups of 4 bits, so the length must be a multiple of 4.' };
      if (b.length > 120) return { result: null, error: 'Enter at most 120 bits.' };
      dec = '';
      for (let i = 0; i < b.length; i += 4) {
        const d = parseInt(b.slice(i, i + 4), 2);
        if (d > 9) return { result: null, error: `Group ${b.slice(i, i + 4)} is ${d}, which is not a valid BCD digit (0 to 9).` };
        dec += String(d);
      }
      dec = dec.replace(/^0+(?=\d)/, '');
    }
    const digits = dec.split('');
    const g = (d: number) => d.toString(2).padStart(4, '0');
    const bcd = digits.map((d) => g(Number(d))).join(' ');
    const ex3 = digits.map((d) => g(Number(d) + 3)).join(' ');
    const binBits = BigInt(dec).toString(2).length;
    const bcdBits = digits.length * 4;
    return {
      result: mode === 'toBcd' ? bcd : dec,
      bcd, excess3: ex3, decimal: dec, bcdBits, binBits,
      tone: 'ok',
      badge: `${dec} = ${bcd} (BCD)`,
      note: `${dec} takes ${bcdBits} bits as BCD but ${binBits} bits as plain binary.`,
      chart: {
        type: 'bar',
        title: 'Bits needed',
        categories: ['BCD', 'Plain binary'],
        series: [{ name: 'Bits', values: [bcdBits, binBits] }],
        format: { format: 'integer' },
      },
      steps: digits.map((d) => `Digit ${d} = ${g(Number(d))}`),
    };
  },
  content: {
    formula: ['BCD: write each decimal digit as its own 4-bit binary number', 'Excess-3: write each digit + 3 as 4 bits'],
    body: [
      'Binary-coded decimal (BCD) stores a number one decimal digit at a time, using four bits per digit. The number 259 becomes 0010 0101 1001: one group each for 2, 5 and 9. This is the 8421 form, named for the bit weights in each group.',
      'BCD is common in digital clocks, calculators, meters and financial systems because it converts to and from decimal digits without any division, and it avoids binary rounding of decimal fractions. The cost is space: four bits can hold 16 values but BCD only uses 10 of them.',
      'Excess-3 is a related code that adds 3 to every digit before writing it in binary. It is self-complementing, which made subtraction circuits simpler in early hardware. This converter shows both, and decodes BCD back to decimal, flagging any group above 1001 as invalid.',
    ],
    faq: [
      { q: 'What is 259 in BCD?', a: '0010 0101 1001. The digits 2, 5 and 9 are 0010, 0101 and 1001.' },
      { q: 'What decimal number is BCD 0100 0011?', a: '43. The groups 0100 and 0011 are 4 and 3.' },
      { q: 'What is 259 in excess-3?', a: '0101 1000 1100, because 2+3 = 5, 5+3 = 8 and 9+3 = 12.' },
      { q: 'Why is BCD not the same as binary?', a: 'Plain binary writes the whole number as one value: 259 is 100000011 (9 bits). BCD writes each digit separately, so 259 takes 12 bits.' },
      { q: 'Why are groups above 1001 invalid?', a: 'A decimal digit only goes up to 9, which is 1001. The patterns 1010 to 1111 are unused in 8421 BCD.' },
    ],
    sources: [
      { label: 'Binary-coded decimal (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Binary-coded_decimal' },
      { label: 'Excess-3 (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Excess-3' },
    ],
  },
  related: ['number-base-converter', 'twos-complement', 'bitwise-calculator', 'gray-code-converter', 'text-to-binary'],
  examples: [
    // 259 -> 0010 0101 1001 (12 bits); binary 100000011 (9 bits); ex3 0101 1000 1100
    { values: { mode: 'toBcd', value: '259' }, expect: { result: '0010 0101 1001', excess3: '0101 1000 1100', bcdBits: 12, binBits: 9 } },
    // 0100 0011 -> 4,3 -> 43; binary 101011 = 6 bits
    { values: { mode: 'toDec', value: '0100 0011' }, expect: { result: '43', decimal: '43', bcdBits: 8, binBits: 6 } },
    // 0 -> 0000; ex3 0011; binary "0" = 1 bit
    { values: { mode: 'toBcd', value: '0' }, expect: { bcd: '0000', excess3: '0011', bcdBits: 4, binBits: 1 } },
  ],
});
