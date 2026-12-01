import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'bookshelf-capacity',
  title: 'Bookshelf Capacity Calculator',
  category: 'everyday',
  description: 'How many books fit on your shelves? Enter shelf width, shelf count and average spine thickness to get books per shelf, total capacity and shelves needed.',
  keywords: ['how many books fit on a shelf', 'bookshelf capacity', 'books per shelf', 'how many shelves do I need', 'bookcase calculator'],
  updated: '2026-12-01',
  inputs: [
    { id: 'width', label: 'Usable width of one shelf', type: 'number', suffix: 'in', default: 36, min: 0, step: 1, info: 'Inside width between the sides, in inches.' },
    { id: 'shelves', label: 'Number of shelves', type: 'number', default: 5, min: 1, step: 1, info: 'How many shelves hold books.' },
    { id: 'thickness', label: 'Average spine thickness', type: 'number', suffix: 'in', default: 1, min: 0, step: 0.1, info: 'Measure a stack of 10 books and divide by 10.' },
    { id: 'fill', label: 'How full you pack a shelf', type: 'number', suffix: '%', default: 90, min: 1, max: 100, step: 5, info: 'Under 100% leaves room to slide books in and out.' },
    { id: 'books', label: 'Books you own', type: 'number', default: 200, min: 0, step: 10, info: 'Used to work out how many shelves you need.' },
  ],
  outputs: [
    { id: 'total', label: 'Books that fit', format: 'integer', primary: true, info: 'Books per shelf × number of shelves.' },
    { id: 'perShelf', label: 'Books per shelf', format: 'integer', info: 'Width × fill ÷ thickness, rounded down.' },
    { id: 'needed', label: 'Shelves needed for your books', format: 'integer', info: 'Your books ÷ books per shelf, rounded up.' },
  ],
  compute: (v) => {
    const w = num(v.width), s = num(v.shelves), t = num(v.thickness), f = num(v.fill), b = num(v.books);
    if ([w, s, t, f, b].some((x) => x === null)) return { total: null };
    if (w! <= 0 || s! < 1 || t! <= 0 || f! <= 0 || f! > 100 || b! < 0) return { total: null, error: 'Enter a width and thickness above 0, at least 1 shelf, a fill between 1 and 100, and books of 0 or more.' };
    const perShelf = Math.floor((w! * f! / 100) / t!);
    if (perShelf < 1) return { total: null, error: 'Not even one book fits on a shelf at that width and thickness.' };
    const total = perShelf * Math.floor(s!);
    const needed = Math.ceil(b! / perShelf);
    const enough = total >= b!;
    return {
      total,
      perShelf,
      needed,
      chart: {
        type: 'bar',
        title: 'Books: capacity vs yours',
        categories: ['Fit on shelves', 'You own'],
        series: [{ name: 'Books', values: [total, b!] }],
        format: { format: 'integer' },
      },
      tone: enough ? 'good' : 'warn',
      badge: enough ? `Room for ${total - b!} more books` : `${b! - total} books too many`,
      steps: [
        `Usable width = ${w!} in × ${f!}% = ${+(w! * f! / 100).toFixed(2)} in`,
        `Books per shelf = ${+(w! * f! / 100).toFixed(2)} ÷ ${t!} in, rounded down = ${perShelf}`,
        `Total = ${perShelf} × ${Math.floor(s!)} shelves = ${total}`,
        `Shelves needed = ${b!} ÷ ${perShelf}, rounded up = ${needed}`,
      ],
      note: 'Average spine thickness varies a lot between paperbacks and hardbacks, so measure a sample stack of your own books.',
    };
  },
  content: {
    formula: [
      'Books per shelf = floor(shelf width × fill ÷ 100 ÷ spine thickness)',
      'Books that fit = books per shelf × number of shelves',
      'Shelves needed = ceil(books you own ÷ books per shelf)',
    ],
    body: [
      'Planning a bookcase or checking whether your collection will fit is a width problem. Divide the usable width of a shelf by the average thickness of a book, and leave a little slack so books are easy to remove.',
      'Spine thickness is the number that moves the answer most. Stack ten typical books, measure the stack and divide by ten for a good average.',
      'Everything runs in your browser and nothing is stored. See also the book reading time and reading goal calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How many books fit on a 36 inch shelf?', a: 'At 1 inch per book and 90% fill, the usable width is 32.4 inches, so 32 books fit on each shelf.' },
      { q: 'How many books fit on 5 shelves?', a: '32 books per shelf × 5 shelves = 160 books.' },
      { q: 'How many shelves do 200 books need?', a: '200 ÷ 32 = 6.25, rounded up to 7 shelves.' },
      { q: 'Why not fill the shelf to 100%?', a: 'A fully packed shelf is hard to use. 90% leaves a gap for pulling a book out, but you can set any fill from 1 to 100.' },
    ],
    sources: [],
  },
  related: ['book-reading-time', 'reading-goal', 'square-footage'],
  examples: [
    // 36*0.9 = 32.4 / 1 = 32.4 -> 32 per shelf; 32*5 = 160; ceil(200/32) = ceil(6.25) = 7
    { values: { width: 36, shelves: 5, thickness: 1, fill: 90, books: 200 }, expect: { total: 160, perShelf: 32, needed: 7 }, tolerance: 1e-6 },
    // 30*1 = 30 / 1.5 = 20 per shelf; 20*4 = 80; ceil(50/20) = 3
    { values: { width: 30, shelves: 4, thickness: 1.5, fill: 100, books: 50 }, expect: { total: 80, perShelf: 20, needed: 3 }, tolerance: 1e-6 },
  ],
});
