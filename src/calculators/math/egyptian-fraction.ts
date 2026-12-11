import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const MAX_TERMS = 12;
const MAX_DIGITS = 40;

const bgcd = (a: bigint, b: bigint): bigint => {
  while (b) [a, b] = [b, a % b];
  return a;
};

export default defineCalculator({
  slug: 'egyptian-fraction',
  title: 'Egyptian Fraction Calculator',
  category: 'math',
  description: 'Write a fraction as a sum of distinct unit fractions like 1/4 + 1/18 + 1/468 with the greedy method, and see each step of the working.',
  keywords: ['egyptian fraction calculator', 'unit fractions', 'greedy algorithm egyptian fraction', 'fibonacci sylvester', 'sum of unit fractions', 'egyptian fractions 4/13'],
  updated: '2026-12-11',
  inputs: [
    { id: 'n', label: 'Numerator', type: 'number', default: 4, min: 1, step: 1, info: 'A whole number of at least 1. It must be smaller than the denominator.' },
    { id: 'd', label: 'Denominator', type: 'number', default: 13, min: 2, max: 1000000, step: 1, info: 'A whole number from 2 to 1,000,000.' },
  ],
  outputs: [
    { id: 'sum', label: 'Unit fractions', format: 'text', primary: true, info: 'The fraction written as a sum of distinct unit fractions, each with numerator 1, found by the greedy method.' },
    { id: 'terms', label: 'Number of terms', format: 'integer', info: 'How many unit fractions are shown.' },
    { id: 'biggest', label: 'Largest denominator', format: 'text', info: 'The denominator of the smallest unit fraction shown.' },
    { id: 'check', label: 'Check', format: 'text', info: 'Whether the unit fractions add back up to your fraction exactly.' },
  ],
  compute: (v) => {
    const n0 = num(v.n), d0 = num(v.d);
    if (n0 === null || d0 === null) return { sum: null };
    if (!Number.isInteger(n0) || !Number.isInteger(d0) || n0 < 1 || d0 < 2) return { sum: null, error: 'Enter whole numbers: numerator at least 1 and denominator at least 2.' };
    if (d0 > 1000000) return { sum: null, error: 'The denominator can be at most 1,000,000.' };
    if (n0 >= d0) return { sum: null, error: 'Enter a proper fraction: the numerator must be smaller than the denominator.' };
    let a = BigInt(n0), b = BigInt(d0);
    const g0 = bgcd(a, b);
    a /= g0;
    b /= g0;
    const dens: bigint[] = [];
    const steps: string[] = [];
    let truncated = false;
    while (a > 0n) {
      const n = (b + a - 1n) / a; // ceil(b / a)
      if (dens.length >= MAX_TERMS || n.toString().length > MAX_DIGITS) {
        truncated = true;
        break;
      }
      steps.push(`${a}/${b} − 1/${n}`);
      dens.push(n);
      const na = a * n - b;
      const nb = b * n;
      const g = na === 0n ? 1n : bgcd(na, nb);
      a = na / g;
      b = na === 0n ? 1n : nb / g;
    }
    if (dens.length === 0) {
      return { sum: null, error: `The first unit fraction already has more than ${MAX_DIGITS} digits, so it is too large to show.` };
    }
    let run = 0;
    const cum = dens.map((x) => {
      run += 1 / Number(x);
      return Math.min(100, (run / (n0 / d0)) * 100);
    });
    const text = dens.map((x) => `1/${x}`).join(' + ');
    const original = `${n0}/${d0}`;
    return {
      sum: truncated ? `${text} + …` : text,
      terms: dens.length,
      biggest: dens[dens.length - 1].toString(),
      check: truncated ? 'Not complete: the next term is too large to show' : `Exact: the terms add up to ${original}`,
      tone: truncated ? 'warn' : 'good',
      badge: truncated ? `Cut off at ${dens.length} terms` : `${dens.length} ${dens.length === 1 ? 'term' : 'terms'}`,
      note: truncated
        ? `This fraction grows very fast, so only the first ${dens.length} terms are shown (limit: ${MAX_TERMS} terms or ${MAX_DIGITS}-digit denominators). The full sum continues.`
        : `${original} = ${dens.map((x) => `1/${x}`).join(' + ')}`,
      chart: {
        type: 'bar',
        title: 'Running total as % of your fraction',
        categories: dens.map((_, i) => `After ${i + 1}`),
        series: [{ name: '% of target', values: cum }],
        format: { format: 'number', precision: 2 },
      },
      steps: steps.map((s, i) => `Step ${i + 1}: ${s} (take 1/${dens[i]})`),
    };
  },
  content: {
    formula: ['n = ceil(b ÷ a), take 1/n', 'a/b − 1/n = (a·n − b) ÷ (b·n), reduced', 'Repeat until the remainder is 0'],
    body: [
      'An Egyptian fraction is a sum of distinct unit fractions, which are fractions with 1 on top. Ancient Egyptian scribes, as in the Rhind papyrus, wrote almost every fraction this way, so 4/13 became 1/4 + 1/18 + 1/468.',
      'This calculator uses the greedy method, often credited to Fibonacci and Sylvester. Take the largest unit fraction that fits, 1/n with n = ceil(b ÷ a), subtract it, and repeat with what is left. The remainder always has a smaller numerator, so the process always ends.',
      'The greedy answer is correct but not always the shortest or the one with the smallest denominators. Some fractions, such as 5/121, make the denominators explode: the terms are 25, 757, 763309, 873960180913 and then a 25-digit number. To keep the page fast the calculator shows at most 12 terms and stops before any denominator over 40 digits, and says so when it cuts off.',
      'The fraction is reduced first, and the numerator must be smaller than the denominator. For gcd and fraction arithmetic, see the GCF and LCM calculator.',
    ],
    faq: [
      { q: 'What is an Egyptian fraction?', a: 'A sum of distinct unit fractions, each with numerator 1, such as 2/3 = 1/2 + 1/6. The Rhind papyrus uses them throughout.' },
      { q: 'Is the greedy answer the shortest?', a: 'Not always. It always works, but another set of unit fractions can have fewer terms or smaller denominators.' },
      { q: 'Can every fraction be written this way?', a: 'Yes. Every positive proper fraction can, and the greedy method always terminates because the numerator shrinks at each step.' },
      { q: 'What is 4/13 as an Egyptian fraction?', a: '1/4 + 1/18 + 1/468, three terms. Check: 4/13 − 1/4 = 3/52, 3/52 − 1/18 = 1/468, and that is the last term.' },
      { q: 'Why does it stop for some fractions?', a: 'Some inputs like 5/121 produce enormous denominators. The calculator shows up to 12 terms with denominators up to 40 digits, then says the result is cut off.' },
    ],
    sources: [{ label: 'Egyptian fraction (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Egyptian_fraction' }],
  },
  related: ['fraction', 'decimal-to-fraction', 'gcf-lcm', 'continued-fraction'],
  examples: [
    { values: { n: 4, d: 13 }, expect: { sum: '1/4 + 1/18 + 1/468', terms: 3, biggest: '468' } },
    { values: { n: 3, d: 7 }, expect: { sum: '1/3 + 1/11 + 1/231', terms: 3 } },
    { values: { n: 6, d: 7 }, expect: { sum: '1/2 + 1/3 + 1/42', terms: 3 } },
    { values: { n: 2, d: 3 }, expect: { sum: '1/2 + 1/6', terms: 2, biggest: '6' } },
    // 5/121 = 1/25 + 1/757 + 1/763309 + 1/873960180913 + 1/1527612795642093418846225 (25 digits, within the cap)
    { values: { n: 5, d: 121 }, expect: { sum: '1/25 + 1/757 + 1/763309 + 1/873960180913 + 1/1527612795642093418846225', terms: 5 } },
  ],
});
