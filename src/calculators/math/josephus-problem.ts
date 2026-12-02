import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

/** 1-based survivor position: J(1) = 0, J(i) = (J(i-1) + k) mod i. */
const survivor = (n: number, k: number) => {
  let j = 0;
  for (let i = 2; i <= n; i++) j = (j + k) % i;
  return j + 1;
};

export default defineCalculator({
  slug: 'josephus-problem',
  title: 'Josephus Problem Calculator',
  category: 'math',
  description: 'Find the safe spot in the Josephus problem: n people in a circle, every kth person is out. Shows the survivor and the elimination order.',
  keywords: ['josephus problem calculator', 'josephus permutation', 'last survivor in a circle', 'elimination game safe position', 'counting out game'],
  updated: '2026-12-02',
  inputs: [
    { id: 'n', label: 'People in the circle', type: 'number', default: 7, min: 1, max: 100000, step: 1, info: 'How many people stand in the circle, numbered 1 to n in order.' },
    { id: 'k', label: 'Count (every kth is out)', type: 'number', default: 3, min: 1, max: 1000, step: 1, info: 'Counting starts at person 1; the kth person counted is eliminated, then counting resumes from the next person.' },
  ],
  outputs: [
    { id: 'survivor', label: 'Safe position (last one left)', format: 'integer', primary: true, info: 'The starting number of the person who is never eliminated.' },
    { id: 'first', label: 'First person out', format: 'integer', info: 'The person eliminated on the first count: k mod n, or n if that is 0.' },
    { id: 'order', label: 'Elimination order', format: 'text', info: 'Who goes out first, second and so on. Shown for up to 40 people; longer circles are cut off.' },
  ],
  compute: (v) => {
    const n = num(v.n), k = num(v.k);
    if (n === null || k === null) return { survivor: null };
    if (!Number.isInteger(n) || !Number.isInteger(k) || n < 1 || k < 1 || n > 100000 || k > 1000) return { survivor: null, error: 'Use whole numbers: 1 to 100,000 people and a count from 1 to 1,000.' };
    const s = survivor(n, k);
    const first = k % n === 0 ? n : k % n;
    let order = 'Only one person: they survive.';
    if (n > 1 && n <= 40) {
      const a = Array.from({ length: n }, (_, i) => i + 1);
      const out: number[] = [];
      let i = 0;
      while (a.length > 1) {
        i = (i + k - 1) % a.length;
        out.push(a.splice(i, 1)[0]);
      }
      order = `${out.join(', ')}; survivor ${a[0]}`;
    } else if (n > 40) order = 'Too many people to list; see the safe position.';
    const upTo = Math.min(n, 20);
    const cats = Array.from({ length: upTo }, (_, i) => String(i + 1));
    return {
      survivor: s, first, order,
      tone: 'ok',
      badge: `Stand at position ${s}`,
      note: k === 2 ? `For k = 2 there is a shortcut: 2 × (n − 2^⌊log₂ n⌋) + 1 = ${s}.` : undefined,
      chart: {
        type: 'bar',
        title: `Safe position for 1 to ${upTo} people (count ${k})`,
        categories: cats,
        series: [{ name: 'Safe position', values: Array.from({ length: upTo }, (_, i) => survivor(i + 1, k)) }],
        format: { format: 'integer' },
        highlight: n <= 20 ? n - 1 : undefined,
      },
      steps: [
        'Safe position J(1) = 0 (counting from 0); for i = 2 to n: J(i) = (J(i − 1) + k) mod i',
        `After n = ${n}: J = ${s - 1}, so the safe position is ${s - 1} + 1 = ${s}`,
      ],
    };
  },
  content: {
    formula: ['J(1) = 0; J(i) = (J(i − 1) + k) mod i', 'Safe position = J(n) + 1', 'For k = 2: safe position = 2 × (n − 2^⌊log₂ n⌋) + 1'],
    body: [
      'In the Josephus problem, n people stand in a circle and every kth person is eliminated, going round until one is left. The question is where to stand to be that last person. The story attributes it to the historian Josephus, who is said to have escaped a death pact this way.',
      'You do not have to play out the whole game. The recurrence above gives the safe position directly, and it needs only n steps, so even a circle of 100,000 is instant. Positions are numbered 1 to n starting from where counting begins.',
      'When k is 2 there is a neat pattern: write n in binary and move the leading 1 to the end, or use 2 × (n − the largest power of 2 not above n) + 1.',
    ],
    faq: [
      { q: 'Where is the safe spot with 7 people and every 3rd out?', a: 'Position 4. People go out in the order 3, 6, 2, 7, 5, 1 and person 4 is left.' },
      { q: 'What about 41 people and every 3rd out?', a: 'The safe position is 31, the classic answer from the Josephus story (the second-to-last spot is 16).' },
      { q: 'What is the safe spot for 10 people when every 2nd is out?', a: 'Position 5. The shortcut gives 2 × (10 − 8) + 1 = 5, and the elimination order is 2, 4, 6, 8, 10, 3, 7, 1, 9.' },
      { q: 'What if k is 1?', a: 'Everyone is eliminated in order 1, 2, 3 and so on, so the last person, n, survives.' },
      { q: 'Where does counting start?', a: 'At person 1, who counts as "one". The kth person counted goes out, and counting restarts at the next person.' },
    ],
    sources: [
      { label: 'OEIS A006257: Josephus problem (every 2nd person eliminated)', url: 'https://oeis.org/A006257' },
      { label: 'Josephus problem (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Josephus_problem' },
    ],
  },
  related: ['modulo-calculator', 'permutation-combination', 'collatz-steps', 'secret-santa'],
  examples: [
    { values: { n: 7, k: 3 }, expect: { survivor: 4, first: 3, order: '3, 6, 2, 7, 5, 1; survivor 4' } },
    { values: { n: 41, k: 3 }, expect: { survivor: 31, first: 3 } },
    { values: { n: 10, k: 2 }, expect: { survivor: 5, first: 2, order: '2, 4, 6, 8, 10, 3, 7, 1, 9; survivor 5' } },
    { values: { n: 1, k: 5 }, expect: { survivor: 1 } },
  ],
});
