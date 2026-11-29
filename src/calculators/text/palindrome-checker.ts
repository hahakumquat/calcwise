import { defineCalculator } from '../../lib/types';
import { charts, on, str } from '../../lib/helpers/text';

function graphemes(s: string): string[] {
  const Seg = (Intl as unknown as { Segmenter?: new (l?: string, o?: { granularity: string }) => { segment(s: string): Iterable<{ segment: string }> } }).Segmenter;
  if (Seg) return Array.from(new Seg(undefined, { granularity: 'grapheme' }).segment(s), (x) => x.segment);
  return Array.from(s);
}

export default defineCalculator({
  slug: 'palindrome-checker',
  title: 'Palindrome Checker',
  category: 'text',
  description: 'Check whether a word, phrase or number reads the same backwards. Choose whether to ignore case, spaces and punctuation and see the reversed text.',
  keywords: ['palindrome checker', 'is it a palindrome', 'palindrome tester', 'palindrome phrase', 'palindrome word checker'],
  updated: '2026-11-29',
  layout: 'wide',
  inputs: [
    { id: 'text', label: 'Word or phrase', type: 'textarea', rows: 3, default: 'A man, a plan, a canal: Panama', info: 'The word, phrase or number to test.' },
    { id: 'ignoreCase', label: 'Ignore case', type: 'toggle', default: true, info: 'On: A and a count as the same letter.' },
    { id: 'ignoreSpaces', label: 'Ignore spaces', type: 'toggle', default: true, info: 'On: spaces and line breaks are removed before checking.' },
    { id: 'ignorePunct', label: 'Ignore punctuation', type: 'toggle', default: true, info: 'On: everything except letters, digits and spaces is removed before checking.' },
  ],
  outputs: [
    { id: 'result', label: 'Palindrome?', format: 'text', primary: true, info: 'Yes if the cleaned text reads the same forwards and backwards.' },
    { id: 'cleaned', label: 'Cleaned text', format: 'code', info: 'The text after the ignore settings were applied. This is what is compared.' },
    { id: 'reversed', label: 'Reversed', format: 'code', info: 'The cleaned text read backwards. It matches the cleaned text exactly for a palindrome.' },
    { id: 'length', label: 'Characters compared', format: 'integer', info: 'The number of letters and digits left after cleaning.' },
  ],
  compute: (v) => {
    let s = str(v.text);
    if (!s.trim()) return { result: null };
    if (on(v.ignoreCase)) s = s.toLowerCase();
    if (on(v.ignorePunct)) s = s.replace(/[^\p{L}\p{N}\s]/gu, '');
    if (on(v.ignoreSpaces)) s = s.replace(/\s+/g, '');
    else s = s.trim().replace(/\s+/g, ' ');
    const g = graphemes(s);
    if (g.length === 0) return { result: null, error: 'Nothing is left to compare after ignoring spaces and punctuation.' };
    const rev = [...g].reverse();
    const reversed = rev.join('');
    const yes = reversed === s;
    const pairs = Math.ceil(g.length / 2);
    let match = 0;
    for (let i = 0; i < pairs; i++) if (g[i] === rev[i]) match++;
    return {
      result: yes ? 'Yes' : 'No',
      cleaned: s,
      reversed,
      length: g.length,
      tone: yes ? 'good' : 'bad',
      badge: yes ? 'Palindrome' : 'Not a palindrome',
      note: yes ? 'It reads the same forwards and backwards.' : 'It does not read the same backwards.',
      chart: charts({
        type: 'donut',
        title: 'Mirrored positions (first half against last half)',
        slices: [{ label: 'Match', value: match }, { label: 'Different', value: pairs - match }],
        format: { format: 'integer' },
        centerLabel: 'positions',
        centerValue: String(pairs),
      }),
    };
  },
  content: {
    body: [
      'A palindrome reads the same forwards and backwards: racecar, level, 12321. Phrases can be palindromes too once spaces, punctuation and capitals are ignored, as in "A man, a plan, a canal: Panama".',
      'Type your text and choose what to ignore. The tool cleans the text, reverses it and compares the two. It shows the cleaned text, its reverse and how many characters were compared, so you can see where a near-miss goes wrong.',
      'Accented letters are treated as they are written, so "é" and "e" are different. Everything runs in your browser.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['"A man, a plan, a canal: Panama" cleans to amanaplanacanalpanama, 21 letters, which reads the same both ways, so the answer is yes. Racecar is a yes too. Hello reversed is olleh, so it is a no.'],
      },
    ],
    faq: [
      { q: 'Is "A man, a plan, a canal: Panama" a palindrome?', a: 'Yes, once case, spaces and punctuation are ignored. It cleans to amanaplanacanalpanama (21 letters), which is the same reversed.' },
      { q: 'Is racecar a palindrome?', a: 'Yes. racecar reversed is racecar.' },
      { q: 'Is hello a palindrome?', a: 'No. Reversed it is olleh.' },
      { q: 'Does case matter?', a: 'Only if you turn Ignore case off. Then Racecar is not a palindrome, because R and r differ.' },
    ],
  },
  related: ['reverse-text', 'case-converter', 'character-counter'],
  examples: [
    // amanaplanacanalpanama: a-m-a-n-a-p-l-a-n-a-c-a-n-a-l-p-a-n-a-m-a = 21 letters.
    { values: { text: 'A man, a plan, a canal: Panama', ignoreCase: 'on', ignoreSpaces: 'on', ignorePunct: 'on' }, expect: { result: 'Yes', cleaned: 'amanaplanacanalpanama', length: 21 } },
    { values: { text: 'racecar', ignoreCase: 'on', ignoreSpaces: 'on', ignorePunct: 'on' }, expect: { result: 'Yes', length: 7 } },
    { values: { text: 'hello', ignoreCase: 'on', ignoreSpaces: 'on', ignorePunct: 'on' }, expect: { result: 'No', reversed: 'olleh' } },
    { values: { text: 'Racecar', ignoreCase: 'off', ignoreSpaces: 'on', ignorePunct: 'on' }, expect: { result: 'No', reversed: 'racecaR' } },
    { values: { text: 'Never odd or even', ignoreCase: 'on', ignoreSpaces: 'off', ignorePunct: 'on' }, expect: { result: 'No' } },
    { values: { text: 'Never odd or even', ignoreCase: 'on', ignoreSpaces: 'on', ignorePunct: 'on' }, expect: { result: 'Yes' } },
  ],
});
