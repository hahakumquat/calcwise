import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'price-per-piece',
  title: 'Price Per Piece Calculator: Compare Sets',
  category: 'everyday',
  description: 'Compare two toy, puzzle or brick sets by price per piece in cents, see which one costs less per piece and by how much.',
  keywords: ['price per piece calculator', 'lego price per piece', 'cost per piece', 'puzzle price per piece', 'brick set value'],
  updated: '2026-12-04',
  inputs: [
    { id: 'priceA', label: 'Set A price', type: 'number', prefix: '$', default: 79.99, min: 0.01, step: 1, info: 'The price of the first set.' },
    { id: 'piecesA', label: 'Set A pieces', type: 'number', default: 1083, min: 1, step: 1, info: 'The piece count printed on the box.' },
    { id: 'priceB', label: 'Set B price', type: 'number', prefix: '$', default: 49.99, min: 0.01, step: 1, info: 'The price of the second set.' },
    { id: 'piecesB', label: 'Set B pieces', type: 'number', default: 640, min: 1, step: 1, info: 'The piece count printed on the box.' },
  ],
  outputs: [
    { id: 'gap', label: 'Cheaper set saves per piece', format: 'number', precision: 3, suffix: '¢', primary: true, info: 'Difference between the two prices per piece, in cents.' },
    { id: 'perA', label: 'Set A, cents per piece', format: 'number', precision: 3, suffix: '¢', info: 'Price ÷ pieces × 100.' },
    { id: 'perB', label: 'Set B, cents per piece', format: 'number', precision: 3, suffix: '¢', info: 'Price ÷ pieces × 100.' },
  ],
  compute: (v) => {
    const pa = num(v.priceA), na = num(v.piecesA), pb = num(v.priceB), nb = num(v.piecesB);
    if ([pa, na, pb, nb].some((x) => x === null)) return { gap: null };
    if ((pa as number) <= 0 || (na as number) <= 0 || (pb as number) <= 0 || (nb as number) <= 0) return { gap: null, error: 'Prices and piece counts must be above zero.' };
    const perA = ((pa as number) / (na as number)) * 100;
    const perB = ((pb as number) / (nb as number)) * 100;
    const gap = Math.abs(perA - perB);
    const cheaper = perA < perB ? 'A' : perB < perA ? 'B' : null;
    return {
      gap,
      perA,
      perB,
      tone: cheaper ? 'good' : 'ok',
      badge: cheaper ? `Set ${cheaper} costs less per piece` : 'Same price per piece',
      note: cheaper
        ? `Set ${cheaper} is cheaper by ${fmt(gap, 3)} cents a piece. Piece size and quality differ between sets, so a lower number is not always better value.`
        : 'Both sets cost the same per piece. Piece size and quality differ between sets, so look at what is in the box.',
      chart: {
        type: 'bar' as const,
        title: 'Cents per piece',
        categories: ['Set A', 'Set B'],
        series: [{ name: 'Cents per piece', values: [perA, perB] }],
        format: { format: 'number' as const, suffix: '¢' },
        highlight: perB < perA ? 1 : 0,
      },
      steps: [
        `Set A = $${fmt(pa as number)} ÷ ${fmt(na as number, 0)} × 100 = ${fmt(perA, 3)}¢ per piece`,
        `Set B = $${fmt(pb as number)} ÷ ${fmt(nb as number, 0)} × 100 = ${fmt(perB, 3)}¢ per piece`,
        `Gap = ${fmt(gap, 3)}¢ per piece`,
      ],
    };
  },
  content: {
    formula: [
      'Price per piece = price ÷ pieces',
      'Gap = difference between the two prices per piece',
    ],
    body: [
      'Divide each set\'s price by its piece count to see which is cheaper per piece. Cents are used because the numbers are small and the gap is easier to read.',
      'Price per piece is a rough guide only. Piece size and quality differ between sets, and a few large pieces can be worth more than many tiny ones. Treat it as one number alongside the theme, the box contents and the reviews.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Which set is cheaper per piece?', a: 'With the defaults, Set A at $79.99 for 1,083 pieces costs 7.386 cents a piece and Set B at $49.99 for 640 pieces costs 7.811 cents, so A is cheaper by 0.425 cents a piece.' },
      { q: 'Is a lower price per piece always better?', a: 'No. Piece size and quality differ between sets, and tiny pieces count the same as large ones.' },
      { q: 'Can I use this for puzzles?', a: 'Yes. Any set where the piece count is printed on the box works, including puzzles and building bricks.' },
    ],
  },
  related: ['unit-price', 'price-per-square-foot', 'cost-per-use', 'gift-budget'],
  examples: [
    // A = 79.99/1083*100 = 7.38596; B = 49.99/640*100 = 7.81094; gap = 0.42498
    { values: { priceA: 79.99, piecesA: 1083, priceB: 49.99, piecesB: 640 }, expect: { perA: 7.38596, perB: 7.81094, gap: 0.42498 }, tolerance: 1e-3 },
  ],
});
