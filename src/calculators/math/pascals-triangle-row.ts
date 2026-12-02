import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

/** Row n of Pascal's triangle with exact integers: C(n,k) = C(n,k-1) × (n−k+1) / k. */
function row(n: number): number[] {
  const r = [1];
  for (let k = 1; k <= n; k++) r.push((r[k - 1] * (n - k + 1)) / k);
  return r;
}

function term(c: number, p: number, n: number): string {
  const q = n - p; // power of x is q, power of y is p
  const pw = (s: string, e: number) => (e === 0 ? '' : e === 1 ? s : `${s}^${e}`);
  const body = pw('x', q) + pw('y', p);
  if (!body) return String(c);
  return (c === 1 ? '' : String(c)) + body;
}

export default defineCalculator({
  slug: 'pascals-triangle-row',
  title: "Pascal's Triangle Row Calculator",
  category: 'math',
  description: "Get any row of Pascal's triangle from 0 to 40, its sum, the largest coefficient and the full binomial expansion of (x + y)^n.",
  keywords: ["pascal's triangle calculator", 'pascals triangle row', 'binomial coefficients', 'binomial expansion calculator', '(x+y)^n expansion', 'nth row of pascal triangle'],
  updated: '2026-12-02',
  layout: 'wide',
  inputs: [
    { id: 'n', label: 'Row number n', type: 'number', default: 6, min: 0, max: 40, step: 1, info: 'Which row to show, starting from row 0 (just 1). Row n has n + 1 numbers. Up to 40.' },
  ],
  outputs: [
    { id: 'row', label: 'Row values', format: 'code', primary: true, info: 'The binomial coefficients C(n,0) to C(n,n), the numbers in row n of the triangle.' },
    { id: 'sum', label: 'Row sum (2^n)', format: 'integer', info: 'Every row adds up to a power of two: row n sums to 2^n.' },
    { id: 'largest', label: 'Largest (middle) coefficient', format: 'integer', info: 'The central binomial coefficient C(n, floor(n/2)). For odd n two equal values share the middle.' },
    { id: 'expansion', label: 'Expansion of (x + y)^n', format: 'code', info: 'The binomial theorem: the row values are the coefficients of each term.' },
  ],
  compute: (v) => {
    const n = num(v.n);
    if (n === null) return { row: null };
    if (!Number.isInteger(n) || n < 0 || n > 40) return { row: null, error: 'Enter a whole number from 0 to 40.' };
    const r = row(n);
    const largest = Math.max(...r);
    const sum = 2 ** n;
    const expansion = `(x + y)^${n} = ` + r.map((c, p) => term(c, p, n)).join(' + ');
    return {
      row: r.join(' '),
      sum,
      largest,
      expansion,
      tone: 'ok',
      badge: `Row ${n}`,
      note: `Row ${n} has ${n + 1} numbers and each is the sum of the two above it.`,
      chart: {
        type: 'bar',
        title: `Row ${n} coefficients`,
        categories: r.map((_, k) => String(k)),
        series: [{ name: 'C(n,k)', values: r }],
        format: { format: 'integer' },
      },
      steps: [
        `C(${n},0) = 1`,
        `C(${n},k) = C(${n},k−1) × (${n} − k + 1) ÷ k for k = 1 to ${n}`,
        `Sum = 2^${n} = ${sum}, largest = C(${n},${Math.floor(n / 2)}) = ${largest}`,
      ],
    };
  },
  content: {
    formula: ['C(n,k) = n! ÷ (k! × (n − k)!)', 'C(n,k) = C(n,k−1) × (n − k + 1) ÷ k', '(x + y)^n = Σ C(n,k) x^(n−k) y^k', 'Row sum = 2^n'],
    body: [
      "Pascal's triangle starts with a single 1 at the top, and every other number is the sum of the two numbers directly above it. Row n (counting the top row as row 0) lists the binomial coefficients C(n,0), C(n,1), up to C(n,n).",
      'These are the coefficients in the binomial theorem. To expand (x + y)^n, take the numbers in row n and attach them to descending powers of x and ascending powers of y. Each row also adds up to 2^n, because setting x = y = 1 in the expansion gives 2^n.',
      'This calculator builds the row with exact integers using C(n,k) = C(n,k−1) × (n − k + 1) ÷ k, which always divides evenly. It handles rows up to 40, where the largest value, C(40,20) = 137,846,528,820, is still exact.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Row 6 is 1 6 15 20 15 6 1. It adds up to 64 = 2^6 and its largest value is 20 = C(6,3). So (x + y)^6 = x^6 + 6x^5y + 15x^4y^2 + 20x^3y^3 + 15x^2y^4 + 6xy^5 + y^6.',
        ],
      },
    ],
    faq: [
      { q: "What is row 6 of Pascal's triangle?", a: '1 6 15 20 15 6 1. The numbers sum to 64 and the largest is 20.' },
      { q: 'What do the row numbers add up to?', a: 'Row n adds up to 2^n. For row 6 that is 2^6 = 64.' },
      { q: 'What is the expansion of (x + y)^6?', a: 'x^6 + 6x^5y + 15x^4y^2 + 20x^3y^3 + 15x^2y^4 + 6xy^5 + y^6.' },
      { q: 'Which row number does the top 1 have?', a: 'It is row 0. Row n then has n + 1 numbers.' },
      { q: 'Why does the calculator stop at row 40?', a: 'Row 40 contains C(40,20) = 137,846,528,820, which a browser can still store exactly. Beyond that the numbers would lose precision.' },
    ],
    sources: [
      { label: "Pascal's triangle (Wikipedia)", url: 'https://en.wikipedia.org/wiki/Pascal%27s_triangle' },
      { label: 'Binomial theorem (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Binomial_theorem' },
    ],
  },
  related: ['factorial-calculator', 'catalan-number'],
  examples: [
    // 1 6 15 20 15 6 1: sum 64, largest C(6,3) = 20
    { values: { n: 6 }, expect: { row: '1 6 15 20 15 6 1', sum: 64, largest: 20, expansion: '(x + y)^6 = x^6 + 6x^5y + 15x^4y^2 + 20x^3y^3 + 15x^2y^4 + 6xy^5 + y^6' } },
    // C(40,20) = 137846528820; sum 2^40 = 1099511627776
    { values: { n: 40 }, expect: { largest: 137846528820, sum: 1099511627776 } },
    // row 0 is just 1
    { values: { n: 0 }, expect: { row: '1', sum: 1, largest: 1, expansion: '(x + y)^0 = 1' } },
  ],
});
