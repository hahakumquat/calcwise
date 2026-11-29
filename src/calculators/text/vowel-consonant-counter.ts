import { defineCalculator } from '../../lib/types';
import { charts, on, str } from '../../lib/helpers/text';

export default defineCalculator({
  slug: 'vowel-consonant-counter',
  title: 'Vowel and Consonant Counter',
  seoTitle: 'Vowel and Consonant Counter: Count Letters',
  metaDescription: 'Count the vowels and consonants in any word or text. See each vowel tally, the vowel share, and choose whether y counts as a vowel. Free and instant.',
  category: 'text',
  description: 'Count vowels and consonants in a word or passage, with a tally for each vowel and the vowel percentage.',
  keywords: ['vowel counter', 'count vowels in a word', 'vowel and consonant counter', 'how many vowels', 'consonant counter'],
  updated: '2026-11-29',
  layout: 'wide',
  inputs: [
    { id: 'text', label: 'Text', type: 'textarea', rows: 4, default: 'Mississippi', info: 'The word or passage to analyse. Accented letters count as their base letter, so é counts as e.' },
    { id: 'y', label: 'Treat y as a vowel', type: 'toggle', default: false, info: 'Off: y is a consonant. On: y counts as a vowel, as in "gym" or "rhythm".' },
    { id: 'ignore', label: 'Ignore non-letters', type: 'toggle', default: true, info: 'On: the vowel share is vowels out of letters only. Off: it is out of every character that is not a space, so digits and punctuation lower it.' },
  ],
  outputs: [
    { id: 'vowels', label: 'Vowels', format: 'integer', primary: true, info: 'Count of a, e, i, o, u (and y if turned on).' },
    { id: 'consonants', label: 'Consonants', format: 'integer', info: 'Letters that are not vowels.' },
    { id: 'letters', label: 'Letters', format: 'integer', info: 'Total letters a to z, after treating accented letters as their base letter.' },
    { id: 'share', label: 'Vowel share', format: 'number', precision: 1, suffix: '%', info: 'Vowels divided by letters (or by all non-space characters when Ignore non-letters is off), times 100.' },
    { id: 'others', label: 'Digits and symbols', format: 'integer', info: 'Characters that are not letters or spaces.' },
    { id: 'tally', label: 'Per vowel', format: 'code', info: 'How many times each vowel appears.' },
  ],
  compute: (v) => {
    const raw = str(v.text);
    if (!raw.trim()) return { vowels: null };
    const y = on(v.y);
    const t = raw.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const set = y ? 'aeiouy' : 'aeiou';
    const counts: Record<string, number> = {};
    for (const ch of set) counts[ch] = 0;
    let letters = 0;
    let vowels = 0;
    let others = 0;
    for (const ch of t) {
      if (ch >= 'a' && ch <= 'z') {
        letters++;
        if (set.includes(ch)) {
          vowels++;
          counts[ch]++;
        }
      } else if (!/\s/.test(ch)) others++;
    }
    const denom = on(v.ignore) ? letters : letters + others;
    if (letters === 0 && denom === 0) return { vowels: null, error: 'No letters found. Add some letters a to z.' };
    const consonants = letters - vowels;
    const share = denom ? (vowels / denom) * 100 : 0;
    return {
      vowels,
      consonants,
      letters,
      share,
      others,
      tally: [...set].map((c) => `${c}: ${counts[c]}`).join('\n'),
      tone: 'good',
      badge: `${vowels} vowel${vowels === 1 ? '' : 's'}, ${consonants} consonant${consonants === 1 ? '' : 's'}`,
      chart: charts(
        { type: 'donut', title: 'Vowels against consonants', slices: [{ label: 'Vowels', value: vowels }, { label: 'Consonants', value: consonants }], format: { format: 'integer' }, centerLabel: 'letters', centerValue: String(letters) },
        { type: 'bar', title: 'Count per vowel', categories: [...set].map((c) => c.toUpperCase()), series: [{ name: 'Count', values: [...set].map((c) => counts[c]) }], format: { format: 'integer' } },
      ),
      steps: [`Letters = ${letters}`, `Vowels = ${vowels}`, `Consonants = ${letters} − ${vowels} = ${consonants}`, `Vowel share = ${vowels} ÷ ${denom} × 100 = ${share.toFixed(1)}%`],
    };
  },
  content: {
    formula: ['Consonants = letters − vowels', 'Vowel share = vowels ÷ letters × 100'],
    body: [
      'Paste a word, sentence or whole passage and the tool counts its vowels and consonants. The vowels are a, e, i, o and u. Y is a consonant by default and can be switched to a vowel for words like gym or rhythm.',
      'It also shows how many times each vowel appears and what share of the letters are vowels. Accented letters are counted as their base letter, so é counts as an e. Digits, punctuation and spaces are never counted as letters or consonants.',
      'Everything runs in your browser, nothing is uploaded.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Mississippi has 11 letters. The vowels are four i letters, so 4 vowels and 11 − 4 = 7 consonants, a vowel share of 4 ÷ 11 = 36.4%. "Hello World" has 10 letters, with e, o and o as the vowels, so 3 vowels, 7 consonants and 30.0%.'],
      },
    ],
    faq: [
      { q: 'How many vowels are in Mississippi?', a: '4, all of them i. It has 11 letters, so 7 consonants and a vowel share of 36.4%.' },
      { q: 'How many vowels are in Hello World?', a: '3 (e, o and o) among 10 letters, so 7 consonants and a vowel share of 30.0%.' },
      { q: 'Is y a vowel?', a: 'It depends on the word, so it is a switch. By default y counts as a consonant. Turn it on to count y as a vowel.' },
      { q: 'Are spaces and punctuation counted?', a: 'No. Only letters a to z are counted as vowels or consonants.' },
    ],
    sources: [],
  },
  related: ['character-counter', 'word-frequency', 'pig-latin-translator'],
  examples: [
    // Mississippi: m-i-s-s-i-s-s-i-p-p-i = 11 letters, i x 4
    { values: { text: 'Mississippi', y: 'off', ignore: 'on' }, expect: { letters: 11, vowels: 4, consonants: 7, share: 36.3636 }, tolerance: 0.001 },
    // Hello World: 10 letters, e + o + o = 3
    { values: { text: 'Hello World', y: 'off', ignore: 'on' }, expect: { letters: 10, vowels: 3, consonants: 7, share: 30 }, tolerance: 0.001 },
    // rhythm with y on: 6 letters, y = 1 vowel
    { values: { text: 'rhythm', y: 'on', ignore: 'on' }, expect: { letters: 6, vowels: 1, consonants: 5 }, tolerance: 0.001 },
  ],
});
