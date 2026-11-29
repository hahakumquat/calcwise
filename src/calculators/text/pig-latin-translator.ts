import { defineCalculator } from '../../lib/types';
import { charts, str } from '../../lib/helpers/text';

const isVowel = (c: string, i: number) => 'aeiou'.includes(c) || (c === 'y' && i > 0);

interface Result { out: string; rule: string; kind: 'vowel' | 'consonant' | 'skipped' }

function convert(word: string, vowelEnd: string): Result {
  const lower = word.toLowerCase();
  if (!/^[a-z]+(?:['’][a-z]+)*$/.test(lower)) return { out: word, rule: 'left as is (not plain letters)', kind: 'skipped' };
  let cut = 0;
  while (cut < lower.length && !isVowel(lower[cut], cut)) {
    if (lower[cut] === 'q' && lower[cut + 1] === 'u') cut++;
    cut++;
  }
  let res: string;
  let rule: string;
  let kind: Result['kind'];
  if (cut === 0) {
    res = lower + vowelEnd;
    rule = `starts with a vowel, add "${vowelEnd}"`;
    kind = 'vowel';
  } else if (cut >= lower.length) {
    res = lower + 'ay';
    rule = 'no vowel, add "ay"';
    kind = 'consonant';
  } else {
    res = lower.slice(cut) + lower.slice(0, cut) + 'ay';
    rule = `move "${lower.slice(0, cut)}" to the end, add "ay"`;
    kind = 'consonant';
  }
  const letters = word.replace(/[^A-Za-z]/g, '');
  if (letters.length > 1 && letters === letters.toUpperCase()) res = res.toUpperCase();
  else if (word[0] !== word[0].toLowerCase()) res = res[0].toUpperCase() + res.slice(1);
  return { out: res, rule, kind };
}

export default defineCalculator({
  slug: 'pig-latin-translator',
  title: 'Pig Latin Translator',
  category: 'text',
  description: 'Translate English into Pig Latin and see the rule applied to each word. Capitals and punctuation are kept, and you can pick the vowel ending.',
  keywords: ['pig latin translator', 'english to pig latin', 'pig latin converter', 'how to speak pig latin', 'pig latin rules'],
  updated: '2026-11-29',
  layout: 'wide',
  inputs: [
    { id: 'text', label: 'English text', type: 'textarea', rows: 4, default: 'Hello world, this is pig latin', info: 'The text to translate. Words are translated one by one; punctuation and line breaks stay where they are.' },
    {
      id: 'ending', label: 'Ending for vowel words', type: 'select', default: 'way', segmented: true,
      options: [{ value: 'way', label: 'way' }, { value: 'yay', label: 'yay' }, { value: 'ay', label: 'ay' }],
      info: 'Words that start with a vowel get this ending. "way" is the most common; some versions use "yay" or "ay".',
    },
  ],
  outputs: [
    { id: 'result', label: 'Pig Latin', format: 'code', primary: true, info: 'Your text in Pig Latin, ready to copy.' },
    { id: 'rules', label: 'Rule used for each word', format: 'code', info: 'One line per word showing which rule changed it.' },
    { id: 'words', label: 'Words translated', format: 'integer', info: 'How many words were changed into Pig Latin.' },
  ],
  compute: (v) => {
    const text = str(v.text);
    if (!text.trim()) return { result: null };
    const ending = ['way', 'yay', 'ay'].includes(str(v.ending)) ? str(v.ending) : 'way';
    const lines: string[] = [];
    const counts = { vowel: 0, consonant: 0, skipped: 0 };
    const result = text.replace(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu, (w) => {
      const r = convert(w, ending);
      counts[r.kind]++;
      lines.push(`${w} → ${r.out}: ${r.rule}`);
      return r.out;
    });
    const words = counts.vowel + counts.consonant;
    return {
      result,
      rules: lines.join('\n'),
      words,
      tone: 'good',
      badge: `${words} word${words === 1 ? '' : 's'} translated`,
      note: 'Pig Latin rules vary. This tool moves the leading consonants (treating "qu" as one unit and y after the first letter as a vowel), then adds "ay".',
      chart: charts({
        type: 'donut',
        title: 'Words by rule',
        slices: [
          { label: 'Start with a vowel', value: counts.vowel },
          { label: 'Start with consonants', value: counts.consonant },
          { label: 'Left as is', value: counts.skipped },
        ],
        format: { format: 'integer' },
        centerLabel: 'words',
        centerValue: String(lines.length),
      }),
    };
  },
  content: {
    body: [
      'Pig Latin is a playful word game. For a word that starts with a consonant, move the leading consonants to the end and add "ay": hello becomes ellohay and string becomes ingstray. For a word that starts with a vowel, add "way": apple becomes appleway.',
      'This translator keeps capital letters, ALL CAPS words and punctuation in place. Words with digits or letters outside A to Z are left as they are. It treats "qu" as a unit (quiet becomes ietquay) and y as a vowel when it is not the first letter (my becomes ymay).',
      'There is no single official version. Some speakers use "yay" or plain "ay" for vowel words, so the ending is editable. The rule used for each word is listed under the result.',
    ],
    faq: [
      { q: 'What is hello in Pig Latin?', a: 'ellohay. Move the leading h to the end and add ay.' },
      { q: 'What is apple in Pig Latin?', a: 'appleway with the default ending. Words starting with a vowel get "way" added, or "yay" or "ay" if you choose one of those.' },
      { q: 'What is string in Pig Latin?', a: 'ingstray. The whole cluster str moves to the end before ay.' },
      { q: 'Does it keep punctuation and capitals?', a: 'Yes. Hello, World! becomes Ellohay, Orldway! and an ALL CAPS word stays in capitals.' },
    ],
  },
  related: ['reverse-text', 'case-converter', 'caesar-cipher'],
  examples: [
    { values: { text: 'hello', ending: 'way' }, expect: { result: 'ellohay', words: 1 } },
    { values: { text: 'apple', ending: 'way' }, expect: { result: 'appleway' } },
    { values: { text: 'string', ending: 'way' }, expect: { result: 'ingstray' } },
    { values: { text: 'Hello, World!', ending: 'way' }, expect: { result: 'Ellohay, Orldway!', words: 2 } },
    { values: { text: 'APPLE quiet', ending: 'yay' }, expect: { result: 'APPLEYAY ietquay' } },
    { values: { text: 'my 2nd', ending: 'ay' }, expect: { result: 'ymay 2nd', words: 1 } },
  ],
});
