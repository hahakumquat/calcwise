import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

/** Birthday bound: p = 1 - exp(-n(n-1) / 2^(b+1)). Pairs = n(n-1) / 2^(b+1). */
const pairsOf = (n: number, b: number) => (n * (n - 1)) / Math.pow(2, b + 1);
const probOf = (n: number, b: number) => -Math.expm1(-pairsOf(n, b));
const fmtProb = (p: number) => (p >= 0.001 ? `${(p * 100).toPrecision(3)}%` : `${p.toExponential(3).replace('e', ' × 10^').replace('^+', '^')}`);
const fmtInt = (x: number) => Math.round(x).toLocaleString('en-US');

export default defineCalculator({
  slug: 'hash-collision-probability',
  title: 'Hash Collision Probability Calculator',
  category: 'developer',
  description: 'Estimate the chance of a hash collision from the number of items and the hash size in bits, plus how many items give a 50% chance, using the birthday bound.',
  keywords: ['hash collision probability', 'birthday bound calculator', 'hash collision calculator', 'how many hashes until collision', '32 bit hash collision', 'collision probability bits'],
  updated: '2026-12-07',
  inputs: [
    { id: 'n', label: 'Items hashed (n)', type: 'number', default: 100000, min: 2, step: 1, info: 'How many distinct items you will hash. Whole number, at least 2.' },
    { id: 'b', label: 'Hash size (bits)', type: 'number', suffix: 'bits', default: 32, min: 8, max: 256, step: 1, info: 'Output size of the hash in bits, such as 32, 64, 128 or 256. Whole number from 8 to 256.' },
  ],
  outputs: [
    { id: 'prob', label: 'Chance of at least one collision', format: 'text', primary: true, info: '1 − e^(−n(n−1) ÷ 2^(b+1)). Shown in scientific notation when very small.' },
    { id: 'pairs', label: 'Expected colliding pairs', format: 'number', precision: 4, info: 'n(n−1) ÷ 2^(b+1). The average number of colliding pairs across many runs.' },
    { id: 'half', label: 'Items for a 50% chance', format: 'integer', info: 'About 1.1774 × 2^(b/2). The point where a collision becomes as likely as not.' },
  ],
  compute: (v) => {
    const n = num(v.n), b = num(v.b);
    if (n === null || b === null) return { prob: null };
    if (!Number.isInteger(n) || n < 2) return { prob: null, error: 'Items must be a whole number of at least 2.' };
    if (!Number.isInteger(b) || b < 8 || b > 256) return { prob: null, error: 'Hash size must be a whole number of bits from 8 to 256.' };
    const pairs = pairsOf(n, b);
    const p = probOf(n, b);
    const half = Math.sqrt(2 * Math.LN2 * Math.pow(2, b));
    const top = Math.max(half * 3, 10);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i <= 24; i++) {
      const x = Math.round((top * i) / 24);
      xs.push(x);
      ys.push(x < 2 ? 0 : probOf(x, b));
    }
    return {
      prob: fmtProb(p),
      pairs,
      half,
      tone: p < 1e-9 ? 'good' : p < 0.01 ? 'ok' : p < 0.5 ? 'warn' : 'bad',
      badge: p < 1e-9 ? 'Collisions negligible' : p < 0.01 ? 'Collision unlikely' : p < 0.5 ? 'Collision risk is real' : 'Collision likely',
      note: 'Assumes a uniform, ideal hash. It says nothing about deliberate attacks, which can find collisions far faster for weak hashes.',
      chart: {
        type: 'line',
        title: 'Collision probability as items grow',
        x: xs,
        xLabel: 'Items hashed',
        xFormat: { format: 'integer' },
        yLabel: 'Collision probability',
        yFormat: { format: 'percent' },
        series: [{ name: `${b}-bit hash`, values: ys }],
      },
      steps: [
        `Expected pairs = n(n−1) ÷ 2^(b+1) = ${fmtInt(n)} × ${fmtInt(n - 1)} ÷ 2^${b + 1} = ${pairs.toPrecision(5)}`,
        `Probability = 1 − e^(−${pairs.toPrecision(5)}) = ${fmtProb(p)}`,
        `50% point ≈ 1.1774 × 2^(${b}/2) = ${fmtInt(half)} items`,
      ],
    };
  },
  content: {
    formula: ['p ≈ 1 − e^(−n(n−1) ÷ 2^(b+1))', 'Items for 50% ≈ √(2 ln 2 × 2^b) = 1.1774 × 2^(b/2)'],
    body: [
      'A hash collision is when two different inputs produce the same hash. With b bits there are 2^b possible hash values, but collisions turn up far sooner than you might expect. This is the birthday paradox: you do not need to fill the space, only to make many pairs, and the number of pairs grows with the square of the number of items.',
      'Enter how many items you will hash and the hash size in bits. The calculator gives the chance of at least one collision, the expected number of colliding pairs, and how many items give you a 50% chance. A 32-bit hash reaches 50% at only about 77,000 items, while a 128-bit hash would need about 2 × 10^19.',
      'The maths assumes a uniform hash that spreads inputs evenly. It describes accidental collisions only. It says nothing about someone searching for collisions on purpose, and broken hashes such as MD5 can be attacked much faster than this bound suggests.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Hashing 100,000 items with a 32-bit hash: pairs = 100,000 × 99,999 ÷ 2^33 = 1.164, so the chance of a collision is 1 − e^(−1.164) = 68.8%. A collision becomes a coin flip at about 77,163 items.'],
      },
    ],
    faq: [
      { q: 'What is the collision chance for 100,000 items and a 32-bit hash?', a: 'About 68.8%, with roughly 1.16 colliding pairs expected.' },
      { q: 'How many items give a 50% collision chance?', a: 'About 1.1774 × 2^(b/2). For 32 bits that is about 77,163 items.' },
      { q: 'What about a billion items with a 64-bit hash?', a: 'About 2.67%.' },
      { q: 'What about a million items with a 128-bit hash?', a: 'About 1.47 × 10^-27, which is effectively never.' },
      { q: 'Does this cover attacks?', a: 'No. It assumes a uniform hash and random inputs, not a deliberate search for collisions.' },
    ],
    sources: [
      { label: 'Birthday attack (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Birthday_attack' },
      { label: 'Flajolet, P. and Sedgewick, R. (2009). Analytic Combinatorics, Cambridge University Press (birthday problem)' },
    ],
  },
  related: ['hash-generator', 'uuid-generator', 'birthday-paradox', 'bloom-filter-false-positive'],
  examples: [
    // pairs = 1e5*99999 / 2^33 = 1.16414158; p = 1 - e^-pairs = 0.68780946; half = sqrt(2 ln2 * 2^32) = 77162.743
    { values: { n: 100000, b: 32 }, expect: { prob: '68.8%', pairs: 1.1641415767, half: 77162.74323557415 }, tolerance: 1e-6 },
    // 1e9 items, 64 bits: pairs = 1e9*(1e9-1)/2^65 = 0.027107...; p = 0.026741
    { values: { n: 1000000000, b: 64 }, expect: { prob: '2.67%' } },
    // 1e6 items, 128 bits: p = 1.4693664692e-27
    { values: { n: 1000000, b: 128 }, expect: { prob: '1.469 × 10^-27' } },
  ],
});
