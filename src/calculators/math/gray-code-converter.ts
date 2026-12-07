import { defineCalculator } from '../../lib/types';

export default defineCalculator({
  slug: 'gray-code-converter',
  title: 'Gray Code Converter',
  category: 'math',
  description: 'Convert a decimal number to reflected binary Gray code, or a Gray code back to decimal, with the plain binary form and a bit-by-bit chart.',
  keywords: ['gray code converter', 'binary to gray code', 'decimal to gray code', 'gray code to binary', 'reflected binary code', 'gray code calculator'],
  updated: '2026-12-02',
  inputs: [
    { id: 'mode', label: 'Convert', type: 'select', default: 'toGray', segmented: true, info: 'Choose the direction: decimal number to Gray code, or Gray code back to decimal.', options: [{ value: 'toGray', label: 'Decimal to Gray' }, { value: 'toDec', label: 'Gray to decimal' }] },
    { id: 'value', label: 'Value', type: 'text', default: '10', placeholder: 'e.g. 10, or 1111 for Gray', help: 'Decimal: 0 to 4294967295. Gray: up to 32 digits of 0 and 1.', info: 'For Decimal to Gray enter a whole number. For Gray to decimal enter the Gray code as 0s and 1s.' },
  ],
  outputs: [
    { id: 'result', label: 'Result', format: 'text', primary: true, info: 'The Gray code if you chose Decimal to Gray, otherwise the decimal value.' },
    { id: 'gray', label: 'Gray code', format: 'code', info: 'Reflected binary Gray code: consecutive numbers differ in exactly one bit. Computed as n XOR (n >> 1).' },
    { id: 'binary', label: 'Plain binary', format: 'code', info: 'The ordinary base-2 form of the decimal value.' },
    { id: 'decimal', label: 'Decimal', format: 'integer', info: 'The whole number the code represents.' },
  ],
  compute: (v) => {
    const mode = String(v.mode ?? 'toGray');
    const raw = String(v.value ?? '').trim();
    if (!raw) return { result: null };
    let n: bigint;
    if (mode === 'toGray') {
      if (!/^\d+$/.test(raw)) return { result: null, error: 'Enter a whole number using digits 0 to 9.' };
      n = BigInt(raw);
      if (n > 4294967295n) return { result: null, error: 'Enter a number from 0 to 4294967295.' };
    } else {
      const g = raw.replace(/\s+/g, '');
      if (!/^[01]+$/.test(g)) return { result: null, error: 'A Gray code uses only the digits 0 and 1.' };
      if (g.length > 32) return { result: null, error: 'Enter at most 32 binary digits.' };
      let b = BigInt('0b' + g);
      for (let s = b >> 1n; s > 0n; s >>= 1n) b ^= s;
      n = b;
    }
    const grayN = n ^ (n >> 1n);
    const width = Math.max(1, n.toString(2).length, grayN.toString(2).length);
    const bin = n.toString(2).padStart(width, '0');
    const shifted = (n >> 1n).toString(2).padStart(width, '0');
    const gray = grayN.toString(2).padStart(width, '0');
    const dec = Number(n);
    return {
      result: mode === 'toGray' ? gray : String(dec),
      gray, binary: bin, decimal: dec,
      tone: 'ok',
      badge: `${dec.toLocaleString('en-US')} = ${gray} (Gray)`,
      note: `Decimal ${dec.toLocaleString('en-US')} is ${bin} in plain binary and ${gray} in Gray code.`,
      chart: {
        type: 'bar',
        title: 'Bits, most significant first',
        categories: bin.split('').map((_, i) => `bit ${width - 1 - i}`),
        series: [
          { name: 'Plain binary', values: bin.split('').map(Number) },
          { name: 'Gray code', values: gray.split('').map(Number) },
        ],
        format: { format: 'integer' },
      },
      steps: [
        `Decimal ${dec} in binary is ${bin}`,
        `Shift right by one: ${shifted}`,
        `XOR: ${bin} XOR ${shifted} = ${gray}`,
        mode === 'toDec' ? `Reading the Gray code back (each bit XORed with all higher bits) gives ${bin} = ${dec}` : `Going back: XOR each Gray bit with the decoded bit above it to recover ${bin}`,
      ],
    };
  },
  content: {
    formula: ['Gray(n) = n XOR (n >> 1)', 'Binary from Gray: keep the top bit, then each bit = previous binary bit XOR the next Gray bit'],
    body: [
      'Gray code, also called reflected binary code, is a way of writing numbers so that consecutive values differ in exactly one bit. In ordinary binary, going from 7 (0111) to 8 (1000) flips four bits at once. In Gray code the same step flips just one, from 0100 to 1100.',
      'That property matters in hardware. Rotary encoders and position sensors use Gray code so that a reading taken mid-transition is off by at most one step instead of being wildly wrong. It is also used in Karnaugh maps and in some error-correction and genetic-algorithm schemes.',
      'To convert from decimal, write the number in binary and XOR it with itself shifted right one place. To go back, keep the top bit and XOR each following Gray bit with the binary bit you just found. This converter does both and shows the plain binary alongside, up to 32 bits.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'For 10: binary 1010, shifted right 0101, XOR = 1111. So Gray(10) = 1111. For 5: 101 XOR 010 = 111, so Gray(5) = 111, even though 111 read as plain binary would be 7.',
        ],
      },
    ],
    faq: [
      { q: 'What is 10 in Gray code?', a: '1111. In binary 10 is 1010; shifted right it is 0101; and 1010 XOR 0101 = 1111.' },
      { q: 'What decimal number is Gray code 1111?', a: '10. The top bit is 1, then 1 XOR 1 = 0, 0 XOR 1 = 1 and 1 XOR 1 = 0, giving 1010 = 10.' },
      { q: 'What is 5 in Gray code?', a: '111. Binary 101 XOR 010 = 111. Note that 111 as plain binary would be 7, but as Gray code it stands for 5.' },
      { q: 'Why does Gray code change only one bit at a time?', a: 'Because n XOR (n >> 1) makes each step between consecutive numbers flip a single position. The first values are 000, 001, 011, 010, 110, 111, 101, 100.' },
      { q: 'What is the largest number I can convert?', a: '4,294,967,295 (32 bits). For Gray to decimal, enter up to 32 binary digits.' },
    ],
    sources: [
      { label: 'Gray code (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Gray_code' },
    ],
  },
  related: ['number-base-converter', 'twos-complement', 'bitwise-calculator', 'binary-search-steps', 'roman-numeral-converter'],
  examples: [
    // 10 = 1010; 10>>1 = 0101; XOR = 1111
    { values: { mode: 'toGray', value: '10' }, expect: { result: '1111', gray: '1111', binary: '1010', decimal: 10 } },
    // 5 = 101; XOR 010 = 111
    { values: { mode: 'toGray', value: '5' }, expect: { gray: '111', binary: '101' } },
    // Gray 1111 -> 1,0,1,0 = 1010 = 10
    { values: { mode: 'toDec', value: '1111' }, expect: { result: '10', decimal: 10, binary: '1010' } },
    { values: { mode: 'toGray', value: '0' }, expect: { gray: '0', binary: '0', decimal: 0 } },
  ],
});
