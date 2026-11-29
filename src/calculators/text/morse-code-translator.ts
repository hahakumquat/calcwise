import { defineCalculator } from '../../lib/types';
import { charts, str } from '../../lib/helpers/text';

/** International Morse (ITU-R M.1677-1) letters and digits. */
const MORSE: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--',
  N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
};
const REVERSE = new Map(Object.entries(MORSE).map(([k, c]) => [c, k]));

const looksLikeMorse = (s: string) => /^[.\-/\s]+$/.test(s) && /[.-]/.test(s);

export default defineCalculator({
  slug: 'morse-code-translator',
  title: 'Morse Code Translator',
  category: 'text',
  description: 'Translate text to Morse code and Morse back to text. Letters A to Z and digits 0 to 9, with a count of dots and dashes. Runs in your browser.',
  keywords: ['morse code translator', 'text to morse', 'morse to text', 'morse code decoder', 'morse code converter', 'sos morse code'],
  updated: '2026-11-29',
  layout: 'wide',
  inputs: [
    {
      id: 'mode', label: 'Direction', type: 'select', default: 'auto', segmented: true,
      options: [{ value: 'auto', label: 'Auto' }, { value: 'toMorse', label: 'Text to Morse' }, { value: 'toText', label: 'Morse to text' }],
      info: 'Auto reads input made only of dots, dashes, spaces and slashes as Morse and anything else as text.',
    },
    { id: 'text', label: 'Text or Morse', type: 'textarea', rows: 4, default: 'SOS', placeholder: 'HI MOM  or  .... .. / -- --- --', info: 'Plain text, or Morse with dots and dashes. Separate letters with a space and words with a slash (/).' },
  ],
  outputs: [
    { id: 'result', label: 'Translation', format: 'code', primary: true, info: 'The translated text or Morse code, ready to copy. Letters are separated by a space and words by a slash.' },
    { id: 'direction', label: 'Direction used', format: 'text', info: 'Whether your input was translated from text to Morse or from Morse to text.' },
    { id: 'dots', label: 'Dots', format: 'integer', info: 'How many dots (short signals) are in the Morse code.' },
    { id: 'dashes', label: 'Dashes', format: 'integer', info: 'How many dashes (long signals) are in the Morse code.' },
    { id: 'unknown', label: 'Not translated', format: 'text', info: 'Characters or Morse groups that are not in the table of letters and digits. They are listed here, not guessed.' },
  ],
  compute: (v) => {
    const raw = str(v.text);
    if (!raw.trim()) return { result: null };
    const mode = str(v.mode) || 'auto';
    const norm = raw.replace(/[•·]/g, '.').replace(/[−–—_]/g, '-');
    const toText = mode === 'toText' || (mode === 'auto' && looksLikeMorse(norm));
    const bad: string[] = [];
    let morse: string;
    let result: string;
    if (toText) {
      const words = norm.split(/\s*\/+\s*|\n+/).map((w) => w.trim().split(/\s+/).filter(Boolean)).filter((w) => w.length);
      result = words
        .map((w) =>
          w
            .map((code) => {
              const ch = REVERSE.get(code);
              if (ch) return ch;
              bad.push(code);
              return '?';
            })
            .join(''),
        )
        .join(' ');
      morse = words.map((w) => w.join(' ')).join(' / ');
    } else {
      const words = raw.toUpperCase().split(/\s+/).filter(Boolean);
      result = words
        .map((w) =>
          Array.from(w)
            .map((ch) => {
              const code = MORSE[ch];
              if (!code) bad.push(ch);
              return code;
            })
            .filter(Boolean)
            .join(' '),
        )
        .filter(Boolean)
        .join(' / ');
      morse = result;
    }
    const dots = (morse.match(/\./g) ?? []).length;
    const dashes = (morse.match(/-/g) ?? []).length;
    const uniq = [...new Set(bad)];
    return {
      result,
      direction: toText ? 'Morse to text' : 'Text to Morse',
      dots,
      dashes,
      unknown: uniq.length ? uniq.join(' ') : 'None',
      tone: uniq.length ? 'warn' : 'good',
      badge: uniq.length ? `${uniq.length} not translated` : toText ? 'Decoded' : 'Encoded',
      note: uniq.length
        ? toText
          ? 'Groups that are not letters or digits show as ? in the text.'
          : 'Characters outside A to Z and 0 to 9 were left out.'
        : undefined,
      chart: charts({
        type: 'donut',
        title: 'Dots and dashes',
        slices: [{ label: 'Dots', value: dots }, { label: 'Dashes', value: dashes }],
        format: { format: 'integer' },
        centerLabel: 'signals',
        centerValue: String(dots + dashes),
      }),
    };
  },
  content: {
    body: [
      'Morse code writes each letter and digit as a pattern of short signals (dots) and long signals (dashes). This tool uses the standard International Morse table for A to Z and 0 to 9.',
      'Type text and it becomes Morse, with a space between letters and a slash between words. Paste Morse and it becomes text. In Auto mode, input made only of dots, dashes, spaces and slashes is treated as Morse.',
      'Anything outside the table, such as punctuation or accented letters, is listed under Not translated rather than guessed. Everything runs in your browser.',
    ],
    sections: [
      {
        heading: 'Examples',
        paragraphs: [
          'SOS is ... --- ... (three dots, three dashes, three dots). HI MOM is .... .. / -- --- --.',
          'Separate letters with a space and words with a slash, like .... .. / -- --- --. Without the spaces, ... and --- would run together and could be read as other letters.',
        ],
      },
    ],
    faq: [
      { q: 'What is SOS in Morse code?', a: '... --- ... : three dots, three dashes, three dots. That is 6 dots and 3 dashes.' },
      { q: 'How do I separate words in Morse?', a: 'Use a slash between words, with a space between letters: .... .. / -- --- -- spells HI MOM when written as .... .. / -- --- --.' },
      { q: 'Does it support punctuation?', a: 'No. Only A to Z and 0 to 9 are in the table. Other characters are listed under Not translated and left out.' },
      { q: 'Is Morse case sensitive?', a: 'No. Morse has no capitals, so text is read as upper case and decoded Morse comes back in capitals.' },
    ],
    sources: [{ label: 'ITU-R M.1677-1: International Morse code', url: 'https://www.itu.int/rec/R-REC-M.1677-1-200910-I/en' }],
  },
  related: ['text-to-binary', 'caesar-cipher', 'case-converter'],
  examples: [
    { values: { mode: 'auto', text: 'SOS' }, expect: { result: '... --- ...', direction: 'Text to Morse', dots: 6, dashes: 3, unknown: 'None' } },
    // H .... I .. | M -- O --- M --: dots 4+2 = 6, dashes 2+3+2 = 7.
    { values: { mode: 'auto', text: 'HI MOM' }, expect: { result: '.... .. / -- --- --', dots: 6, dashes: 7 } },
    { values: { mode: 'auto', text: '.... .. / -- --- --' }, expect: { result: 'HI MOM', direction: 'Morse to text', dots: 6, dashes: 7 } },
    { values: { mode: 'toMorse', text: 'a1!' }, expect: { result: '.- .----', unknown: '!' } },
    { values: { mode: 'toText', text: '... --- ... ......' }, expect: { result: 'SOS?', unknown: '......' } },
  ],
});
