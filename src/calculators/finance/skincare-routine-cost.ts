import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const PRODUCTS = [
  { id: 'cleanser', name: 'Cleanser', price: 14, months: 2 },
  { id: 'moisturizer', name: 'Moisturizer', price: 28, months: 3 },
  { id: 'sunscreen', name: 'Sunscreen', price: 16, months: 2 },
  { id: 'serum', name: 'Serum', price: 35, months: 3 },
  { id: 'treatment', name: 'Treatment', price: 40, months: 4 },
];

const productInputs = PRODUCTS.flatMap((p) => [
  { id: `${p.id}Price`, label: `${p.name} price`, type: 'number' as const, prefix: '$', default: p.price, min: 0, step: 0.5, info: `What one ${p.name.toLowerCase()} costs, including tax. Enter 0 to leave it out.` },
  { id: `${p.id}Months`, label: `${p.name} lasts`, type: 'number' as const, suffix: 'months', default: p.months, min: 0.5, step: 0.5, info: `How many months one ${p.name.toLowerCase()} lasts before you buy another. Note the open date to find out.` },
]);

export default defineCalculator({
  slug: 'skincare-routine-cost',
  title: 'Skincare Routine Cost Calculator',
  category: 'finance',
  description: 'Add up what your skincare routine costs per month and per year, see which product costs the most, and what five years of it adds up to.',
  keywords: ['skincare routine cost', 'how much does a skincare routine cost per year', 'skincare budget calculator', 'monthly skincare spending', 'cost of skincare products'],
  updated: '2026-12-11',
  inputs: [
    ...productInputs,
    { id: 'extras', label: 'Monthly extras (facials, masks)', type: 'number', prefix: '$', default: 0, min: 0, step: 5, optional: true, info: 'Anything else you spend each month on skincare, such as facials or sheet masks. Leave blank for none.' },
  ],
  outputs: [
    { id: 'annual', label: 'Total per year', format: 'currency', primary: true, info: 'Each product’s price × 12 ÷ months it lasts, added up, plus monthly extras × 12.' },
    { id: 'monthly', label: 'Per month', format: 'currency', info: 'Total per year ÷ 12.' },
    { id: 'topName', label: 'Most expensive product', format: 'text', info: 'The product with the highest yearly cost.' },
    { id: 'topAnnual', label: 'Its cost per year', format: 'currency', info: 'The yearly cost of that product alone.' },
    { id: 'topShare', label: 'Its share of the total', format: 'percent', precision: 1, info: 'That product’s yearly cost ÷ total per year.' },
    { id: 'five', label: 'Total over 5 years', format: 'currency', info: 'Total per year × 5, with no price rises.' },
  ],
  compute: (v) => {
    const rows: { name: string; price: number; months: number; annual: number }[] = [];
    for (const p of PRODUCTS) {
      const price = num(v[`${p.id}Price`]);
      const months = num(v[`${p.id}Months`]);
      if (price === null && months === null) continue;
      if (price === null || price < 0) return { annual: null };
      if (price === 0) continue;
      if (months === null || months < 0.5) return { annual: null, error: 'Each product needs to last at least half a month.' };
      rows.push({ name: p.name, price, months, annual: (price * 12) / months });
    }
    const extrasRaw = num(v.extras);
    const extras = extrasRaw ?? 0;
    if (extras < 0) return { annual: null };
    if (rows.length === 0 && extras === 0) return { annual: null, error: 'Enter at least one product price above $0, or a monthly extra.' };
    const productTotal = rows.reduce((s, r) => s + r.annual, 0);
    const annual = productTotal + extras * 12;
    const monthly = annual / 12;
    const five = annual * 5;
    const top = rows.reduce<(typeof rows)[number] | null>((b, r) => (!b || r.annual > b.annual ? r : b), null);
    const shownName = top ? top.name : 'None';
    const shownAnnual = top ? top.annual : 0;
    const topShare = shownAnnual / annual;
    const tone: 'good' | 'ok' | 'warn' | 'bad' = annual < 300 ? 'good' : annual < 700 ? 'ok' : annual < 1500 ? 'warn' : 'bad';
    const cats = rows.map((r) => r.name);
    const vals = rows.map((r) => r.annual);
    if (extras > 0) {
      cats.push('Extras');
      vals.push(extras * 12);
    }
    return {
      annual,
      monthly,
      topName: shownName,
      topAnnual: shownAnnual,
      topShare,
      five,
      tone,
      badge: `${money(annual, 0)} a year on skincare`,
      note: `Your routine costs ${money(annual)} a year, or ${money(monthly)} a month. The most expensive product is ${shownName} at ${money(shownAnnual)} a year (${(topShare * 100).toFixed(1)}% of the total). Change a price to compare a cheaper option.`,
      chart: {
        type: 'bar',
        title: 'Cost per year, by product',
        categories: cats,
        series: [{ name: 'Per year', values: vals }],
        format: { format: 'currency' },
        highlight: vals.indexOf(Math.max(...vals)),
      },
      steps: [
        ...rows.map((r) => `${r.name} = ${money(r.price)} × 12 ÷ ${r.months} months = ${money(r.annual)} a year`),
        ...(extras > 0 ? [`Extras = ${money(extras)} × 12 = ${money(extras * 12)} a year`] : []),
        `Total per year = ${money(annual)}`,
        `Per month = ${money(annual)} ÷ 12 = ${money(monthly)}`,
        `5 years = ${money(annual)} × 5 = ${money(five)}`,
      ],
    };
  },
  content: {
    formula: [
      'Product per year = price × 12 ÷ months one product lasts',
      'Total per year = sum of products + monthly extras × 12',
      'Per month = total per year ÷ 12',
    ],
    body: [
      'A skincare routine is a handful of small purchases that each run out at a different speed. This calculator converts every product into a yearly cost based on how long one bottle lasts, then adds them up so you can see the whole routine as one number.',
      'With the defaults, a $14 cleanser every two months is $84 a year, a $28 moisturizer every three months is $112, a $16 sunscreen every two months is $96, a $35 serum every three months is $140 and a $40 treatment every four months is $120. That is $552 a year, or $46 a month. The serum is the biggest line at 25.4% of the total.',
      'Set a product price to 0 to leave it out, and use the extras box for facials or masks. To compare a cheaper alternative, change the price row and see how the total moves. The page counts only what you enter, so include tax if you pay it. It gives no medical or dermatology advice.',
    ],
    faq: [
      { q: 'How do I know how long a product lasts?', a: 'Write the open date on the bottle and note when it runs out. Use that gap in months. Until then, your best guess is fine.' },
      { q: 'Should I count sunscreen?', a: 'Yes, it is a regular purchase, so include it if you use it. This page gives no medical advice, so ask a dermatologist what suits your skin.' },
      { q: 'How much is a typical routine per year?', a: 'The defaults add up to $552 a year, or $46 a month. Your own routine will differ, so enter your real prices.' },
      { q: 'Does it include tax?', a: 'Only if you include it in the prices you enter.' },
      { q: 'How can I compare cheaper dupes?', a: 'Change the price on a row, such as the serum, and watch the yearly total and the share change. Keep the months the same if the product lasts as long.' },
      { q: 'What do the extras mean?', a: 'Extras are a monthly cost for things like facials or masks. They are multiplied by 12 and added to the yearly total.' },
    ],
    sources: [],
  },
  related: ['subscription-cost', 'cost-per-wear', 'latte-factor', 'no-spend-challenge'],
  examples: [
    // Defaults: 14×12/2 = 84; 28×12/3 = 112; 16×12/2 = 96; 35×12/3 = 140; 40×12/4 = 120; sum 552; ÷12 = 46; ×5 = 2,760; serum 140/552 = 0.253623.
    { values: { cleanserPrice: 14, cleanserMonths: 2, moisturizerPrice: 28, moisturizerMonths: 3, sunscreenPrice: 16, sunscreenMonths: 2, serumPrice: 35, serumMonths: 3, treatmentPrice: 40, treatmentMonths: 4, extras: 0 }, expect: { annual: 552, monthly: 46, topName: 'Serum', topAnnual: 140, topShare: 0.253623, five: 2760 }, tolerance: 1e-5 },
    // Cleanser 14 every 2 months = 84, plus extras 20 × 12 = 240: 324 a year; 27 a month.
    { values: { cleanserPrice: 14, cleanserMonths: 2, moisturizerPrice: 0, moisturizerMonths: 3, sunscreenPrice: 0, sunscreenMonths: 2, serumPrice: 0, serumMonths: 3, treatmentPrice: 0, treatmentMonths: 4, extras: 20 }, expect: { annual: 324, monthly: 27 }, tolerance: 1e-9 },
  ],
});
