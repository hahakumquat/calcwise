import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const MAX_TERM = 40;
const SHOW = 300;

function next(s: string): string {
  let out = '';
  let i = 0;
  while (i < s.length) {
    let j = i;
    while (j < s.length && s[j] === s[i]) j++;
    out += `${j - i}${s[i]}`;
    i = j;
  }
  return out;
}
const clip = (s: string) => (s.length > SHOW ? `${s.slice(0, SHOW)}...` : s);

export default defineCalculator({
  slug: 'look-and-say-sequence',
  title: 'Look-and-Say Sequence Generator',
  category: 'math',
  description: 'Generate the look-and-say sequence (1, 11, 21, 1211, 111221...) from any digit seed. See any term, its length and the growth ratio near Conway\'s constant.',
  metaDescription: 'Generate the look-and-say sequence from any seed: 1, 11, 21, 1211, 111221, 312211. See term length and the growth ratio toward Conway\'s constant 1.3036.',
  updated: '2026-12-12',
  keywords: ['look and say sequence', 'look and say sequence generator', 'look and say next term', 'conway sequence', 'conway\'s constant', 'say what you see sequence'],
  inputs: [
    { id: 'seed', label: 'Seed (first term)', type: 'text', default: '1', placeholder: '1', info: 'Digits only, up to 20 of them. The classic sequence starts from 1.' },
    { id: 'term', label: 'Term number', type: 'number', default: 6, min: 1, max: MAX_TERM, step: 1, info: 'Which term to show, from 1 (the seed itself) to 40.' },
  ],
  outputs: [
    { id: 'result', label: 'Chosen term', format: 'code', primary: true, info: 'The term you asked for. Very long terms are cut after 300 digits.' },
    { id: 'length', label: 'Length (digits)', format: 'integer', info: 'How many digits the term has.' },
    { id: 'ratio', label: 'Length ÷ previous length', format: 'number', precision: 4, info: 'Growth from the previous term. For long runs it settles near Conway\'s constant, about 1.3036. Not defined for term 1.' },
    { id: 'gap', label: 'Gap from Conway\'s constant', format: 'number', precision: 4, info: 'The ratio minus 1.3035772690.' },
  ],
  compute: (v) => {
    const seedRaw = typeof v.seed === 'string' ? v.seed.trim() : '';
    const t = num(v.term);
    if (t === null) return { result: null, note: 'Enter a term number from 1 to 40.' };
    if (!Number.isInteger(t) || t < 1 || t > MAX_TERM) return { result: null, error: `Term number must be a whole number from 1 to ${MAX_TERM}.` };
    if (seedRaw === '') return { result: null, error: 'Enter a seed made of digits, such as 1.' };
    if (!/^[0-9]+$/.test(seedRaw)) return { result: null, error: 'The seed can only contain the digits 0 to 9.' };
    if (seedRaw.length > 20) return { result: null, error: 'The seed can have at most 20 digits.' };
    const terms: string[] = [seedRaw];
    for (let i = 1; i < t; i++) terms.push(next(terms[i - 1]));
    const cur = terms[t - 1];
    const ratio = t === 1 ? null : cur.length / terms[t - 2].length;
    const lens = terms.map((s) => s.length);
    const CONWAY = 1.303577269034;
    const shown = terms.slice(0, 8);
    return {
      result: clip(cur),
      length: cur.length,
      ratio,
      gap: ratio === null ? null : ratio - CONWAY,
      tone: 'ok',
      badge: `Term ${t}: ${cur.length} digit${cur.length === 1 ? '' : 's'}`,
      steps: [
        `First terms: ${shown.map(clip).join(', ')}${t > 8 ? ', ...' : ''}`,
        t >= 2 && terms[t - 2].length <= 40 ? `Term ${t - 1} read aloud: ${terms[t - 2].match(/(\d)\1*/g)!.map((r) => `${r.length} × ${r[0]}`).join(', ')}` : t >= 2 ? 'Each run of equal digits becomes its count, then the digit' : 'Term 1 is the seed',
        `Length of term ${t} = ${cur.length}${t >= 2 ? `; ${cur.length} ÷ ${terms[t - 2].length} = ${Number((cur.length / terms[t - 2].length).toFixed(4))}` : ''}`,
      ],
      chart: t >= 2 ? {
        type: 'line',
        title: 'Length of each term',
        x: lens.map((_, i) => i + 1),
        xLabel: 'term',
        yLabel: 'digits',
        series: [{ name: 'Length', values: lens }],
      } : undefined,
    };
  },
  content: {
    formula: ['Read the previous term as runs of equal digits', 'Write the count of each run, then the digit', 'Length ratio → λ ≈ 1.3035772690 (Conway\'s constant)'],
    body: [
      'The look-and-say sequence is built by describing the last term out loud. Start with 1. It is "one 1", so the next term is 11. That is "two 1s", so the next is 21. Then "one 2, one 1" gives 1211, then 111221, then 312211, which is term 6.',
      'To make each term, split the digits into runs of the same digit, then write the length of each run followed by the digit. The terms from seed 1 go 1, 11, 21, 1211, 111221, 312211, 13112221, 1113213211. Term 8 has 10 digits, and term 7 has 8, so the length grows by a factor of 1.25.',
      'John Conway showed that the lengths grow by a factor that settles near 1.3036, now called Conway\'s constant. From seed 1 the digits 1, 2 and 3 are the only ones that ever appear. This calculator accepts any digit seed of up to 20 digits and terms up to 40.',
    ],
    faq: [
      { q: 'What is the 6th term of the look-and-say sequence?', a: 'Starting from 1, term 6 is 312211. It has 6 digits, the same as term 5 (111221), so the length ratio is 1.' },
      { q: 'What is the 8th term?', a: 'Term 8 is 1113213211. It has 10 digits, and term 7 (13112221) has 8, so the ratio is 10 ÷ 8 = 1.25.' },
      { q: 'What is the next term after 1211?', a: '111221. Read 1211 as one 1, one 2, two 1s, and write 1 1, 1 2, 2 1.' },
      { q: 'What is Conway\'s constant?', a: 'It is about 1.3035772690, the number the length ratio approaches for long runs of terms. Early ratios jump around it, so term 6 shows 1 and term 8 shows 1.25.' },
      { q: 'Can I start from a different number?', a: 'Yes. Enter any seed of digits, up to 20. A seed of 22 stays at 22 forever, since "two 2s" is 22.' },
    ],
    sources: [{ label: 'OEIS A005150: Look and Say sequence', url: 'https://oeis.org/A005150' }],
  },
  related: ['fibonacci', 'lucas-numbers', 'collatz-steps'],
  examples: [
    // 1 -> 11 -> 21 -> 1211 -> 111221 -> 312211 ; 6 digits, previous 6 digits
    { values: { seed: '1', term: 6 }, expect: { result: '312211', length: 6, ratio: 1 }, tolerance: 0.0001 },
    // term 7 = 13112221 (8), term 8 = 1113213211 (10) ; 10/8 = 1.25
    { values: { seed: '1', term: 8 }, expect: { result: '1113213211', length: 10, ratio: 1.25 }, tolerance: 0.0001 },
    // 22 -> "two 2s" = 22
    { values: { seed: '22', term: 3 }, expect: { result: '22', length: 2, ratio: 1 }, tolerance: 0.0001 },
  ],
});
