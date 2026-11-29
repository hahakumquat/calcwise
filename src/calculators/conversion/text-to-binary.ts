import { defineCalculator } from '../../lib/types';
import { charts, str } from '../../lib/helpers/text';

export default defineCalculator({
  slug: 'text-to-binary',
  title: 'Text to Binary Converter',
  category: 'conversion',
  description: 'Convert text to 8-bit binary (ASCII) with the decimal code of each character, or turn binary back into text. Runs in your browser.',
  keywords: ['text to binary', 'binary to text', 'ascii to binary', 'binary translator', 'convert text to binary code', 'name in binary'],
  updated: '2026-11-29',
  layout: 'wide',
  inputs: [
    {
      id: 'mode', label: 'Direction', type: 'select', default: 'toBinary', segmented: true,
      options: [{ value: 'toBinary', label: 'Text to binary' }, { value: 'toText', label: 'Binary to text' }],
      info: 'Text to binary writes each character as 8 bits. Binary to text reads groups of 8 bits as characters.',
    },
    { id: 'text', label: 'Text or binary', type: 'textarea', rows: 4, default: 'Hi', placeholder: 'Hi  or  01001000 01101001', info: 'Plain text, or binary in groups of 8 bits separated by spaces (a single unbroken string of 0s and 1s is split every 8 bits).' },
  ],
  outputs: [
    { id: 'result', label: 'Result', format: 'code', primary: true, info: 'Binary with 8 bits per character, or the decoded text, ready to copy.' },
    { id: 'decimal', label: 'Decimal codes', format: 'code', info: 'The ASCII code number of each character, for example H is 72 and i is 105.' },
    { id: 'chars', label: 'Characters', format: 'integer', info: 'How many characters were converted.' },
  ],
  compute: (v) => {
    const raw = str(v.text);
    if (!raw.trim() && v.mode !== 'toBinary') return { result: null };
    if (!raw) return { result: null };
    const codes: number[] = [];
    let skipped = 0;
    let result: string;
    if (str(v.mode) === 'toText') {
      const compact = raw.replace(/\s+/g, '');
      if (!/^[01]+$/.test(compact)) return { result: null, error: 'Binary can only contain 0, 1 and spaces.' };
      let groups = raw.trim().split(/\s+/);
      if (groups.length === 1 && compact.length > 8) {
        if (compact.length % 8) return { result: null, error: `That is ${compact.length} bits. Binary text needs a multiple of 8.` };
        groups = compact.match(/.{8}/g) ?? [];
      }
      const bad = groups.find((g) => g.length !== 8);
      if (bad) return { result: null, error: `"${bad}" has ${bad.length} bits. Each group must have exactly 8.` };
      let out = '';
      for (const g of groups) {
        const n = parseInt(g, 2);
        codes.push(n);
        if (n > 127) {
          skipped++;
          out += '?';
        } else out += String.fromCharCode(n);
      }
      result = out;
    } else {
      const bits: string[] = [];
      for (const ch of raw) {
        const n = ch.codePointAt(0)!;
        if (n > 127) {
          skipped++;
          continue;
        }
        codes.push(n);
        bits.push(n.toString(2).padStart(8, '0'));
      }
      result = bits.join(' ');
    }
    if (codes.length === 0) return { result: '', decimal: '', chars: 0, tone: 'warn', badge: 'Nothing converted', note: 'Every character is above 127, outside ASCII, so none could be written as 8 bits.', chart: charts({ type: 'donut', title: 'Bits', slices: [{ label: 'Ones', value: 1 }], format: { format: 'integer' } }) };
    const ones = codes.reduce((a, n) => a + n.toString(2).replace(/0/g, '').length, 0);
    const total = codes.length * 8;
    return {
      result,
      decimal: codes.join(' '),
      chars: codes.length,
      tone: skipped ? 'warn' : 'good',
      badge: skipped ? `${skipped} outside ASCII` : `${codes.length} character${codes.length === 1 ? '' : 's'}`,
      note: skipped
        ? str(v.mode) === 'toText'
          ? `${skipped} value${skipped === 1 ? ' is' : 's are'} above 127, outside ASCII, and show as ?.`
          : `${skipped} character${skipped === 1 ? ' is' : 's are'} above 127, outside ASCII, and ${skipped === 1 ? 'was' : 'were'} skipped.`
        : undefined,
      chart: charts({
        type: 'donut',
        title: 'Ones and zeros',
        slices: [{ label: 'Ones', value: ones }, { label: 'Zeros', value: total - ones }],
        format: { format: 'integer' },
        centerLabel: 'bits',
        centerValue: String(total),
      }),
    };
  },
  content: {
    formula: ['Character code = number from the ASCII table (A = 65, a = 97)', 'Binary = the code written in base 2, padded to 8 bits'],
    body: [
      'Computers store each character as a number, and ASCII assigns numbers 0 to 127 to English letters, digits and punctuation. This tool writes each character code in binary using 8 bits, which is one byte.',
      'To read the code by hand, add up the place values 128, 64, 32, 16, 8, 4, 2, 1 wherever there is a 1. H is 01001000, which is 64 + 8 = 72. A lowercase i is 01101001, which is 64 + 32 + 8 + 1 = 105.',
      'Characters above 127, such as accented letters and emoji, are outside ASCII. They are flagged and skipped rather than converted, because they need more than one byte in UTF-8.',
    ],
    sections: [
      {
        heading: 'Examples',
        paragraphs: ['Hi is 01001000 01101001 (codes 72 and 105). A single capital A is 01000001 (code 65).', 'To go back, paste the binary in groups of 8 bits and choose Binary to text.'],
      },
    ],
    faq: [
      { q: 'What is Hi in binary?', a: '01001000 01101001. H is code 72 (64 + 8) and i is code 105 (64 + 32 + 8 + 1).' },
      { q: 'What is the letter A in binary?', a: '01000001, which is code 65 (64 + 1).' },
      { q: 'Why 8 bits per character?', a: 'ASCII needs only 7 bits, but characters are stored in bytes of 8 bits, so a leading 0 is added.' },
      { q: 'What about emoji and accented letters?', a: 'They are above code 127, outside ASCII, so this tool flags and skips them. They need UTF-8 with more than one byte.' },
    ],
    sources: [{ label: 'RFC 20: ASCII format for network interchange', url: 'https://www.rfc-editor.org/rfc/rfc20' }],
  },
  related: ['number-base-converter', 'base64', 'morse-code-translator'],
  examples: [
    // H = 72 = 64 + 8 = 01001000; i = 105 = 64 + 32 + 8 + 1 = 01101001.
    { values: { mode: 'toBinary', text: 'Hi' }, expect: { result: '01001000 01101001', decimal: '72 105', chars: 2 } },
    // A = 65 = 64 + 1.
    { values: { mode: 'toBinary', text: 'A' }, expect: { result: '01000001', decimal: '65' } },
    { values: { mode: 'toText', text: '01001000 01101001' }, expect: { result: 'Hi', decimal: '72 105' } },
    { values: { mode: 'toText', text: '0100100001101001' }, expect: { result: 'Hi' } },
    { values: { mode: 'toBinary', text: 'Aé' }, expect: { result: '01000001', chars: 1 } },
    { values: { mode: 'toText', text: '0100100' }, expect: { error: '"0100100" has 7 bits. Each group must have exactly 8.' } },
  ],
});
