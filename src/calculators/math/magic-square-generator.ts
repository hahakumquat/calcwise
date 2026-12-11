import { defineCalculator } from '../../lib/types';

/** Siamese method for odd n: start top-middle, move up-right with wrap, step down if occupied. */
function siamese(n: number): number[][] {
  const g = Array.from({ length: n }, () => Array<number>(n).fill(0));
  let r = 0;
  let c = Math.floor(n / 2);
  for (let k = 1; k <= n * n; k++) {
    g[r][c] = k;
    const nr = (r - 1 + n) % n;
    const nc = (c + 1) % n;
    if (g[nr][nc] !== 0) r = (r + 1) % n;
    else { r = nr; c = nc; }
  }
  return g;
}

export default defineCalculator({
  slug: 'magic-square-generator',
  title: 'Magic Square Generator',
  category: 'math',
  description: 'Generate an odd-order magic square (3x3 up to 15x15) with the Siamese method. See the grid, the magic constant and every row, column and diagonal sum.',
  keywords: ['magic square generator', 'magic square 3x3', 'magic square 5x5', 'magic constant', 'siamese method', 'odd magic square'],
  updated: '2026-12-11',
  inputs: [{ id: 'n', label: 'Order (n × n)', type: 'number', default: 5, min: 3, max: 15, step: 2, info: 'An odd whole number from 3 to 15.' }],
  outputs: [
    { id: 'constant', label: 'Magic constant', format: 'integer', primary: true, info: 'The sum every row, column and main diagonal adds up to: n(n² + 1) / 2.' },
    { id: 'grid', label: 'Magic square', format: 'code', info: 'The grid, one row per line, filled with 1 to n² by the Siamese method.' },
    { id: 'cells', label: 'Numbers used', format: 'text', info: 'The square uses each whole number from 1 to n² exactly once.' },
    { id: 'check', label: 'Check', format: 'text', info: 'Confirms that all rows, columns and both diagonals add up to the constant.' },
  ],
  compute: (v) => {
    const n = v.n as number | null;
    if (n === null || n === undefined) return { constant: null, note: 'Enter an odd number from 3 to 15.' };
    if (!Number.isInteger(n) || n < 3 || n > 15) return { constant: null, error: 'Use a whole number from 3 to 15.' };
    if (n % 2 === 0) return { constant: null, error: 'Use an odd number. This generator uses the Siamese method, which only works for odd orders.' };
    const g = siamese(n);
    const k = (n * (n * n + 1)) / 2;
    const rows = g.map((r) => r.reduce((a, b) => a + b, 0));
    const cols = g[0].map((_, j) => g.reduce((a, r) => a + r[j], 0));
    const d1 = g.reduce((a, r, i) => a + r[i], 0);
    const d2 = g.reduce((a, r, i) => a + r[n - 1 - i], 0);
    const ok = [...rows, ...cols, d1, d2].every((x) => x === k);
    const w = String(n * n).length;
    return {
      constant: k,
      grid: g.map((r) => r.map((x) => String(x).padStart(w, ' ')).join('  ')).join('\n'),
      cells: `1 to ${n * n}, each once`,
      check: ok ? `All ${n} rows, ${n} columns and both diagonals add up to ${k}` : 'Check failed',
      tone: 'good',
      badge: `${n} × ${n}`,
      note: `Every row, column and diagonal adds up to ${k}.`,
      steps: [`Magic constant = ${n} × (${n}² + 1) / 2 = ${n} × ${n * n + 1} / 2 = ${k}`, `Place 1 in the top middle cell, then move up and right (wrapping around the edges) for each next number`, `If the cell is already filled, drop down one cell from the last number instead`],
      chart: { type: 'bar', title: 'Sum of each row (all equal the magic constant)', categories: rows.map((_, i) => `Row ${i + 1}`), series: [{ name: 'Row sum', values: rows }], format: { format: 'integer' } },
    };
  },
  content: {
    formula: ['magic constant M = n(n² + 1) / 2', 'Siamese method: put 1 top-middle; move up-right with wrap-around; if occupied, move down one instead'],
    body: [
      'A magic square is an n × n grid filled with the numbers 1 to n², each used once, where every row, every column and both main diagonals add up to the same total. That total is the magic constant, n(n² + 1) / 2.',
      'For odd orders the Siamese (or De la Loubère) method builds one. Start with 1 in the middle of the top row. Each next number goes one cell up and one to the right, wrapping around the edges. If that cell is already taken, the next number goes directly below the last one instead.',
      'The calculator only handles odd orders from 3 to 15. Even orders need different constructions. The output grid uses a monospace block so the columns line up, and you can copy it. This is one of many possible magic squares of each size; rotations and reflections of it are also magic.',
    ],
    faq: [
      { q: 'What is the magic constant of a 3 × 3 square?', a: '15. The formula gives 3 × (9 + 1) / 2 = 15, and the square is 8 1 6 / 3 5 7 / 4 9 2.' },
      { q: 'What is the magic constant of a 5 × 5 square?', a: '65. 5 × (25 + 1) / 2 = 65.' },
      { q: 'What is the 5 × 5 magic square?', a: 'Rows 17 24 1 8 15, 23 5 7 14 16, 4 6 13 20 22, 10 12 19 21 3 and 11 18 25 2 9. Every row, column and main diagonal adds up to 65.' },
      { q: 'Why only odd sizes?', a: 'The Siamese method works for odd orders. Even orders need other methods, which this tool does not include.' },
      { q: 'Is the result the only magic square of that size?', a: 'No. A 3 × 3 square has only one up to rotation and reflection, but larger orders have many others.' },
    ],
  },
  related: ['sum-of-first-n-numbers', 'matrix-calculator', 'sequence-calculator', 'perfect-number-checker'],
  examples: [
    // 3 * (9+1) / 2 = 15
    { values: { n: 3 }, expect: { constant: 15 } },
    // 5 * (25+1) / 2 = 65
    { values: { n: 5 }, expect: { constant: 65 } },
    // 7 * (49+1) / 2 = 175
    { values: { n: 7 }, expect: { constant: 175 } },
    // 15 * (225+1) / 2 = 1695
    { values: { n: 15 }, expect: { constant: 1695 } },
  ],
});
