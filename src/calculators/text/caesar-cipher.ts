import { defineCalculator } from '../../lib/types';
import { bar, charts, str } from '../../lib/helpers/text';
import { num } from '../../lib/math';

function shiftText(s: string, k: number): string {
  return s.replace(/[A-Za-z]/g, (c) => {
    const base = c <= 'Z' ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + k + 26) % 26) + base);
  });
}

export default defineCalculator({
  slug: 'caesar-cipher',
  title: 'Caesar Cipher Encoder and Decoder',
  category: 'text',
  description: 'Encode or decode text with a Caesar cipher using any shift from 1 to 25. Letters wrap around the alphabet and ROT13 is shift 13. Not real security.',
  keywords: ['caesar cipher', 'caesar cipher decoder', 'caesar shift', 'rot13', 'shift cipher', 'caesar cipher encoder'],
  updated: '2026-11-29',
  layout: 'wide',
  inputs: [
    { id: 'text', label: 'Text', type: 'textarea', rows: 4, default: 'HELLO', info: 'The message to encode or decode. Only the letters A to Z are shifted; everything else is unchanged.' },
    { id: 'shift', label: 'Shift', type: 'number', default: 3, min: 1, max: 25, step: 1, info: 'How many places each letter moves along the alphabet (1 to 25). Julius Caesar reportedly used 3.' },
    {
      id: 'mode', label: 'Mode', type: 'select', default: 'encode', segmented: true,
      options: [{ value: 'encode', label: 'Encode' }, { value: 'decode', label: 'Decode' }],
      info: 'Encode moves letters forward by the shift. Decode moves them back by the same amount.',
    },
  ],
  outputs: [
    { id: 'result', label: 'Result', format: 'code', primary: true, info: 'The shifted text, ready to copy.' },
    { id: 'letters', label: 'Letters shifted', format: 'integer', info: 'How many letters were changed. Digits, spaces and punctuation are not counted.' },
    { id: 'reverse', label: 'Shift to undo this', format: 'integer', info: 'The shift that reverses the result: 26 minus your shift. Use it in the same mode to get the original back.' },
    { id: 'rot13', label: 'ROT13 note', format: 'text', info: 'Shift 13 is ROT13, which is its own inverse because 13 + 13 = 26.' },
  ],
  compute: (v) => {
    const text = str(v.text);
    const shift = num(v.shift);
    if (!text) return { result: null };
    if (shift == null) return { result: null };
    if (!Number.isInteger(shift) || shift < 1 || shift > 25) return { result: null, error: 'Use a whole-number shift from 1 to 25.' };
    const decode = str(v.mode) === 'decode';
    const result = shiftText(text, decode ? -shift : shift);
    const letters = (text.match(/[A-Za-z]/g) ?? []).length;
    const counts = new Map<string, number>();
    for (const c of result.toUpperCase().match(/[A-Z]/g) ?? []) counts.set(c, (counts.get(c) ?? 0) + 1);
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 8);
    return {
      result,
      letters,
      reverse: 26 - shift,
      rot13: shift === 13 ? 'Shift 13 is ROT13: running it twice gives back the original, so encode and decode are the same.' : 'Only shift 13 is ROT13.',
      tone: 'good',
      badge: decode ? `Decoded, shift ${shift}` : `Encoded, shift ${shift}`,
      note: 'A Caesar cipher is a puzzle, not security: with only 25 possible shifts it is easy to break.',
      chart: charts(bar('Most common letters in the result', top.map(([c]) => c), top.map(([, n]) => n), { name: 'Count' })),
    };
  },
  content: {
    formula: ['Encode: new letter = (letter + shift) mod 26', 'Decode: original letter = (letter - shift) mod 26'],
    body: [
      'A Caesar cipher replaces each letter with the one a fixed number of places further along the alphabet. With a shift of 3, A becomes D, B becomes E and so on, and the end of the alphabet wraps round to the start, so X, Y, Z become A, B, C.',
      'Pick a shift from 1 to 25, choose Encode or Decode and paste your text. Capitals stay capitals, and digits, spaces and punctuation are not changed. To decode a message you only need the shift, or you can try all 25.',
      'This is a puzzle, not security. There are only 25 useful shifts, so anyone can break it in seconds. Do not use it to protect real information.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['HELLO with shift 3: H to K, E to H, L to O, L to O, O to R, giving KHOOR. Decoding KHOOR with shift 3 gives HELLO back. XYZ with shift 3 wraps to ABC.'],
      },
    ],
    faq: [
      { q: 'What is HELLO in Caesar cipher with shift 3?', a: 'KHOOR. H to K, E to H, L to O, L to O and O to R.' },
      { q: 'What is ROT13?', a: 'A Caesar cipher with shift 13. Because 13 + 13 = 26, applying it twice returns the original text.' },
      { q: 'What happens at the end of the alphabet?', a: 'It wraps around. With shift 3, XYZ becomes ABC.' },
      { q: 'Is a Caesar cipher secure?', a: 'No. Only 25 shifts are possible, so it is easily broken. Use it for puzzles and fun only.' },
    ],
    sources: [{ label: 'Suetonius, Life of Julius Caesar, 56 (Caesar\'s shift of three)', url: 'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Suetonius/12Caesars/Julius*.html#56' }],
  },
  related: ['morse-code-translator', 'text-to-binary', 'reverse-text'],
  examples: [
    // H E L L O -> K H O O R (+3 each).
    { values: { text: 'HELLO', shift: 3, mode: 'encode' }, expect: { result: 'KHOOR', letters: 5, reverse: 23 } },
    // X Y Z -> A B C (wraps).
    { values: { text: 'XYZ', shift: 3, mode: 'encode' }, expect: { result: 'ABC' } },
    { values: { text: 'KHOOR', shift: 3, mode: 'decode' }, expect: { result: 'HELLO' } },
    // ROT13: H->U e->r l->y l->y o->b, W->J o->b r->e l->y d->q.
    { values: { text: 'Hello, World!', shift: 13, mode: 'encode' }, expect: { result: 'Uryyb, Jbeyq!', rot13: 'Shift 13 is ROT13: running it twice gives back the original, so encode and decode are the same.' } },
    { values: { text: 'abc', shift: 26, mode: 'encode' }, expect: { error: 'Use a whole-number shift from 1 to 25.' } },
  ],
});
