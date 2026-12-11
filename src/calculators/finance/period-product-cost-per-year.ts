import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'period-product-cost-per-year',
  title: 'Period Product Cost Per Year Calculator',
  category: 'finance',
  description: 'Work out what period products cost per cycle, per year and over a lifetime from the pack price, items used and any extras like pain relief or liners.',
  keywords: ['how much do periods cost per year', 'period product cost calculator', 'tampon cost per year', 'pad cost per year', 'lifetime cost of periods'],
  updated: '2026-12-11',
  inputs: [
    { id: 'price', label: 'Price per pack', type: 'number', prefix: '$', default: 8, min: 0, step: 0.25, info: 'What one pack costs, including tax.' },
    { id: 'pack', label: 'Items per pack', type: 'number', default: 36, min: 1, max: 500, step: 1, info: 'How many tampons, pads, discs or liners come in one pack.' },
    { id: 'used', label: 'Items used per cycle', type: 'number', default: 20, min: 0, max: 200, step: 1, info: 'How many you use in a typical cycle.' },
    { id: 'cycles', label: 'Cycles per year', type: 'number', default: 12, min: 1, max: 20, step: 1, info: 'Most people have 12 or 13 a year. Use your own count.' },
    { id: 'other', label: 'Other monthly cost', type: 'number', prefix: '$', default: 5, min: 0, step: 0.5, info: 'Extras each month such as pain relief, liners or underwear. Use 0 if none.' },
    { id: 'years', label: 'Years', type: 'number', default: 30, min: 1, max: 60, step: 1, info: 'How many years to add up.' },
  ],
  outputs: [
    { id: 'perCycle', label: 'Cost per cycle', format: 'currency', primary: true, info: 'Cost per item × items used per cycle.' },
    { id: 'yearly', label: 'Cost per year', format: 'currency', info: 'Cost per cycle × cycles per year.' },
    { id: 'yearlyAll', label: 'Cost per year with extras', format: 'currency', info: 'Cost per year plus the other monthly cost × 12.' },
    { id: 'lifetime', label: 'Cost over the years', format: 'currency', info: 'Cost per year with extras × years, with no inflation.' },
    { id: 'perItem', label: 'Cost per item', format: 'currency', info: 'Price per pack ÷ items per pack.' },
  ],
  compute: (v) => {
    const price = num(v.price);
    const pack = num(v.pack);
    const used = num(v.used);
    const cycles = num(v.cycles);
    const other = num(v.other);
    const years = num(v.years);
    if (price === null || pack === null || used === null || cycles === null || other === null || years === null) return { perCycle: null };
    if (price < 0 || pack < 1 || used < 0 || cycles < 1 || other < 0 || years < 1) return { perCycle: null };
    const n = Math.round(years);
    const perItem = price / pack;
    const perCycle = perItem * used;
    const yearly = perCycle * cycles;
    const extras = other * 12;
    const yearlyAll = yearly + extras;
    const lifetime = yearlyAll * n;
    return {
      perCycle,
      yearly,
      yearlyAll,
      lifetime,
      perItem,
      tone: 'ok',
      badge: `${money(yearlyAll, 0)} a year`,
      note: `Products cost ${money(yearly)} a year and extras ${money(extras)}, so ${money(yearlyAll)} in all. Over ${n} years that is ${money(lifetime)}. This is only a cost calculation.`,
      chart: {
        type: 'donut',
        title: 'Where the yearly cost goes',
        slices: [
          { label: 'Period products', value: yearly },
          { label: 'Other costs', value: extras },
        ].filter((s) => s.value > 0),
        format: { format: 'currency' },
        centerLabel: 'Per year',
        centerValue: money(yearlyAll, 0),
      },
      steps: [
        `Cost per item = ${money(price)} ÷ ${pack} = ${money(perItem, 4)}`,
        `Per cycle = ${money(perItem, 4)} × ${used} = ${money(perCycle)}`,
        `Per year = ${money(perCycle)} × ${cycles} = ${money(yearly)}`,
        `With extras = ${money(yearly)} + ${money(other)} × 12 = ${money(yearlyAll)}`,
        `Over ${n} years = ${money(yearlyAll)} × ${n} = ${money(lifetime)}`,
      ],
    };
  },
  content: {
    formula: [
      'Cost per item = price per pack ÷ items per pack',
      'Cost per cycle = cost per item × items used per cycle',
      'Cost per year with extras = cost per cycle × cycles per year + other monthly cost × 12',
    ],
    body: [
      'Period products are a recurring cost that rarely gets added up. This calculator turns a pack price and your usual use into a cost per cycle, per year and over the years you choose.',
      'With the defaults, an $8.00 pack of 36 costs about $0.22 an item. Twenty items a cycle is $4.44, which is $53.33 over 12 cycles. Adding $5.00 a month for pain relief or liners brings it to $113.33 a year, or $3,400.00 over 30 years.',
      'The page works for any product, so enter your own price and count. It is a cost tool only and gives no medical advice. The figures ignore inflation and price changes.',
    ],
    faq: [
      { q: 'Does it work for cups, discs, pads or tampons?', a: 'Yes, any of them. Enter your own pack price and items per pack, and how many you use in a cycle.' },
      { q: 'Why cycles and not months?', a: 'Some people have 13 cycles a year, and others have fewer. Set the cycles per year to your own count. The extras use a flat 12 months.' },
      { q: 'Is this medical advice?', a: 'No. It only adds up costs from the numbers you enter.' },
      { q: 'How do I include reusable products?', a: 'Spread the purchase price over the number of cycles it will last and enter that as part of the other monthly cost, or as a pack with one item.' },
    ],
    sources: [],
  },
  related: ['razor-cost-per-shave', 'skincare-routine-cost', 'shampoo-cost-per-wash', 'toilet-paper-value'],
  examples: [
    // per item 8 ÷ 36 = 0.22222; per cycle × 20 = 4.44444; yearly × 12 = 53.3333; extras 5 × 12 = 60; yearly all 113.3333; × 30 = 3,400.
    { values: { price: 8, pack: 36, used: 20, cycles: 12, other: 5, years: 30 }, expect: { perItem: 0.222222, perCycle: 4.444444, yearly: 53.333333, yearlyAll: 113.333333, lifetime: 3400 }, tolerance: 1e-6 },
    // 10 ÷ 20 = 0.5; × 10 = 5; × 13 = 65; no extras; × 2 years = 130.
    { values: { price: 10, pack: 20, used: 10, cycles: 13, other: 0, years: 2 }, expect: { perItem: 0.5, perCycle: 5, yearly: 65, yearlyAll: 65, lifetime: 130 }, tolerance: 1e-9 },
  ],
});
