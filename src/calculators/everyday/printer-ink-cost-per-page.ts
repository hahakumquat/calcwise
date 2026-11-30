import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'printer-ink-cost-per-page',
  title: 'Printer Ink Cost Per Page Calculator',
  category: 'everyday',
  description: 'Work out what each printed page costs from cartridge price, page yield and paper. See monthly and yearly cost and how it compares with a print shop.',
  keywords: ['printer ink cost per page', 'cost to print a page at home', 'home printing vs print shop', 'cartridge page yield cost', 'yearly printing cost'],
  updated: '2026-11-30',
  inputs: [
    { id: 'cartridge', label: 'Cartridge price', type: 'number', prefix: '$', default: 25, min: 0, step: 1, info: 'Price of one ink or toner cartridge.' },
    { id: 'yield', label: 'Page yield', type: 'number', suffix: 'pages', default: 200, min: 1, step: 10, info: 'Pages per cartridge, as stated on the box. Real use can differ.' },
    { id: 'ream', label: 'Paper ream price', type: 'number', prefix: '$', default: 6, min: 0, step: 0.5, info: 'Price of one ream of paper.' },
    { id: 'sheets', label: 'Sheets per ream', type: 'number', default: 500, min: 1, step: 50, info: 'A standard ream is 500 sheets.' },
    { id: 'pages', label: 'Pages per month', type: 'number', default: 60, min: 0, step: 5, info: 'How many pages you print in a typical month.' },
    { id: 'shop', label: 'Print shop price per page', type: 'number', prefix: '$', default: 0.2, min: 0, step: 0.01, info: 'What a shop charges per page.' },
  ],
  outputs: [
    { id: 'perPage', label: 'Cost per page', format: 'currency', precision: 3, primary: true, info: 'Cartridge ÷ yield + ream ÷ sheets.' },
    { id: 'month', label: 'Cost per month', format: 'currency', info: 'Cost per page × pages per month.' },
    { id: 'year', label: 'Cost per year', format: 'currency', info: 'Monthly cost × 12.' },
    { id: 'saveYear', label: 'Saving vs print shop per year', format: 'currency', info: '(Shop price − cost per page) × pages × 12. Negative means the shop is cheaper.' },
  ],
  compute: (v) => {
    const c = num(v.cartridge), y = num(v.yield), r = num(v.ream), s = num(v.sheets), p = num(v.pages), shop = num(v.shop);
    if ([c, y, r, s, p, shop].some((x) => x === null)) return { perPage: null };
    if (c! < 0 || y! <= 0 || r! < 0 || s! <= 0 || p! < 0 || shop! < 0) return { perPage: null, error: 'Enter a page yield and sheets per ream above 0, and prices and pages of 0 or more.' };
    const ink = c! / y!, paper = r! / s!;
    const perPage = ink + paper;
    const month = perPage * p!;
    const year = month * 12;
    const shopYear = shop! * p! * 12;
    const saveYear = shopYear - year;
    return {
      perPage,
      month,
      year,
      saveYear,
      tone: saveYear >= 0 ? 'good' : 'warn',
      badge: saveYear >= 0 ? `Home saves $${fmt(+saveYear.toFixed(2))} a year` : `Shop is $${fmt(+(-saveYear).toFixed(2))} cheaper a year`,
      chart: {
        type: 'bar',
        title: 'Printing cost per year',
        categories: ['Home', 'Print shop'],
        series: [{ name: 'Dollars', values: [+year.toFixed(2), +shopYear.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Ink per page = $${fmt(c!)} ÷ ${fmt(y!)} = $${fmt(+ink.toFixed(4))}`,
        `Paper per page = $${fmt(r!)} ÷ ${fmt(s!)} = $${fmt(+paper.toFixed(4))}`,
        `Cost per page = $${fmt(+ink.toFixed(4))} + $${fmt(+paper.toFixed(4))} = $${fmt(+perPage.toFixed(4))}`,
        `Per month = $${fmt(+perPage.toFixed(4))} × ${fmt(p!)} = $${fmt(+month.toFixed(2))}; per year = $${fmt(+year.toFixed(2))}`,
        `Shop per year = $${fmt(shop!)} × ${fmt(p! * 12)} = $${fmt(+shopYear.toFixed(2))}; difference = $${fmt(+saveYear.toFixed(2))}`,
      ],
      note: 'Box page yields are measured on test pages, so heavy photo or colour printing uses more ink. The calculation also leaves out the printer itself and the ink some printers use for cleaning.',
    };
  },
  content: {
    formula: [
      'Cost per page = cartridge price ÷ page yield + ream price ÷ sheets per ream',
      'Cost per month = cost per page × pages per month',
      'Cost per year = cost per month × 12',
      'Saving vs shop per year = (shop price − cost per page) × pages per month × 12',
    ],
    body: [
      'Printing cost has two parts: the ink or toner and the paper. Divide each by how many pages it covers and add them to get the cost of one page.',
      'Page yield comes from the box and is a guide, so use your own experience if your pages are heavier than the test page. Then multiply by how much you print to see the monthly and yearly cost.',
      'The shop comparison shows whether printing at home beats a print shop at your volume. Everything runs in your browser and nothing is stored. For related costs see the holiday card cost and 3D print cost calculators.',
    ],
    sections: [],
    faq: [
      { q: 'What does one printed page cost at the default prices?', a: 'A $25 cartridge with a 200-page yield is $0.125 a page, and a $6 ream of 500 sheets adds $0.012. Together that is $0.137 a page.' },
      { q: 'How much is 60 pages a month?', a: '60 pages cost $8.22 a month, or $98.64 a year.' },
      { q: 'Is it cheaper than a print shop at $0.20 a page?', a: 'Yes at these inputs. A shop would charge $144.00 for 720 pages a year, so printing at home saves $45.36.' },
      { q: 'Why might my real cost be higher?', a: 'Box yields come from standard test pages. Photos, dense colour and cleaning cycles can use more ink than the box suggests.' },
    ],
    sources: [],
  },
  related: ['holiday-card-cost', '3d-print-cost', 'unit-price'],
  examples: [
    // 25/200 = 0.125; 6/500 = 0.012; per page 0.137; *60 = 8.22; *12 = 98.64; shop 0.2*720 = 144; save 45.36
    { values: { cartridge: 25, yield: 200, ream: 6, sheets: 500, pages: 60, shop: 0.2 }, expect: { perPage: 0.137, month: 8.22, year: 98.64, saveYear: 45.36 }, tolerance: 1e-6 },
    // 40/400 = 0.1; 10/500 = 0.02; 0.12; *100 = 12; *12 = 144; shop 0.1*1200 = 120; save -24
    { values: { cartridge: 40, yield: 400, ream: 10, sheets: 500, pages: 100, shop: 0.1 }, expect: { perPage: 0.12, month: 12, year: 144, saveYear: -24 }, tolerance: 1e-6 },
  ],
});
