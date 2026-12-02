import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

/** Approximate Bloom filter false positive rate: p = (1 - e^(-k n / m))^k. */
const fpr = (n: number, m: number, k: number) => Math.pow(1 - Math.exp((-k * n) / m), k);

export default defineCalculator({
  slug: 'bloom-filter-false-positive',
  title: 'Bloom Filter False Positive Rate Calculator',
  category: 'developer',
  description: 'Estimate a Bloom filter false positive rate from items, bits and hash functions, and find the best number of hashes and memory needed, with a chart.',
  keywords: ['bloom filter calculator', 'bloom filter false positive rate', 'bloom filter size', 'optimal number of hash functions', 'bloom filter bits per element', 'bloom filter formula'],
  updated: '2026-12-02',
  inputs: [
    { id: 'n', label: 'Items inserted (n)', type: 'number', default: 1000000, min: 1, max: 1e10, step: 1, info: 'How many distinct items you expect to add to the filter.' },
    { id: 'm', label: 'Filter size (m)', type: 'number', suffix: 'bits', default: 10000000, min: 1, max: 1e12, step: 1, info: 'Total bits in the filter. 8 bits make a byte, so 10,000,000 bits is about 1.19 MiB.' },
    { id: 'k', label: 'Hash functions (k)', type: 'number', default: 7, min: 1, max: 64, step: 1, info: 'How many bit positions each item sets and checks. Whole number.' },
  ],
  outputs: [
    { id: 'fpr', label: 'False positive rate', format: 'percent', precision: 4, primary: true, info: '(1 − e^(−k·n/m))^k. The chance that an item never added still looks present. Approximation that assumes ideal, independent hashes.' },
    { id: 'fill', label: 'Share of bits set to 1', format: 'percent', precision: 2, info: '1 − e^(−k·n/m). A filter at half full (50%) is where the false positive rate is lowest for its size.' },
    { id: 'bpi', label: 'Bits per item', format: 'number', precision: 3, suffix: 'bits', info: 'Filter size divided by items, m ÷ n. More bits per item means a lower false positive rate.' },
    { id: 'kopt', label: 'Best number of hashes', format: 'integer', info: 'Rounded (m ÷ n) × ln 2, at least 1. This minimises the false positive rate for the given m and n.' },
    { id: 'mib', label: 'Memory', format: 'number', precision: 3, suffix: 'MiB', info: 'm ÷ 8 ÷ 1,048,576.' },
  ],
  compute: (v) => {
    const n = num(v.n);
    const m = num(v.m);
    const k = num(v.k);
    if (n === null || m === null || k === null) return { fpr: null };
    if (n < 1 || m < 1) return { fpr: null, error: 'Items and filter size must be at least 1.' };
    if (!Number.isInteger(k) || k < 1 || k > 64) return { fpr: null, error: 'Hash functions must be a whole number from 1 to 64.' };
    const p = fpr(n, m, k);
    const fill = 1 - Math.exp((-k * n) / m);
    const bpi = m / n;
    const kopt = Math.max(1, Math.round(bpi * Math.LN2));
    const mib = m / 8 / 1048576;
    const xs: number[] = [];
    const ys: number[] = [];
    const top = Math.max(20, Math.min(64, k + 5));
    for (let i = 1; i <= top; i++) {
      xs.push(i);
      ys.push(fpr(n, m, i));
    }
    return {
      fpr: p,
      fill,
      bpi,
      kopt,
      mib,
      tone: p <= 0.01 ? 'good' : p <= 0.05 ? 'ok' : 'warn',
      badge: p <= 0.01 ? 'At most 1% false positives' : p <= 0.05 ? 'Under 5% false positives' : 'Over 5% false positives',
      note: `About 1 in ${fmt(1 / p, 4)} lookups for missing items will wrongly say "maybe present". With ${fmt(bpi, 4)} bits per item, ${kopt} hash${kopt === 1 ? '' : 'es'} would give the lowest rate (${fmt(fpr(n, m, kopt) * 100, 4)}%).`,
      chart: {
        type: 'line',
        title: 'False positive rate by number of hash functions',
        x: xs,
        xLabel: 'Hash functions (k)',
        yLabel: 'False positive rate',
        yFormat: { format: 'percent' },
        series: [{ name: 'False positive rate', values: ys }],
        markers: [{ x: k, label: `k = ${k}` }],
      },
      steps: [
        `Bits per item = m ÷ n = ${fmt(m)} ÷ ${fmt(n)} = ${fmt(bpi, 6)}`,
        `Share of bits set = 1 − e^(−k·n/m) = 1 − e^(−${fmt(k * n / m, 6)}) = ${fmt(fill, 6)}`,
        `False positive rate = ${fmt(fill, 6)}^${k} = ${fmt(p, 6)} (${fmt(p * 100, 5)}%)`,
        `Best k = (m ÷ n) × ln 2 = ${fmt(bpi * Math.LN2, 6)}, so use ${kopt}`,
      ],
    };
  },
  content: {
    formula: ['p ≈ (1 − e^(−k·n/m))^k', 'Best k = (m ÷ n) × ln 2', 'Bits needed for rate p: m = −n × ln p ÷ (ln 2)²'],
    body: [
      'A Bloom filter is a compact bit array that answers "have I seen this item?" with either "definitely not" or "probably yes". It never misses an item that was added, but it can wrongly report an item that was not. That wrong "probably yes" is the false positive, and its rate depends on three things: how many items you add (n), how many bits you have (m), and how many hash functions you use (k).',
      'Each insert sets k bits. After n inserts, the share of bits set to 1 is about 1 − e^(−kn/m), and a lookup of a new item is a false positive only if all k of its bits are already set, which gives (1 − e^(−kn/m))^k. Too few hashes leave information unused; too many fill the array quickly. The best k is (m ÷ n) × ln 2, which leaves about half the bits set.',
      'The formula is a standard approximation that assumes independent, uniform hashes. Real filters come out very slightly higher, mostly for small m. Use it for sizing, then test with your own data. Everything runs in your browser.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A filter for 1,000,000 items with 10,000,000 bits and 7 hashes: k·n/m = 0.7, so about 1 − e^(−0.7) = 50.34% of bits are set, and the false positive rate is 0.5034^7 ≈ 0.819%. The best k is 10 × ln 2 = 6.93, so 7 is right. The filter takes 1.22 MiB.',
        ],
      },
    ],
    faq: [
      { q: 'What is the false positive rate for 1,000,000 items, 10,000,000 bits and 7 hashes?', a: 'About 0.819%. The share of bits set is 1 − e^(−0.7) ≈ 0.5034, and 0.5034^7 ≈ 0.00819.' },
      { q: 'How many hash functions should I use?', a: 'About (m ÷ n) × ln 2, rounded. At 10 bits per item that is 6.93, so 7 hashes.' },
      { q: 'How many bits per item for a 1% rate?', a: 'About 9.6 bits per item with the best k of about 7, from m ÷ n = −ln(0.01) ÷ (ln 2)² ≈ 9.585.' },
      { q: 'Can a Bloom filter give false negatives?', a: 'No, not if items are only added. Every added item has all its k bits set, so the lookup always finds them.' },
      { q: 'Is the result exact?', a: 'No. It is the standard approximation and assumes ideal hashes. Treat it as a sizing estimate.' },
    ],
    sources: [
      { label: 'Bloom BH (1970), Space/time trade-offs in hash coding with allowable errors, Communications of the ACM 13(7):422-426' },
      { label: 'Bloom filter (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Bloom_filter' },
    ],
  },
  related: ['hash-generator', 'cache-effective-access-time', 'binary-search-steps', 'birthday-paradox'],
  examples: [
    // fill = 1 - e^-0.7 = 0.503414696; fpr = fill^7 = 0.008193722; bpi 10; kopt round(6.9315)=7; mib = 1e7/8/1048576 = 1.1920929
    { values: { n: 1000000, m: 10000000, k: 7 }, expect: { fpr: 0.008193722, fill: 0.503414696, bpi: 10, kopt: 7, mib: 1.1920929 }, tolerance: 1e-6 },
    // n 1000, m 8000, k 4: fill = 1 - e^-0.5 = 0.393469340; fpr = fill^4 = 0.023968651; kopt round(5.545)=6
    { values: { n: 1000, m: 8000, k: 4 }, expect: { fpr: 0.023968651, fill: 0.39346934, bpi: 8, kopt: 6 }, tolerance: 1e-6 },
  ],
});
