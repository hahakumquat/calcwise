import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

/** Smallest k with 2^k - 1 >= n, which equals floor(log2 n) + 1. */
function binarySteps(n: number): number {
  let k = 0;
  while (2 ** k - 1 < n) k++;
  return k;
}

const group = (n: number) => n.toLocaleString('en-US');

export default defineCalculator({
  slug: 'binary-search-steps',
  title: 'Binary Search Steps vs Linear Search',
  category: 'developer',
  description: 'Count the worst-case steps binary search needs for a sorted list of n items, compare with linear search and see the speedup and the biggest list k steps cover.',
  keywords: ['binary search steps', 'binary search calculator', 'binary search vs linear search', 'log2 n steps', 'binary search worst case', 'how many comparisons binary search'],
  updated: '2026-11-29',
  inputs: [
    { id: 'n', label: 'Sorted items (n)', type: 'number', default: 1000000, min: 1, max: 1000000000000000, step: 1, info: 'How many items are in the sorted list. Must be a whole number of 1 or more.' },
    { id: 'pos', label: 'Target position (optional)', type: 'number', min: 1, step: 1, optional: true, info: 'Where the item you want sits in the list (1 is first). Used to show how many steps a linear scan needs for it.' },
  ],
  outputs: [
    { id: 'binary', label: 'Binary search, worst case', format: 'integer', suffix: 'steps', primary: true, info: 'floor(log2 n) + 1 comparisons at most, because each step halves the remaining items.' },
    { id: 'linearWorst', label: 'Linear search, worst case', format: 'integer', suffix: 'steps', info: 'Scanning from the start, the last item (or a miss) takes n steps.' },
    { id: 'linearAvg', label: 'Linear search, average on a hit', format: 'number', precision: 1, suffix: 'steps', info: '(n + 1) / 2 steps when the target is equally likely to be anywhere in the list.' },
    { id: 'speedup', label: 'Speedup (worst case)', format: 'number', precision: 1, suffix: '×', info: 'Linear worst case divided by binary worst case.' },
    { id: 'maxItems', label: 'Largest list these steps cover', format: 'integer', info: '2^k - 1 items can be searched in k binary steps, where k is the worst case above.' },
    { id: 'posSteps', label: 'Linear steps to your target', format: 'integer', info: 'Equal to the target position when scanning from the start. Blank if no position is entered.' },
  ],
  compute: (v) => {
    const n = num(v.n);
    const pos = num(v.pos);
    if (n === null) return { binary: null, note: 'Enter the number of items.' };
    if (!Number.isInteger(n) || n < 1) return { binary: null, error: 'Use a whole number of items, 1 or more.' };
    if (n > 1e15) return { binary: null, error: 'Use at most 1,000,000,000,000,000 items.' };
    if (pos !== null && (!Number.isInteger(pos) || pos < 1 || pos > n)) return { binary: null, error: 'The target position must be a whole number from 1 to n.' };
    const k = binarySteps(n);
    const lin = n;
    const avg = (n + 1) / 2;
    const sizes: number[] = [];
    for (let s = 10; s < n; s *= 10) sizes.push(s);
    sizes.push(n);
    return {
      binary: k,
      linearWorst: lin,
      linearAvg: avg,
      speedup: lin / k,
      maxItems: 2 ** k - 1,
      posSteps: pos,
      tone: 'good',
      badge: `${k} step${k === 1 ? '' : 's'} vs ${group(lin)}`,
      note: 'Binary search needs the list to be sorted first. Counts are comparisons in the worst case.',
      steps: [
        `Each step halves the list, so ${k} steps are enough: 2^${k} - 1 = ${group(2 ** k - 1)} items`,
        `Linear worst case = ${group(lin)}, average on a hit = (${group(n)} + 1) / 2 = ${group(avg)}`,
        `Speedup = ${group(lin)} / ${k} = ${group(+(lin / k).toFixed(1))}×`,
      ],
      chart: {
        type: 'bar',
        title: 'Worst-case binary search steps as the list grows',
        categories: sizes.map(group),
        series: [{ name: 'Binary steps', values: sizes.map(binarySteps) }],
        format: { format: 'integer' },
        highlight: sizes.length - 1,
      },
    };
  },
  content: {
    formula: ['Binary worst case = floor(log2 n) + 1', 'Largest n in k steps = 2^k - 1', 'Linear worst = n;  linear average on a hit = (n + 1) / 2'],
    body: [
      'Binary search looks at the middle item of a sorted list, then throws away the half that cannot contain the target and repeats. Each step halves what is left, so even a huge list takes only a handful of comparisons.',
      'The worst case is floor(log2 n) + 1 steps. Turned around, k steps can search any list of up to 2^k - 1 items. Linear search checks items one by one, so its worst case is n and its average on a successful search is (n + 1) / 2.',
      'The trade-off is that binary search needs sorted data (and random access). For a handful of items, or data you search once, a plain scan can still be the better choice. This tool counts comparisons, not clock time.',
    ],
    faq: [
      { q: 'How many steps to binary search 1,000,000 items?', a: 'At most 20, because floor(log2 1,000,000) = 19 and 19 + 1 = 20. A linear search needs up to 1,000,000 (500,000.5 on average), a 50,000 times speedup in the worst case.' },
      { q: 'How many steps for 1,000 items?', a: '10 steps, against 1,000 for linear search.' },
      { q: 'How many steps for a single item?', a: '1 step.' },
      { q: 'How big a list can 20 steps search?', a: '2^20 - 1 = 1,048,575 items.' },
      { q: 'Does the list have to be sorted?', a: 'Yes. Binary search only works on sorted data.' },
    ],
  },
  related: ['amdahls-law', 'password-crack-time', 'number-base-converter'],
  examples: [
    // floor(log2 1,000,000) = 19, so 20; 2^20 - 1 = 1,048,575; avg (1,000,000 + 1)/2 = 500,000.5; speedup 1,000,000 / 20 = 50,000
    { values: { n: 1000000 }, expect: { binary: 20, linearWorst: 1000000, linearAvg: 500000.5, speedup: 50000, maxItems: 1048575 } },
    // 2^9 - 1 = 511 < 1000 <= 1023: 10 steps; speedup 100
    { values: { n: 1000, pos: 250 }, expect: { binary: 10, speedup: 100, posSteps: 250 } },
    { values: { n: 1 }, expect: { binary: 1, linearAvg: 1, speedup: 1, maxItems: 1 } },
  ],
});
