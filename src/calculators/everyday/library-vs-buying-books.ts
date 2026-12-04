import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'library-vs-buying-books',
  title: 'Library vs Buying Books Savings Calculator',
  category: 'everyday',
  description: 'See how much you save a year by borrowing books from the library instead of buying them, including late fees, and what that adds up to over five years.',
  keywords: ['library vs buying books', 'how much does the library save', 'cost of buying books per year', 'borrow vs buy books'],
  updated: '2026-12-04',
  inputs: [
    { id: 'books', label: 'Books read per year', type: 'number', default: 24, min: 0, step: 1, info: 'Books you would otherwise buy.' },
    { id: 'price', label: 'Average price per book', type: 'number', prefix: '$', default: 16.99, min: 0, step: 0.01, info: 'What you would pay to buy one.' },
    { id: 'fees', label: 'Library fees per year', type: 'number', prefix: '$', default: 12, min: 0, step: 1, info: 'Late fees, card fees or donations. Many libraries charge none.' },
    { id: 'years', label: 'Years to project', type: 'number', default: 5, min: 1, step: 1, info: 'For the multi-year total.' },
  ],
  outputs: [
    { id: 'saving', label: 'Saving per year', format: 'currency', primary: true, info: 'Cost of buying minus library fees.' },
    { id: 'buyCost', label: 'Cost of buying', format: 'currency', info: 'Books × price.' },
    { id: 'perBook', label: 'Saving per book', format: 'currency', info: 'Saving per year ÷ books.' },
    { id: 'total', label: 'Saving over the period', format: 'currency', info: 'Saving per year × years.' },
  ],
  compute: (v) => {
    const b = num(v.books), p = num(v.price), f = num(v.fees), y = num(v.years);
    if ([b, p, f, y].some((x) => x === null)) return { saving: null };
    const B = b as number, P = p as number, F = f as number, Y = y as number;
    if ([B, P, F].some((x) => x < 0) || Y < 1) return { saving: null, error: 'Enter zero or more, and at least 1 year.' };
    const buyCost = B * P;
    const saving = buyCost - F;
    const perBook = B > 0 ? saving / B : null;
    const total = saving * Y;
    return {
      saving, buyCost, perBook, total,
      tone: saving >= 0 ? 'good' : 'ok',
      chart: { type: 'bar' as const, title: 'Cost per year', categories: ['Buying', 'Library'], series: [{ name: 'Per year', values: [buyCost, F] }], format: { format: 'currency' as const }, highlight: 1 },
      badge: `$${fmt(total)} over ${fmt(Y, 0)} years`,
      note: 'Used books and ebook deals would shrink the saving. Enter the price you would really pay.',
      steps: [
        `Cost of buying = ${fmt(B, 0)} × $${fmt(P)} = $${fmt(buyCost)}`,
        `Saving per year = $${fmt(buyCost)} - $${fmt(F)} = $${fmt(saving)}`,
        perBook === null ? 'No books, so there is no per-book figure.' : `Saving per book = $${fmt(saving)} ÷ ${fmt(B, 0)} = $${fmt(perBook)}`,
        `Over ${fmt(Y, 0)} years = $${fmt(saving)} × ${fmt(Y, 0)} = $${fmt(total)}`,
      ],
    };
  },
  content: {
    formula: ['Cost of buying = books per year × average price', 'Saving per year = cost of buying - library fees', 'Saving over the period = saving per year × years'],
    body: [
      'If you read a lot, the cost of buying every book adds up quickly. This calculator compares it with borrowing from your library, including any fees you pay.',
      'Prices and fees are your own inputs and nothing is saved. Everything runs in your browser.',
    ],
    faq: [
      { q: 'How much does buying 24 books cost?', a: 'At $16.99 each, 24 books cost $407.76 a year.' },
      { q: 'How much does the library save?', a: 'With $12 in fees, $407.76 - $12 is $395.76 a year, or $16.49 per book.' },
      { q: 'What is that over five years?', a: '$395.76 × 5 is $1,978.80.' },
      { q: 'Does it count used books or sales?', a: 'No. Lower the average price to reflect them.' },
    ],
  },
  related: ['book-reading-time', 'subscription-cost', 'latte-factor'],
  examples: [
    // 24*16.99=407.76; -12=395.76; /24=16.49; *5=1978.8
    { values: { books: 24, price: 16.99, fees: 12, years: 5 }, expect: { buyCost: 407.76, saving: 395.76, perBook: 16.49, total: 1978.8 }, tolerance: 1e-6 },
  ],
});
