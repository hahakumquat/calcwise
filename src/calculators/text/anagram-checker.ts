import { defineCalculator } from '../../lib/types';
import { charts, on, str } from '../../lib/helpers/text';

/** Distinct arrangements n! / (c1! c2! ...), exact via BigInt. */
function arrangements(counts: number[]): bigint {
  const n = counts.reduce((a, b) => a + b, 0);
  let total = 1n;
  for (let i = 2; i <= n; i++) total *= BigInt(i);
  for (const c of counts) for (let i = 2; i <= c; i++) total /= BigInt(i);
  return total;
}

function fmtBig(x: bigint, letters: number): string {
  const s = x.toString();
  if (letters <= 20) return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${s[0]}.${s.slice(1, 4)} × 10^${s.length - 1}`;
}

function tally(s: string): Map<string, number> {
  const m = new Map<string, number>();
  for (const ch of s) m.set(ch, (m.get(ch) ?? 0) + 1);
  return m;
}

function clean(s: string, ignore: boolean): string {
  if (ignore) return s.toLowerCase().replace(/[^a-z]/g, '');
  return s;
}

export default defineCalculator({
  slug: 'anagram-checker',
  title: 'Anagram Checker',
  category: 'text',
  description: 'Check whether two words or phrases are anagrams, see the letters that differ if they are not, and count the distinct ways the letters can be arranged.',
  keywords: ['anagram checker', 'are these anagrams', 'anagram tester', 'anagram checker two words', 'letter arrangements', 'scrabble anagram'],
  updated: '2026-11-29',
  layout: 'wide',
  inputs: [
    { id: 'a', label: 'Word or phrase A', type: 'text', default: 'Listen', info: 'The first word or phrase.' },
    { id: 'b', label: 'Word or phrase B', type: 'text', default: 'Silent', info: 'The second word or phrase to compare with A.' },
    { id: 'ignore', label: 'Ignore case, spaces and punctuation', type: 'toggle', default: true, info: 'On: only the letters a to z are compared, so "Dormitory" and "Dirty room" match. Off: every character, including spaces and capitals, must match.' },
  ],
  outputs: [
    { id: 'result', label: 'Anagrams?', format: 'text', primary: true, info: 'Yes if both texts use exactly the same letters the same number of times.' },
    { id: 'lettersA', label: 'Letters in A', format: 'integer', info: 'Characters of A that are compared after cleaning.' },
    { id: 'lettersB', label: 'Letters in B', format: 'integer', info: 'Characters of B that are compared after cleaning.' },
    { id: 'sortedA', label: 'A sorted', format: 'code', info: 'The letters of A in alphabetical order. Anagrams have identical sorted strings.' },
    { id: 'sortedB', label: 'B sorted', format: 'code', info: 'The letters of B in alphabetical order.' },
    { id: 'onlyA', label: 'Letters only in A', format: 'text', info: 'Letters A has more of than B (with repeats). Empty for anagrams.' },
    { id: 'onlyB', label: 'Letters only in B', format: 'text', info: 'Letters B has more of than A (with repeats). Empty for anagrams.' },
    { id: 'arrangementsA', label: 'Distinct arrangements of A', format: 'text', info: 'n! divided by the factorial of each repeated letter count. Above 20 letters it is shown in scientific notation.' },
  ],
  compute: (v) => {
    const ignore = on(v.ignore);
    const a = clean(str(v.a), ignore);
    const b = clean(str(v.b), ignore);
    if (!a || !b) return { result: null, note: 'Enter a word or phrase in both boxes.' };
    if (a.length > 500 || b.length > 500) return { result: null, error: 'Use at most 500 characters in each box.' };
    const ca = tally(a);
    const cb = tally(b);
    const diff = (x: Map<string, number>, y: Map<string, number>) => {
      let out = '';
      for (const k of [...x.keys()].sort()) {
        const d = (x.get(k) ?? 0) - (y.get(k) ?? 0);
        if (d > 0) out += k.repeat(d);
      }
      return out;
    };
    const onlyA = diff(ca, cb);
    const onlyB = diff(cb, ca);
    const yes = onlyA === '' && onlyB === '';
    const sortedA = [...a].sort().join('');
    const sortedB = [...b].sort().join('');
    const arr = arrangements([...ca.values()]);
    const shared = a.length - onlyA.length;
    return {
      result: yes ? 'Yes' : 'No',
      lettersA: a.length,
      lettersB: b.length,
      sortedA,
      sortedB,
      onlyA: yes ? 'None' : onlyA || 'None',
      onlyB: yes ? 'None' : onlyB || 'None',
      arrangementsA: fmtBig(arr, a.length),
      tone: yes ? 'good' : 'bad',
      badge: yes ? 'Anagrams' : 'Not anagrams',
      note: yes ? (a === b ? 'The two texts are identical, which counts as a trivial anagram.' : 'Both use exactly the same letters.') : `A has ${onlyA.length} letter(s) B lacks and B has ${onlyB.length} letter(s) A lacks.`,
      chart: charts({
        type: 'donut',
        title: 'Letters of A that B also has',
        slices: [{ label: 'Shared', value: shared }, { label: 'Only in A', value: onlyA.length }],
        format: { format: 'integer' },
        centerLabel: 'of A shared',
        centerValue: `${shared}/${a.length}`,
      }),
    };
  },
  content: {
    formula: ['Anagram if sorted letters of A = sorted letters of B', 'Distinct arrangements = n! ÷ (c₁! × c₂! × …)'],
    body: [
      'Two words or phrases are anagrams when they use exactly the same letters the same number of times, just in a different order: listen and silent, dormitory and dirty room.',
      'The checker keeps only the letters a to z (unless you turn the setting off), sorts each side alphabetically and compares the two sorted strings. If they differ, it lists the letters that are only in A and only in B so you can see how close the pair is.',
      'It also counts the distinct ways the letters of A can be arranged: n factorial, divided by the factorial of each repeated letter count so that identical letters are not double counted. Accented letters are not converted, so "é" is dropped when ignoring punctuation. Everything runs in your browser.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          'Listen and Silent both sort to eilnst, so they are anagrams. All 6 letters are different, so there are 6! = 720 arrangements. Dormitory and Dirty room have 9 letters each and match too.',
          'Apple and Maple are not anagrams: Apple has an extra p and Maple has an extra m. Apple alone has 5 letters with p repeated twice, so 5! ÷ 2! = 60 distinct arrangements.',
        ],
      },
    ],
    faq: [
      { q: 'Are listen and silent anagrams?', a: 'Yes. Both sort to eilnst. The 6 distinct letters can be arranged 6! = 720 ways.' },
      { q: 'Are dormitory and dirty room anagrams?', a: 'Yes, once the space is ignored. Both have the same 9 letters.' },
      { q: 'Are apple and maple anagrams?', a: 'No. Apple has an extra p and maple has an extra m.' },
      { q: 'How many arrangements does apple have?', a: '5! ÷ 2! = 60, because the letter p appears twice.' },
      { q: 'Does case or punctuation matter?', a: 'Not by default. Turn off the ignore setting to require every character, including spaces and capitals, to match.' },
    ],
  },
  related: ['palindrome-checker', 'word-frequency', 'reverse-text', 'writing-goal-pace'],
  examples: [
    // listen / silent: both sort to eilnst; 6 distinct letters, 6! = 720
    { values: { a: 'Listen', b: 'Silent', ignore: 'on' }, expect: { result: 'Yes', lettersA: 6, sortedA: 'eilnst', sortedB: 'eilnst', arrangementsA: '720' } },
    // dormitory / dirty room: 9 letters each
    { values: { a: 'Dormitory', b: 'Dirty room', ignore: 'on' }, expect: { result: 'Yes', lettersA: 9, lettersB: 9 } },
    // apple has extra p, maple has extra m
    { values: { a: 'Apple', b: 'Maple', ignore: 'on' }, expect: { result: 'No', onlyA: 'p', onlyB: 'm' } },
    // apple: 5!/2! = 60
    { values: { a: 'Apple', b: 'Apple', ignore: 'on' }, expect: { result: 'Yes', arrangementsA: '60' } },
    // ignore off: capital L differs from l
    { values: { a: 'Listen', b: 'silent', ignore: 'off' }, expect: { result: 'No' } },
  ],
});
