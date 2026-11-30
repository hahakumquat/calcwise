import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'sum-of-first-n-numbers',
  title: 'Sum of First N Numbers Calculator',
  category: 'math',
  description: 'Add 1 + 2 + 3 + ... + n instantly with the n(n+1)/2 formula, and get the sum of the first n squares, cubes, even and odd numbers too.',
  keywords: ['sum of first n natural numbers', 'sum 1 to 100', 'gauss sum formula', 'n(n+1)/2', 'sum of squares formula', 'sum of consecutive integers'],
  updated: '2026-11-30',
  inputs: [
    { id: 'n', label: 'n (how many numbers)', type: 'number', default: 100, min: 1, max: 100000, step: 1, info: 'A whole number from 1 to 100,000. The sums are of 1, 2, 3, ... up to n.' },
  ],
  outputs: [
    { id: 'sum', label: 'Sum of 1 to n', format: 'number', precision: 0, primary: true, info: 'n × (n + 1) ÷ 2.' },
    { id: 'squares', label: 'Sum of the first n squares', format: 'number', precision: 0, info: 'n(n + 1)(2n + 1) ÷ 6.' },
    { id: 'cubes', label: 'Sum of the first n cubes', format: 'number', precision: 0, info: '(n(n + 1) ÷ 2)², which is the square of the plain sum.' },
    { id: 'evens', label: 'Sum of the first n even numbers', format: 'number', precision: 0, info: 'n(n + 1): 2 + 4 + ... + 2n.' },
    { id: 'odds', label: 'Sum of the first n odd numbers', format: 'number', precision: 0, info: 'n²: 1 + 3 + ... + (2n − 1).' },
  ],
  compute: (v) => {
    const raw = num(v.n);
    if (raw === null) return { sum: null };
    if (!Number.isInteger(raw) || raw < 1 || raw > 100000) return { sum: null, error: 'Enter a whole number from 1 to 100,000.' };
    const n = raw;
    const sum = (n * (n + 1)) / 2;
    const squares = (n * (n + 1) * (2 * n + 1)) / 6;
    const cubes = sum * sum;
    const evens = n * (n + 1);
    const odds = n * n;
    const pts = Math.min(n, 10);
    const cats: string[] = [];
    const vals: number[] = [];
    for (let k = 1; k <= pts; k++) {
      const m = Math.max(1, Math.round((n * k) / pts));
      cats.push(String(m));
      vals.push((m * (m + 1)) / 2);
    }
    return {
      sum, squares, cubes, evens, odds,
      tone: 'ok',
      badge: `1 to ${fmt(n)} adds to ${fmt(sum)}`,
      note: `Pair the first and last numbers: each pair adds to ${fmt(n + 1)}, and there are ${fmt(n)} ÷ 2 pairs, so the sum is ${fmt(n)} × ${fmt(n + 1)} ÷ 2 = ${fmt(sum)}.`,
      chart: {
        type: 'bar',
        title: 'Running sum as n grows',
        categories: cats,
        series: [{ name: 'Sum of 1 to n', values: vals }],
        format: { format: 'number' },
      },
      steps: [
        `Sum = ${fmt(n)} × ${fmt(n + 1)} ÷ 2 = ${fmt(sum)}`,
        `Squares = ${fmt(n)} × ${fmt(n + 1)} × ${fmt(2 * n + 1)} ÷ 6 = ${fmt(squares)}`,
        `Cubes = ${fmt(sum)}² = ${fmt(cubes)}`,
      ],
    };
  },
  content: {
    formula: [
      '1 + 2 + ... + n = n(n + 1) ÷ 2',
      '1² + 2² + ... + n² = n(n + 1)(2n + 1) ÷ 6',
      '1³ + 2³ + ... + n³ = [n(n + 1) ÷ 2]²',
      'Sum of first n evens = n(n + 1); sum of first n odds = n²',
    ],
    body: [
      'To add the numbers from 1 to n you do not need to add them one by one. Write the list forwards and backwards and add the columns: every column adds to n + 1, and there are n columns, which counts everything twice. So the sum is n(n + 1) ÷ 2. A well-known story credits the young Carl Friedrich Gauss with using this idea to add 1 to 100.',
      'Example: for n = 100 the sum is 100 × 101 ÷ 2 = 5,050. The first 100 squares add to 100 × 101 × 201 ÷ 6 = 338,350, and the first 100 cubes add to 5,050² = 25,502,500. The first 100 even numbers add to 10,100 and the first 100 odd numbers add to 10,000.',
      'This tool is for starting at 1 and counting by 1. For other starting points or step sizes, use the sequence calculator. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is the sum of 1 to 100?', a: '100 × 101 ÷ 2 = 5,050.' },
      { q: 'What is the sum of the first 100 squares?', a: '100 × 101 × 201 ÷ 6 = 338,350.' },
      { q: 'What is the sum of the first 100 odd numbers?', a: 'It is 100² = 10,000. Odd sums are always perfect squares.' },
      { q: 'What is the sum of the first 100 even numbers?', a: '100 × 101 = 10,100, which is twice the sum of 1 to 100.' },
    ],
  },
  related: ['sequence-calculator', 'factorial-calculator', 'permutation-combination', 'exponent'],
  examples: [
    // 100*101/2 = 5050; 100*101*201/6 = 2030100/6 = 338350; cubes 5050^2 = 25502500; evens 10100; odds 10000
    { values: { n: 100 }, expect: { sum: 5050, squares: 338350, cubes: 25502500, evens: 10100, odds: 10000 }, tolerance: 1e-9 },
    // n=10: 55; squares 385; cubes 3025; evens 110; odds 100
    { values: { n: 10 }, expect: { sum: 55, squares: 385, cubes: 3025, evens: 110, odds: 100 }, tolerance: 1e-9 },
  ],
});
