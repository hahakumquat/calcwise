import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'ereader-payback',
  title: 'E-Reader Payback Calculator',
  category: 'everyday',
  description: 'How many books until an e-reader pays for itself? Compare ebook and paperback prices to see payback books, months and your saving over several years.',
  keywords: ['e-reader payback', 'is a kindle worth it', 'ebook vs paperback cost', 'how many books to pay off an e-reader', 'e-reader savings'],
  updated: '2026-11-30',
  inputs: [
    { id: 'reader', label: 'Reader price', type: 'number', prefix: '$', default: 120, min: 0, step: 5, info: 'What the e-reader costs, including a case if you want one.' },
    { id: 'ebook', label: 'Average ebook price', type: 'number', prefix: '$', default: 9, min: 0, step: 0.5, info: 'What you typically pay for an ebook.' },
    { id: 'paper', label: 'Average paperback price', type: 'number', prefix: '$', default: 15, min: 0, step: 0.5, info: 'What you typically pay for the paperback of the same book.' },
    { id: 'books', label: 'Books per year', type: 'number', default: 20, min: 1, step: 1, info: 'How many books you buy each year.' },
    { id: 'years', label: 'Horizon', type: 'number', suffix: 'years', default: 5, min: 0, step: 1, info: 'How many years to compare over.' },
  ],
  outputs: [
    { id: 'payBooks', label: 'Books to pay back', format: 'integer', primary: true, info: 'Reader price ÷ saving per book, rounded up.' },
    { id: 'saving', label: 'Saving per book', format: 'currency', info: 'Paperback price − ebook price.' },
    { id: 'payMonths', label: 'Months to pay back', format: 'number', precision: 1, suffix: 'months', info: 'Books to pay back ÷ books per year × 12.' },
    { id: 'saveHorizon', label: 'Net saving over horizon', format: 'currency', info: 'Saving per book × books per year × years − reader price.' },
  ],
  compute: (v) => {
    const r = num(v.reader), e = num(v.ebook), p = num(v.paper), b = num(v.books), y = num(v.years);
    if ([r, e, p, b, y].some((x) => x === null)) return { payBooks: null };
    if (r! < 0 || e! < 0 || p! < 0 || b! <= 0 || y! < 0) return { payBooks: null, error: 'Enter books per year above 0, and prices and years of 0 or more.' };
    const saving = p! - e!;
    if (saving <= 0) return { payBooks: null, error: `Never pays back: ebooks cost $${fmt(+e!.toFixed(2))}, no less than paperbacks at $${fmt(+p!.toFixed(2))}, so the reader saves nothing per book.` };
    const payBooks = Math.ceil(r! / saving);
    const payMonths = (payBooks / b!) * 12;
    const saveHorizon = saving * b! * y! - r!;
    const paperTotal = p! * b! * y!, ebookTotal = e! * b! * y! + r!;
    return {
      payBooks,
      saving,
      payMonths,
      saveHorizon,
      tone: saveHorizon >= 0 ? 'good' : 'warn',
      badge: saveHorizon >= 0 ? `Saves $${fmt(+saveHorizon.toFixed(2))} over ${fmt(y!)} years` : `Not paid back within ${fmt(y!)} years`,
      chart: {
        type: 'bar',
        title: `Total cost over ${fmt(y!)} years`,
        categories: ['Paperbacks', 'E-reader + ebooks'],
        series: [{ name: 'Dollars', values: [+paperTotal.toFixed(2), +ebookTotal.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Saving per book = $${fmt(p!)} − $${fmt(e!)} = $${fmt(+saving.toFixed(2))}`,
        `Books to pay back = $${fmt(r!)} ÷ $${fmt(+saving.toFixed(2))} = ${fmt(+(r! / saving).toFixed(2))}, rounded up to ${payBooks}`,
        `Months = ${payBooks} ÷ ${fmt(b!)} × 12 = ${fmt(+payMonths.toFixed(1))}`,
        `Net saving = $${fmt(+saving.toFixed(2))} × ${fmt(b!)} × ${fmt(y!)} − $${fmt(r!)} = $${fmt(+saveHorizon.toFixed(2))}`,
      ],
      note: 'This ignores library borrowing, free ebooks and second-hand paperbacks, any of which change the real saving per book. It also ignores the value of space and portability.',
    };
  },
  content: {
    formula: [
      'Saving per book = paperback price − ebook price',
      'Books to pay back = reader price ÷ saving per book, rounded up',
      'Months to pay back = books to pay back ÷ books per year × 12',
      'Net saving over horizon = saving per book × books per year × years − reader price',
    ],
    body: [
      'An e-reader pays for itself through cheaper books. Take the gap between a paperback and its ebook, and divide the reader price by that gap to get the number of books needed.',
      'If ebooks cost the same as or more than paperbacks, the reader never pays back on price alone, and the calculator says so.',
      'This ignores library borrowing and second-hand books, which are cheaper than both. Everything runs in your browser and nothing is stored. See also the reading goal and book reading time calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How many books until a $120 reader pays for itself?', a: 'With a $15 paperback and a $9 ebook you save $6 a book, so it takes 20 books.' },
      { q: 'How long is that at 20 books a year?', a: '20 books at 20 a year is 12 months.' },
      { q: 'How much do I save over 5 years?', a: '$6 × 20 books × 5 years is $600, less the $120 reader, so $480.' },
      { q: 'What if ebooks cost the same as paperbacks?', a: 'Then the saving per book is zero or negative and the reader never pays back on price. The calculator shows a never pays back message.' },
    ],
    sources: [],
  },
  related: ['reading-goal', 'book-reading-time', 'unit-price', 'modem-rental-payback'],
  examples: [
    // saving 15-9 = 6; ceil(120/6) = 20; 20/20*12 = 12; 6*20*5 - 120 = 480
    { values: { reader: 120, ebook: 9, paper: 15, books: 20, years: 5 }, expect: { saving: 6, payBooks: 20, payMonths: 12, saveHorizon: 480 }, tolerance: 1e-6 },
    // saving 18-8 = 10; ceil(95/10) = ceil(9.5) = 10; 10/12*12 = 10; 10*12*2 - 95 = 145
    { values: { reader: 95, ebook: 8, paper: 18, books: 12, years: 2 }, expect: { saving: 10, payBooks: 10, payMonths: 10, saveHorizon: 145 }, tolerance: 1e-6 },
  ],
});
