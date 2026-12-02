import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const commas = (b: bigint) => b.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export default defineCalculator({
  slug: 'integer-partitions',
  title: 'Integer Partitions Calculator p(n)',
  category: 'math',
  description: 'Count the partitions p(n) of a whole number up to 200, and the partitions into distinct parts q(n), with a chart of how fast both grow.',
  keywords: ['integer partitions calculator', 'partition function p(n)', 'number of partitions of n', 'partitions into distinct parts', 'partition numbers', 'ways to write a number as a sum'],
  updated: '2026-12-02',
  inputs: [
    { id: 'n', label: 'n', type: 'number', default: 10, min: 0, max: 200, step: 1, info: 'A whole number from 0 to 200. The calculator counts the ways to write n as a sum of positive whole numbers, ignoring order.' },
  ],
  outputs: [
    { id: 'p', label: 'p(n), number of partitions', format: 'text', primary: true, info: 'The number of ways to write n as a sum of positive whole numbers when the order does not matter.' },
    { id: 'q', label: 'q(n), distinct parts', format: 'text', info: 'The number of partitions of n in which every part is different.' },
    { id: 'ratio', label: 'q(n) as a share of p(n)', format: 'percent', precision: 2, info: 'What fraction of all partitions use only distinct parts.' },
  ],
  compute: (v) => {
    const n = num(v.n);
    if (n === null) return { p: null };
    if (!Number.isInteger(n) || n < 0 || n > 200) return { p: null, error: 'Enter a whole number from 0 to 200.' };
    const N = n;
    const p: bigint[] = new Array(N + 1).fill(0n);
    const q: bigint[] = new Array(N + 1).fill(0n);
    p[0] = 1n;
    q[0] = 1n;
    for (let k = 1; k <= N; k++) {
      for (let i = k; i <= N; i++) p[i] += p[i - k]; // unlimited use of part k
      for (let i = N; i >= k; i--) q[i] += q[i - k]; // part k used at most once
    }
    const pn = p[N], qn = q[N];
    const ratio = Number((qn * 1000000n) / pn) / 1000000;
    const xs: number[] = [];
    const py: number[] = [];
    const qy: number[] = [];
    for (let k = 0; k <= N; k++) {
      xs.push(k);
      py.push(Number(p[k]));
      qy.push(Number(q[k]));
    }
    return {
      p: commas(pn), q: commas(qn), ratio,
      tone: 'ok',
      badge: `p(${n}) = ${commas(pn)}`,
      note: `There are ${commas(pn)} ways to write ${n} as a sum of positive whole numbers, and ${commas(qn)} of them use only distinct parts.`,
      chart: {
        type: 'line',
        title: 'Partitions of k, for k up to n',
        x: xs,
        xLabel: 'k',
        yLabel: 'Number of partitions',
        series: [{ name: 'p(k), all partitions', values: py }, { name: 'q(k), distinct parts', values: qy }],
      },
      steps: [
        `Start with p(0) = 1. For each part size k = 1 to ${n}, update p(i) = p(i) + p(i − k) for i from k up to ${n}, which allows part k to be used any number of times.`,
        `For q, do the same but run i from ${n} down to k, which uses each part size at most once.`,
        `p(${n}) = ${commas(pn)}`,
        `q(${n}) = ${commas(qn)}`,
      ],
    };
  },
  content: {
    formula: ['p(n) = number of ways to write n as an unordered sum of positive integers', 'Dynamic programming: for each part size k, p(i) += p(i − k) for i = k … n', 'q(n) = partitions into distinct parts (each part size used at most once)'],
    body: [
      'A partition of n is a way of writing n as a sum of positive whole numbers where the order does not matter. For example 4 can be written as 4, 3+1, 2+2, 2+1+1 and 1+1+1+1, so p(4) = 5. By convention p(0) = 1.',
      'The calculator builds the counts with dynamic programming: it processes each possible part size in turn and adds up the ways to make every total. The numbers grow quickly, so it uses exact big-integer arithmetic and is exact for n up to 200.',
      'It also counts q(n), the partitions into distinct parts, such as 10 = 6+4 = 7+3 = 9+1 and so on. A classic theorem of Euler says q(n) equals the number of partitions of n into odd parts.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'The partitions of 5 are 5, 4+1, 3+2, 3+1+1, 2+2+1, 2+1+1+1 and 1+1+1+1+1, so p(5) = 7. Those with all parts different are 5, 4+1 and 3+2, so q(5) = 3. For n = 10 there are p(10) = 42 partitions, of which q(10) = 10 use distinct parts.',
        ],
      },
    ],
    faq: [
      { q: 'What is p(10)?', a: '42. There are 42 ways to write 10 as a sum of positive whole numbers when the order does not matter.' },
      { q: 'What is p(5)?', a: '7. The partitions are 5, 4+1, 3+2, 3+1+1, 2+2+1, 2+1+1+1 and 1+1+1+1+1.' },
      { q: 'What is q(10)?', a: '10. These are the partitions of 10 into distinct parts: 10, 9+1, 8+2, 7+3, 6+4, 7+2+1, 6+3+1, 5+4+1, 5+3+2 and 4+3+2+1.' },
      { q: 'What is p(100)?', a: '190,569,292. The calculator is exact up to n = 200, where p(200) = 3,972,999,029,388.' },
      { q: 'Does order matter?', a: 'No. 3+1 and 1+3 count as the same partition. If order mattered you would be counting compositions, of which there are 2^(n−1).' },
    ],
    sources: [
      { label: 'Partition (number theory) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Partition_(number_theory)' },
      { label: 'Partition function (number theory) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Partition_function_(number_theory)' },
      { label: 'OEIS A000041: number of partitions of n', url: 'https://oeis.org/A000041' },
    ],
  },
  related: ['sum-of-divisors', 'number-of-divisors', 'fibonacci', 'factorial-calculator'],
  examples: [
    // p(10) = 42, q(10) = 10 (OEIS A000041, A000009); 10/42 = .238095
    { values: { n: 10 }, expect: { p: '42', q: '10', ratio: 0.238095 }, tolerance: 1e-5 },
    // p(5) = 7, q(5) = 3 (5, 4+1, 3+2)
    { values: { n: 5 }, expect: { p: '7', q: '3' } },
    { values: { n: 0 }, expect: { p: '1', q: '1' } },
    // p(100) = 190569292, q(100) = 444793 (OEIS)
    { values: { n: 100 }, expect: { p: '190,569,292', q: '444,793' } },
    // p(200) = 3972999029388 (OEIS A000041)
    { values: { n: 200 }, expect: { p: '3,972,999,029,388', q: '487,067,746' } },
  ],
});
