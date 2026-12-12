import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'valentines-day-spend',
  title: "Valentine's Day Spend Calculator",
  category: 'finance',
  description: "Add up your Valentine's Day gift, dinner, flowers and extras, then see if you are over budget and what share of your monthly take-home pay it takes.",
  keywords: ["how much to spend on valentine's day", "valentine's day budget calculator", "valentine's day spending total", 'valentines day cost', "valentine's day budget"],
  updated: '2026-12-12',
  inputs: [
    { id: 'gift', label: 'Partner gift', type: 'number', prefix: '$', default: 80, min: 0, step: 5, info: 'What you plan to spend on the main gift for your partner.' },
    { id: 'dinner', label: 'Dinner or date', type: 'number', prefix: '$', default: 120, min: 0, step: 5, info: 'Restaurant, tickets or anything else for the date itself, including tip.' },
    { id: 'flowers', label: 'Flowers', type: 'number', prefix: '$', default: 60, min: 0, step: 5, info: 'Flowers or a plant, including delivery.' },
    { id: 'extras', label: 'Cards and extras', type: 'number', prefix: '$', default: 20, min: 0, step: 1, info: 'Cards, chocolate, wrapping and other small things.' },
    { id: 'others', label: 'Other recipients', type: 'number', default: 3, min: 0, step: 1, info: 'Kids, friends, coworkers or family you are also buying for.' },
    { id: 'each', label: 'Spend per other recipient', type: 'number', prefix: '$', default: 15, min: 0, step: 1, info: 'Average amount for each of those people.' },
    { id: 'budget', label: 'Your budget', type: 'number', prefix: '$', default: 250, min: 0, step: 10, info: 'The most you want to spend in total.' },
    { id: 'takeHome', label: 'Monthly take-home pay', type: 'number', prefix: '$', default: 4000, min: 1, step: 100, info: 'Your pay after tax for a typical month.' },
  ],
  outputs: [
    { id: 'total', label: 'Total spend', format: 'currency', primary: true, info: 'Gift + dinner + flowers + extras + other recipients × spend each.' },
    { id: 'overBudget', label: 'Over (+) or under (−) budget', format: 'currency', info: 'Total spend minus your budget. Negative means you are under budget.' },
    { id: 'share', label: 'Share of monthly take-home', format: 'percent', precision: 2, info: 'Total spend ÷ monthly take-home pay.' },
    { id: 'others$', label: 'Spend on other recipients', format: 'currency', info: 'Other recipients × spend per person.' },
  ],
  compute: (v) => {
    const gift = num(v.gift);
    const dinner = num(v.dinner);
    const flowers = num(v.flowers);
    const extras = num(v.extras);
    const n = num(v.others);
    const each = num(v.each);
    const budget = num(v.budget);
    const takeHome = num(v.takeHome);
    if ([gift, dinner, flowers, extras, n, each, budget, takeHome].some((x) => x === null)) return { total: null };
    if (gift! < 0 || dinner! < 0 || flowers! < 0 || extras! < 0 || n! < 0 || each! < 0 || budget! < 0 || takeHome! <= 0) return { total: null };
    const others = n! * each!;
    const total = gift! + dinner! + flowers! + extras! + others;
    const over = total - budget!;
    const share = total / takeHome!;
    const within = over <= 0;
    return {
      total,
      overBudget: over,
      share,
      'others$': others,
      tone: within ? ('good' as const) : ('warn' as const),
      badge: within ? 'Within budget' : 'Over budget',
      note: within
        ? `Your total is $${fmt(total, 2)}, which is $${fmt(-over, 2)} under your $${fmt(budget!, 2)} budget and ${fmt(share * 100, 2)}% of a month's take-home pay.`
        : `Your total is $${fmt(total, 2)}, which is $${fmt(over, 2)} over your $${fmt(budget!, 2)} budget and ${fmt(share * 100, 2)}% of a month's take-home pay.`,
      chart: {
        type: 'bar',
        title: "Where the Valentine's Day money goes ($)",
        categories: ['Partner gift', 'Dinner', 'Flowers', 'Cards and extras', 'Other people'],
        series: [{ name: 'Spend', values: [gift!, dinner!, flowers!, extras!, others] }],
        format: { format: 'currency' },
      },
      steps: [
        `Other recipients = ${fmt(n!)} × $${fmt(each!, 2)} = $${fmt(others, 2)}`,
        `Total = $${fmt(gift!, 2)} + $${fmt(dinner!, 2)} + $${fmt(flowers!, 2)} + $${fmt(extras!, 2)} + $${fmt(others, 2)} = $${fmt(total, 2)}`,
        `Over budget = $${fmt(total, 2)} − $${fmt(budget!, 2)} = $${fmt(over, 2)}`,
        `Share of take-home = $${fmt(total, 2)} ÷ $${fmt(takeHome!, 2)} = ${fmt(share * 100, 3)}%`,
      ],
    };
  },
  content: {
    formula: [
      'Total = gift + dinner + flowers + cards and extras + (other recipients × spend each)',
      'Over budget = total − budget',
      'Share of take-home = total ÷ monthly take-home pay',
    ],
    body: [
      "Valentine's Day spending hides in small pieces: a card here, flowers there, a dinner that quietly doubles once the tip and drinks are in. This calculator adds every piece into one total so you can compare it with the budget you set before the day.",
      'It also shows the total as a share of one month of take-home pay, which is a better gut check than the dollar figure alone. With the defaults, $325 is 8.125% of a $4,000 month and $75 more than a $250 budget.',
      'Everything runs in your browser and nothing is stored.',
    ],
    sections: [
      {
        heading: 'Keeping the total under control',
        paragraphs: [
          'Set the budget first, then work backwards: pick the one or two things that matter most and trim the rest. Booking dinner for a weeknight, or cooking at home, often saves more than any other single change.',
        ],
      },
    ],
    faq: [
      { q: "How much should I spend on Valentine's Day?", a: "There is no right number. A common rule is to keep one-off holiday spending to a small slice of a month's take-home pay. With the defaults, a $325 total is 8.125% of a $4,000 month." },
      { q: 'How is the total worked out?', a: 'It is the gift, dinner, flowers and extras added together, plus the number of other recipients times what you spend on each. With the defaults, 80 + 120 + 60 + 20 + 3 × 15 = $325.' },
      { q: 'How do I know if I am over budget?', a: 'Subtract your budget from the total. With a $250 budget and a $325 total, you are $75 over. A negative result means you are under budget.' },
      { q: 'Does this include tax and tip?', a: 'Only if you include them in the amounts you enter. Add tip and delivery to the dinner and flowers boxes for a realistic total.' },
    ],
  },
  related: ['gift-budget', 'holiday-spending-total', 'date-night-budget', 'wedding-budget'],
  examples: [
    // others 3 × 15 = 45; total 80 + 120 + 60 + 20 + 45 = 325; over 325 − 250 = 75; share 325 ÷ 4000 = 0.08125.
    { values: { gift: 80, dinner: 120, flowers: 60, extras: 20, others: 3, each: 15, budget: 250, takeHome: 4000 }, expect: { total: 325, overBudget: 75, share: 0.08125, 'others$': 45 }, tolerance: 1e-9 },
    // no other recipients; total 50 + 60 + 30 + 10 = 150; under budget 150 − 200 = −50; share 150 ÷ 3000 = 0.05.
    { values: { gift: 50, dinner: 60, flowers: 30, extras: 10, others: 0, each: 15, budget: 200, takeHome: 3000 }, expect: { total: 150, overBudget: -50, share: 0.05, 'others$': 0 }, tolerance: 1e-9 },
  ],
});
