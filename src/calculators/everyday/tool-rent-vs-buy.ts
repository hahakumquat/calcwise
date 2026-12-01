import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'tool-rent-vs-buy',
  title: 'Rent vs Buy a Tool Calculator',
  category: 'everyday',
  description: 'Should you rent or buy a tool such as a pressure washer or tile saw? Compare total rental cost with buying, and find how many rental days make buying worth it.',
  keywords: ['rent vs buy a tool', 'should i rent or buy a tool', 'tool rental vs buying', 'pressure washer rent or buy', 'power tool break even'],
  updated: '2026-12-01',
  inputs: [
    { id: 'rate', label: 'Rental price per day', type: 'number', prefix: '$', default: 60, min: 0.01, step: 5, info: 'The daily rate at your rental shop.' },
    { id: 'days', label: 'Rental days each time', type: 'number', default: 1, min: 1, step: 1, info: 'How many days you keep the tool on a typical job.' },
    { id: 'uses', label: 'Jobs a year', type: 'number', default: 2, min: 0, step: 1, info: 'How often you would need the tool in a year.' },
    { id: 'price', label: 'Purchase price', type: 'number', prefix: '$', default: 250, min: 0, step: 10, info: 'What the tool costs to buy, including tax.' },
    { id: 'years', label: 'Years you would keep it', type: 'number', default: 5, min: 1, step: 1, info: 'The period to compare over.' },
    { id: 'resale', label: 'Resale value at the end', type: 'number', prefix: '$', default: 50, min: 0, step: 10, info: 'Your own estimate of what you could sell it for. Use 0 if unsure.' },
    { id: 'upkeep', label: 'Upkeep a year', type: 'number', prefix: '$', default: 10, min: 0, step: 5, info: 'Oil, blades, fuel or storage costs for owning it.' },
  ],
  outputs: [
    { id: 'saving', label: 'Buying saves (renting if negative)', format: 'currency', primary: true, info: 'Total rental cost − total cost of buying.' },
    { id: 'rentTotal', label: 'Renting over the period', format: 'currency', info: 'Rate × days × jobs a year × years.' },
    { id: 'buyTotal', label: 'Buying over the period', format: 'currency', info: 'Price − resale + upkeep × years.' },
    { id: 'breakDays', label: 'Break-even rental days', format: 'number', precision: 0, info: 'Total cost of buying ÷ daily rate, rounded up.' },
    { id: 'totalDays', label: 'Rental days you expect', format: 'number', precision: 0, info: 'Days each time × jobs a year × years.' },
  ],
  compute: (v) => {
    const r = num(v.rate), d = num(v.days), u = num(v.uses), p = num(v.price), y = num(v.years), s = num(v.resale), k = num(v.upkeep);
    if ([r, d, u, p, y, s, k].some((x) => x === null)) return { saving: null };
    if (r! <= 0 || d! < 1 || u! < 0 || p! < 0 || y! < 1 || s! < 0 || k! < 0) {
      return { saving: null, error: 'Enter a rental price above 0, at least 1 day and 1 year, and other values of 0 or more.' };
    }
    if (s! > p!) {
      return { saving: null, error: 'Resale value cannot be higher than the purchase price.' };
    }
    const totalDays = d! * u! * y!;
    const rentTotal = r! * totalDays;
    const buyTotal = p! - s! + k! * y!;
    const saving = rentTotal - buyTotal;
    const breakDays = Math.ceil(buyTotal / r! - 1e-9);
    return {
      saving,
      rentTotal,
      buyTotal,
      breakDays,
      totalDays,
      tone: saving >= 0 ? 'good' : 'warn',
      badge: saving >= 0 ? 'Buying is cheaper' : 'Renting is cheaper',
      chart: {
        type: 'bar',
        title: `Total cost over ${fmt(y!)} years`,
        categories: ['Renting', 'Buying'],
        series: [{ name: 'Dollars', values: [+rentTotal.toFixed(2), +buyTotal.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Rental days = ${fmt(d!)} × ${fmt(u!)} × ${fmt(y!)} = ${fmt(totalDays)}`,
        `Renting = $${fmt(r!)} × ${fmt(totalDays)} = $${fmt(+rentTotal.toFixed(2))}`,
        `Buying = $${fmt(p!)} − $${fmt(s!)} + $${fmt(k!)} × ${fmt(y!)} = $${fmt(+buyTotal.toFixed(2))}`,
        `Buying saves = $${fmt(+rentTotal.toFixed(2))} − $${fmt(+buyTotal.toFixed(2))} = $${fmt(+saving.toFixed(2))}`,
        `Break-even days = $${fmt(+buyTotal.toFixed(2))} ÷ $${fmt(r!)}, rounded up = ${fmt(breakDays)}`,
      ],
      note: 'Trips to the rental shop, storage space and the chance a cheap tool is lower quality than a rental are not counted. Rental shops often offer half-day or weekly rates, so use the rate that fits your jobs.',
    };
  },
  content: {
    formula: [
      'Rental days = days each time × jobs a year × years',
      'Renting = daily rate × rental days',
      'Buying = purchase price − resale value + upkeep a year × years',
      'Buying saves = renting − buying',
      'Break-even days = buying cost ÷ daily rate, rounded up',
    ],
    body: [
      'Renting is a good deal for a tool you use once. Buying wins once you would rent it often enough that the rental fees add up to more than the tool costs to own.',
      'The break-even days figure is the simplest guide. If you expect to need the tool for more days than that over the period you will keep it, buying is cheaper. If you are close, renting avoids storage and upkeep.',
      'Everything runs in your browser and nothing is stored. For a similar decision on a seasonal tool, see the snow removal payback calculator, and for gear try the ski rental vs buy calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How many days will I rent over 5 years?', a: '1 day × 2 jobs × 5 years is 10 rental days.' },
      { q: 'What does renting cost in total?', a: '10 days × $60 is $600.' },
      { q: 'What does buying cost in total?', a: '$250 − $50 resale + $10 × 5 years of upkeep is $250.' },
      { q: 'Which is cheaper?', a: 'Buying, by $600 − $250 = $350.' },
      { q: 'How many rental days make buying worth it?', a: '$250 ÷ $60 is 4.2, so 5 rental days. You expect 10.' },
    ],
    sources: [],
  },
  related: ['snow-removal-payback', 'ski-rental-vs-buy', 'cost-per-use'],
  examples: [
    // days 1*2*5=10; rent 600; buy 250-50+50=250; saving 350; 250/60=4.17 -> 5
    { values: { rate: 60, days: 1, uses: 2, price: 250, years: 5, resale: 50, upkeep: 10 }, expect: { totalDays: 10, rentTotal: 600, buyTotal: 250, saving: 350, breakDays: 5 }, tolerance: 1e-6 },
    // days 2*1*4=8; rent 45*8=360; buy 400-100+0=300; saving 60; 300/45=6.67 -> 7
    { values: { rate: 45, days: 2, uses: 1, price: 400, years: 4, resale: 100, upkeep: 0 }, expect: { totalDays: 8, rentTotal: 360, buyTotal: 300, saving: 60, breakDays: 7 }, tolerance: 1e-6 },
    // days 1*1*3=3; rent 120; buy 300-0+60=360; saving -240; 360/40=9
    { values: { rate: 40, days: 1, uses: 1, price: 300, years: 3, resale: 0, upkeep: 20 }, expect: { totalDays: 3, rentTotal: 120, buyTotal: 360, saving: -240, breakDays: 9 }, tolerance: 1e-6 },
  ],
});
