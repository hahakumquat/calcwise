import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'pie-slices-needed',
  title: 'How Many Pies Do I Need? Slice Calculator',
  category: 'food',
  description: 'Work out how many pies to bake or buy for a holiday dinner from your guest count, slices per person and slices per pie, plus leftovers and total cost.',
  keywords: ['how many pies do i need', 'pie slices per person', 'thanksgiving pie calculator', 'how many pies for 20 people', 'pie servings calculator', 'holiday dessert quantity'],
  updated: '2026-11-30',
  inputs: [
    { id: 'guests', label: 'Guests eating pie', type: 'number', default: 14, min: 1, step: 1, info: 'Everyone who might take a slice, including you.' },
    { id: 'perGuest', label: 'Slices per guest', type: 'number', default: 1.5, min: 0.25, step: 0.25, info: 'Use 1 for a big meal, 1.5 if people try two flavours, 2 for a dessert-first crowd.' },
    { id: 'perPie', label: 'Slices per pie', type: 'number', default: 8, min: 1, step: 1, info: 'A standard 9 inch pie is usually cut into 8 slices. Cut 6 for big slices or 10 for thin ones.' },
    { id: 'price', label: 'Cost of one pie', type: 'number', prefix: '$', default: 12, min: 0, step: 0.5, info: 'Bakery price or the cost of ingredients for one pie.' },
  ],
  outputs: [
    { id: 'pies', label: 'Pies to get', format: 'integer', primary: true, info: 'Slices needed divided by slices per pie, rounded up to whole pies.' },
    { id: 'needed', label: 'Slices needed', format: 'integer', info: 'Guests × slices per guest, rounded up.' },
    { id: 'leftover', label: 'Spare slices', format: 'integer', info: 'Slices from the whole pies minus slices needed.' },
    { id: 'total', label: 'Total cost', format: 'currency', info: 'Pies × cost of one pie.' },
    { id: 'perGuestCost', label: 'Cost per guest', format: 'currency', info: 'Total cost divided by guests.' },
  ],
  compute: (v) => {
    const guests = num(v.guests), perGuest = num(v.perGuest), perPie = num(v.perPie), price = num(v.price);
    if ([guests, perGuest, perPie, price].some((x) => x === null)) return { pies: null };
    if (guests! < 1 || perGuest! <= 0 || perPie! < 1 || price! < 0) return { pies: null };
    const needed = Math.ceil(guests! * perGuest! - 1e-9);
    const pies = Math.ceil(needed / perPie! - 1e-9);
    const slices = pies * perPie!;
    const leftover = slices - needed;
    const total = pies * price!;
    const perGuestCost = total / guests!;
    return {
      pies,
      needed,
      leftover,
      total,
      perGuestCost,
      tone: 'good',
      badge: `${pies} pie${pies === 1 ? '' : 's'}`,
      chart: {
        type: 'bar',
        title: 'Slices needed vs slices you will have',
        categories: ['Needed', 'From whole pies'],
        series: [{ name: 'Slices', values: [needed, slices] }],
        format: { format: 'integer' },
      },
      steps: [
        `Slices needed = ${guests} × ${perGuest} = ${needed}`,
        `Pies = ${needed} ÷ ${perPie} = ${+(needed / perPie!).toFixed(2)}, rounded up to ${pies}`,
        `Spare slices = ${pies} × ${perPie} − ${needed} = ${leftover}`,
        `Cost = ${pies} × ${money(price!)} = ${money(total)} (${money(perGuestCost)} a guest)`,
      ],
      note: `Whole pies give you ${leftover} spare slice${leftover === 1 ? '' : 's'}. If you serve several flavours, split the pie count across them so no flavour runs out first.`,
    };
  },
  content: {
    formula: [
      'Slices needed = guests × slices per guest, rounded up',
      'Pies = slices needed ÷ slices per pie, rounded up',
      'Spare slices = pies × slices per pie − slices needed',
      'Total cost = pies × cost of one pie',
    ],
    body: [
      'Pie is sold and baked whole, so the only maths is rounding. Work out how many slices your guests will take, divide by the slices in a pie, and round up. One slice per guest is a fair start after a big meal, and a slice and a half covers people who want to try two flavours.',
      'For 14 guests at 1.5 slices each, you need 21 slices. A pie cut into 8 gives 3 pies, which is 24 slices and 3 spare. At $12 a pie, that is $36, or about $2.57 a guest.',
      'If you offer more than one flavour, divide the pie count between them. For the rest of the menu, try the holiday sides portions calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How many pies for 14 guests?', a: 'At 1.5 slices each that is 21 slices, so 3 pies cut into 8 slices. You will have 3 spare slices.' },
      { q: 'How many pies for 10 guests at 2 slices each?', a: '20 slices. With 6 slices per pie, that is 4 pies (24 slices), leaving 4 spare.' },
      { q: 'How many slices should I plan per person?', a: 'One slice per guest after a big meal, 1.5 if people sample more than one flavour, and 2 if dessert is the main event.' },
      { q: 'How much do the pies cost?', a: 'It is pies × the price you enter. Three pies at $12 are $36, which is $2.57 per guest for 14 guests.' },
    ],
    sources: [],
  },
  related: ['holiday-sides-portions', 'cookie-exchange', 'party-food-quantity', 'turkey-size', 'dinner-timeline'],
  examples: [
    // 14 × 1.5 = 21 slices; 21/8 = 2.625 -> 3 pies; 24 − 21 = 3 spare; 3 × 12 = 36; 36/14 = 2.571429
    { values: { guests: 14, perGuest: 1.5, perPie: 8, price: 12 }, expect: { pies: 3, needed: 21, leftover: 3, total: 36, perGuestCost: 2.571429 }, tolerance: 1e-5 },
    // 10 × 2 = 20; 20/6 = 3.33 -> 4 pies; 24 − 20 = 4; 4 × 10 = 40; 40/10 = 4
    { values: { guests: 10, perGuest: 2, perPie: 6, price: 10 }, expect: { pies: 4, needed: 20, leftover: 4, total: 40, perGuestCost: 4 }, tolerance: 1e-5 },
  ],
});
