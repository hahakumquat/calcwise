import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 1) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'pet-boarding-vs-sitter',
  title: 'Pet Boarding vs Pet Sitter Cost Calculator',
  category: 'everyday',
  description: 'Compare boarding your pet with paying a sitter to visit your home while you travel. See both totals, the difference and which option costs less.',
  keywords: ['pet boarding vs pet sitter', 'dog boarding vs sitter cost', 'cat sitter vs boarding', 'pet care while traveling cost', 'kennel vs in-home sitter'],
  updated: '2026-11-30',
  inputs: [
    { id: 'nights', label: 'Nights away', type: 'number', default: 7, min: 1, max: 120, step: 1, suffix: 'nights', info: 'How many nights your pet needs care.' },
    { id: 'boarding', label: 'Boarding per night', type: 'number', prefix: '$', default: 45, min: 0, step: 5, info: 'The facility rate for one pet for one night.' },
    { id: 'visit', label: 'Sitter rate per visit', type: 'number', prefix: '$', default: 25, min: 0, step: 5, info: 'What the sitter charges for one visit to your home.' },
    { id: 'visits', label: 'Sitter visits per day', type: 'number', default: 2, min: 1, max: 6, step: 1, info: 'Dogs often need 2 or 3 visits a day, cats often 1.' },
    { id: 'extra', label: 'Second pet fee per night (boarding)', type: 'number', prefix: '$', default: 0, min: 0, step: 5, info: 'Extra boarding charge per night for a second pet. Leave at 0 for one pet. Sitters often charge a smaller add-on, which is not included.' },
  ],
  outputs: [
    { id: 'diff', label: 'Difference', format: 'currency', primary: true, info: 'Sitter total minus boarding total. Positive means boarding is cheaper.' },
    { id: 'boardTotal', label: 'Boarding total', format: 'currency', info: '(Boarding per night + second pet fee) × nights.' },
    { id: 'sitterTotal', label: 'Sitter total', format: 'currency', info: 'Rate per visit × visits per day × nights.' },
    { id: 'cheaper', label: 'Cheaper option', format: 'text', info: 'Whichever total is lower.' },
  ],
  compute: (v) => {
    const n = num(v.nights), b = num(v.boarding), r = num(v.visit), k = num(v.visits), e = num(v.extra);
    if ([n, b, r, k, e].some((x) => x === null)) return { diff: null };
    if (n! < 1 || b! < 0 || r! < 0 || k! < 1 || e! < 0) return { diff: null };
    const boardTotal = (b! + e!) * n!;
    const sitterTotal = r! * k! * n!;
    const diff = sitterTotal - boardTotal;
    const cheaper = diff > 0 ? 'Boarding' : diff < 0 ? 'Pet sitter' : 'Same cost';
    return {
      diff,
      boardTotal,
      sitterTotal,
      cheaper,
      tone: 'good',
      badge: diff === 0 ? 'Both cost the same' : `${cheaper} is cheaper by ${money(Math.abs(diff))}`,
      note: `Boarding comes to ${money(boardTotal)} and a sitter comes to ${money(sitterTotal)} for ${fmt(n!, 0)} nights. Price is only part of the choice: think about your pet's temperament, medical needs and vaccination rules too.`,
      chart: {
        type: 'bar' as const,
        title: 'Total cost for the trip',
        categories: ['Boarding', 'Pet sitter'],
        series: [{ name: 'Cost', values: [boardTotal, sitterTotal] }],
        format: { format: 'currency' as const },
        highlight: diff >= 0 ? 0 : 1,
      },
      steps: [
        `Boarding = (${money(b!)} + ${money(e!)}) × ${fmt(n!, 0)} nights = ${money(boardTotal)}`,
        `Sitter = ${money(r!)} × ${fmt(k!, 0)} visits × ${fmt(n!, 0)} nights = ${money(sitterTotal)}`,
        `Difference = ${money(sitterTotal)} − ${money(boardTotal)} = ${money(diff)}`,
      ],
    };
  },
  content: {
    formula: [
      'Boarding total = (boarding per night + second pet fee) × nights',
      'Sitter total = rate per visit × visits per day × nights',
    ],
    body: [
      'Boarding is usually priced per night, while a sitter is priced per visit. That means the cheaper option changes with how many visits your pet needs each day. A cat that needs one visit can be much cheaper with a sitter, while a dog that needs three visits can cost more than a kennel.',
      'Example: 7 nights of boarding at $45 is $315. A sitter at $25 a visit, twice a day for 7 nights, is $25 × 2 × 7 = $350. Boarding is $35 cheaper in that case.',
      'The totals leave out tips, holiday surcharges, vaccination costs and travel to drop off your pet. A sitter keeps your pet at home and your house looked after, which some owners value more than a small saving. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is boarding or a pet sitter cheaper?', a: 'With the defaults, 7 nights of boarding costs $315 and a sitter visiting twice a day costs $350, so boarding is $35 cheaper.' },
      { q: 'How is the sitter total worked out?', a: 'Rate per visit times visits per day times nights. At $25, 2 visits and 7 nights that is $350.' },
      { q: 'What does the second pet fee do?', a: 'It is added to the boarding rate for each night. Leave it at 0 for one pet.' },
    ],
  },
  related: ['pet-lifetime-cost', 'pet-food-duration', 'house-guest-cost'],
  examples: [
    // boarding 45*7 = 315; sitter 25*2*7 = 350; diff 35
    { values: { nights: 7, boarding: 45, visit: 25, visits: 2, extra: 0 }, expect: { boardTotal: 315, sitterTotal: 350, diff: 35 }, tolerance: 1e-9 },
    // boarding (50+10)*5 = 300; sitter 30*1*5 = 150; diff -150
    { values: { nights: 5, boarding: 50, visit: 30, visits: 1, extra: 10 }, expect: { boardTotal: 300, sitterTotal: 150, diff: -150 }, tolerance: 1e-9 },
  ],
});
