import { defineCalculator } from '../../lib/types';
import { charts, str } from '../../lib/helpers/text';

const words = (s: string) => s.toLowerCase().match(/\p{L}+/gu) ?? [];

export default defineCalculator({
  slug: 'keyword-density',
  title: 'Keyword Density Calculator',
  category: 'text',
  description: 'Paste a text and a keyword or phrase to see how many times it appears and what share of all words it makes up, as a percentage.',
  keywords: ['keyword density calculator', 'keyword density checker', 'keyword frequency', 'seo keyword density', 'phrase density', 'word density'],
  updated: '2026-12-09',
  layout: 'wide',
  inputs: [
    { id: 'text', label: 'Text', type: 'textarea', default: 'the cat and the dog and the bird', info: 'Paste the page copy or article to check. Words are runs of letters; digits and punctuation split words.' },
    { id: 'keyword', label: 'Keyword or phrase', type: 'text', default: 'the', info: 'One word or a short phrase. Case is ignored.' },
  ],
  outputs: [
    { id: 'density', label: 'Keyword density', format: 'percent', precision: 2, primary: true, info: 'Occurrences × words in the phrase ÷ total words × 100.' },
    { id: 'count', label: 'Occurrences', format: 'integer', info: 'Non-overlapping matches of the whole keyword or phrase.' },
    { id: 'total', label: 'Total words', format: 'integer', info: 'Every word in the text, counting repeats.' },
    { id: 'phraseWords', label: 'Words in the keyword', format: 'integer', info: 'A phrase of 2 words counts each match as 2 words of the text.' },
  ],
  compute: (v) => {
    const toks = words(str(v.text));
    const kw = words(str(v.keyword));
    if (toks.length === 0) return { density: null, note: 'Enter some text containing words.' };
    if (toks.length > 100000) return { density: null, error: 'Use at most 100,000 words.' };
    if (kw.length === 0) return { density: null, note: 'Enter a keyword or phrase.' };
    let count = 0;
    for (let i = 0; i + kw.length <= toks.length; ) {
      if (kw.every((w, j) => toks[i + j] === w)) { count++; i += kw.length; } else i++;
    }
    const density = ((count * kw.length) / toks.length) * 100;
    const freq = new Map<string, number>();
    for (const t of toks) freq.set(t, (freq.get(t) ?? 0) + 1);
    const top = [...freq.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 8);
    return {
      density,
      count,
      total: toks.length,
      phraseWords: kw.length,
      note: count === 0 ? 'The keyword does not appear in the text.' : 'There is no official ideal density. Write for readers first; a keyword repeated unnaturally reads badly.',
      chart: charts({
        type: 'bar',
        title: 'Most frequent words',
        categories: top.map((e) => e[0]),
        series: [{ name: 'Uses', values: top.map((e) => e[1]) }],
        format: { format: 'integer' },
        horizontal: true,
      }),
    };
  },
  content: {
    formula: ['density = occurrences × words in keyword ÷ total words × 100'],
    body: [
      'Keyword density is the share of a text taken up by one word or phrase. Count how often the keyword appears, multiply by the number of words in it, divide by the total number of words and multiply by 100.',
      'Matching ignores capitalisation and punctuation, and a word is a run of letters, so "Cat," and "cat" match. A phrase must appear in order and as whole words. Matches do not overlap.',
      'Search engines do not publish a target density, and Google has said it does not use a fixed one. Treat the number as a quick check for accidental stuffing or for a topic that never gets named. Everything runs in your browser.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          '"the cat and the dog and the bird" has 8 words and the appears 3 times. Density = 3 × 1 ÷ 8 × 100 = 37.5%. For the phrase "red apple" in "red apple red apple pie", 2 matches × 2 words ÷ 5 words × 100 = 80%.',
        ],
      },
    ],
    faq: [
      { q: 'What is the keyword density of "the" in "the cat and the dog and the bird"?', a: 'The appears 3 times in 8 words, so 3 ÷ 8 × 100 = 37.5%.' },
      { q: 'What is a good keyword density?', a: 'There is no official figure. Search engines do not set one, so write naturally and use the number only to spot obvious overuse.' },
      { q: 'How are phrases counted?', a: 'Each match counts as every word in the phrase, so "red apple" twice in a 5-word text is 4 ÷ 5 = 80%.' },
      { q: 'Does capitalisation or punctuation matter?', a: 'No. Matching is case-insensitive and punctuation splits words.' },
      { q: 'Is my text uploaded?', a: 'No. Everything is computed in your browser.' },
    ],
    sources: [
      { label: 'Keyword density (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Keyword_density' },
    ],
  },
  related: ['word-frequency', 'word-counter', 'type-token-ratio'],
  examples: [
    // the x3 in 8 words = 37.5%
    { values: { text: 'the cat and the dog and the bird', keyword: 'the' }, expect: { density: 37.5, count: 3, total: 8, phraseWords: 1 } },
    // red apple x2 (2 words each) in 5 words = 4/5 = 80%
    { values: { text: 'Red apple, red apple pie', keyword: 'Red Apple' }, expect: { density: 80, count: 2, total: 5, phraseWords: 2 } },
    // 1 of 4 words = 25%
    { values: { text: 'one two three four', keyword: 'two' }, expect: { density: 25, count: 1 } },
  ],
});
