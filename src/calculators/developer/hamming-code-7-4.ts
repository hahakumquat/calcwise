import { defineCalculator } from '../../lib/types';

// Bit positions 1..7 = p1 p2 d1 p3 d2 d3 d4
const bitsOf = (s: string) => s.split('').map(Number);

export default defineCalculator({
  slug: 'hamming-code-7-4',
  title: 'Hamming (7,4) Code Encoder and Error Corrector',
  category: 'developer',
  description: 'Encode 4 data bits into a Hamming (7,4) codeword, or check a received 7-bit word, find the flipped bit from the syndrome and correct it.',
  keywords: ['hamming code calculator', 'hamming 7 4', 'hamming code encoder', 'hamming code error correction', 'syndrome calculator', 'parity bits', 'single error correcting code'],
  updated: '2026-12-09',
  inputs: [
    { id: 'mode', label: 'Mode', type: 'select', default: 'encode', segmented: true, info: 'Encode 4 data bits, or check and correct a received 7-bit word.', options: [{ value: 'encode', label: 'Encode' }, { value: 'decode', label: 'Check and correct' }] },
    { id: 'bits', label: 'Bits', type: 'text', default: '1011', placeholder: '1011 (encode) or 0110111 (check)', help: 'Encode: 4 bits d1 d2 d3 d4. Check: 7 bits in the order p1 p2 d1 p3 d2 d3 d4.', info: 'Use only 0 and 1. Spaces are ignored.' },
  ],
  outputs: [
    { id: 'result', label: 'Result', format: 'code', primary: true, info: 'The 7-bit codeword (encode) or the corrected 7-bit codeword (check).' },
    { id: 'data', label: 'Data bits', format: 'code', info: 'The 4 data bits d1 d2 d3 d4.' },
    { id: 'syndrome', label: 'Syndrome', format: 'integer', info: 'Zero means no single-bit error. Otherwise it is the position (1 to 7) of the flipped bit.' },
    { id: 'errorPos', label: 'Error position', format: 'text', info: 'Which bit was flipped, counted from the left starting at 1.' },
  ],
  compute: (v) => {
    const mode = String(v.mode ?? 'encode');
    const raw = String(v.bits ?? '').replace(/\s+/g, '');
    if (!raw) return { result: null };
    if (!/^[01]+$/.test(raw)) return { result: null, error: 'Use only the digits 0 and 1.' };
    const need = mode === 'encode' ? 4 : 7;
    if (raw.length !== need) return { result: null, error: mode === 'encode' ? 'Enter exactly 4 data bits.' : 'Enter exactly 7 received bits.' };
    const b = bitsOf(raw);
    if (mode === 'encode') {
      const [d1, d2, d3, d4] = b;
      const p1 = d1 ^ d2 ^ d4;
      const p2 = d1 ^ d3 ^ d4;
      const p3 = d2 ^ d3 ^ d4;
      const cw = [p1, p2, d1, p3, d2, d3, d4].join('');
      return {
        result: cw, data: raw, syndrome: 0, errorPos: 'none',
        tone: 'ok',
        badge: `${raw} encodes to ${cw}`,
        note: `Parity bits: p1 = ${p1}, p2 = ${p2}, p3 = ${p3}. Any single flipped bit in the 7-bit word can be found and fixed.`,
        steps: [
          `p1 = d1 xor d2 xor d4 = ${d1} xor ${d2} xor ${d4} = ${p1}`,
          `p2 = d1 xor d3 xor d4 = ${d1} xor ${d3} xor ${d4} = ${p2}`,
          `p3 = d2 xor d3 xor d4 = ${d2} xor ${d3} xor ${d4} = ${p3}`,
          `Codeword = p1 p2 d1 p3 d2 d3 d4 = ${cw}`,
        ],
      };
    }
    const x = (...pos: number[]) => pos.reduce((a, p) => a ^ b[p - 1], 0);
    const s1 = x(1, 3, 5, 7);
    const s2 = x(2, 3, 6, 7);
    const s3 = x(4, 5, 6, 7);
    const syn = s1 + 2 * s2 + 4 * s3;
    const fixed = b.slice();
    if (syn > 0) fixed[syn - 1] ^= 1;
    const cw = fixed.join('');
    const data = [fixed[2], fixed[4], fixed[5], fixed[6]].join('');
    return {
      result: cw, data, syndrome: syn, errorPos: syn === 0 ? 'none' : String(syn),
      tone: syn === 0 ? 'ok' : 'warn',
      badge: syn === 0 ? 'No single-bit error found' : `Bit ${syn} was flipped`,
      note: syn === 0
        ? `The word is a valid codeword. Data bits: ${data}. Two or more flipped bits can look valid or be mis-corrected.`
        : `Flipping bit ${syn} gives ${cw}, with data bits ${data}. This assumes only one bit was wrong.`,
      steps: [
        `s1 = bits 1,3,5,7 xor = ${s1}`,
        `s2 = bits 2,3,6,7 xor = ${s2}`,
        `s3 = bits 4,5,6,7 xor = ${s3}`,
        `Syndrome = s1 + 2 x s2 + 4 x s3 = ${syn}`,
      ],
    };
  },
  content: {
    formula: ['p1 = d1 xor d2 xor d4', 'p2 = d1 xor d3 xor d4', 'p3 = d2 xor d3 xor d4', 'Syndrome = s1 + 2 s2 + 4 s3 (position of the error)'],
    body: [
      'A Hamming (7,4) code adds three parity bits to four data bits so that any single flipped bit can be located and corrected. The seven bits are laid out as p1 p2 d1 p3 d2 d3 d4, so the parity bits sit at positions 1, 2 and 4, the powers of two.',
      'Each parity bit covers the positions whose binary number includes that bit. p1 checks positions 1, 3, 5, 7; p2 checks 2, 3, 6, 7; p3 checks 4, 5, 6, 7. On receipt, the three checks are recomputed. Read as a binary number, with s3 as the high bit, the result is the syndrome: zero means all checks pass, and any other value is the position of the flipped bit.',
      'The code corrects one error and detects up to two only if an extra overall parity bit is added (the extended Hamming (8,4) code). With two flipped bits the plain (7,4) code will usually correct the wrong bit, so use it where single-bit errors dominate, such as memory and short links.',
    ],
    faq: [
      { q: 'What is 1011 in Hamming (7,4)?', a: '0110011. With d1 d2 d3 d4 = 1 0 1 1: p1 = 1 xor 0 xor 1 = 0, p2 = 1 xor 1 xor 1 = 1, p3 = 0 xor 1 xor 1 = 0, giving p1 p2 d1 p3 d2 d3 d4 = 0 1 1 0 0 1 1.' },
      { q: 'How do I find the error in 0110111?', a: 'The checks give s1 = 1, s2 = 0, s3 = 1, so the syndrome is 1 + 0 + 4 = 5. Bit 5 is flipped; correcting it gives 0110011, data 1011.' },
      { q: 'What does a syndrome of 0 mean?', a: 'All three parity checks pass, so no single-bit error is present.' },
      { q: 'How many errors can Hamming (7,4) fix?', a: 'One. Two flipped bits give a nonzero syndrome that points to the wrong position.' },
      { q: 'Why are parity bits at positions 1, 2 and 4?', a: 'Because those positions are powers of two, each parity bit then appears in the binary address of exactly the positions it covers, which makes the syndrome equal the error position.' },
    ],
    sources: [
      { label: 'Hamming(7,4) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Hamming(7,4)' },
      { label: 'Hamming code (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Hamming_code' },
    ],
  },
  related: ['hamming-distance', 'crc32-adler32-checksum', 'gray-code-converter', 'bitwise-calculator', 'bcd-converter'],
  examples: [
    // d=1011: p1=0 p2=1 p3=0 -> 0110011
    { values: { mode: 'encode', bits: '1011' }, expect: { result: '0110011', syndrome: 0 } },
    // 0110111: s1=1 s2=0 s3=1 -> 5; fixed 0110011, data 1011
    { values: { mode: 'decode', bits: '0110111' }, expect: { result: '0110011', data: '1011', syndrome: 5 } },
    // valid codeword, syndrome 0
    { values: { mode: 'decode', bits: '0110011' }, expect: { result: '0110011', syndrome: 0 } },
  ],
});
