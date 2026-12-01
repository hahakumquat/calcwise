import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'lemonade-stand-profit',
  title: 'Lemonade Stand Profit Calculator',
  category: 'finance',
  description: 'Work out the profit of a lemonade stand: enter cups sold, price, ingredient cost per cup and set-up costs to get profit, break-even cups and margin per cup.',
  keywords: ['lemonade stand profit', 'lemonade stand break even', 'how many cups to break even', 'kids business profit', 'lemonade stand math'],
  updated: '2026-12-01',
  inputs: [
    { id: 'cups', label: 'Cups sold', type: 'number', default: 60, min: 0, step: 1, info: 'How many cups you sold or expect to sell.' },
    { id: 'price', label: 'Price per cup', type: 'number', prefix: '$', default: 1.5, min: 0, step: 0.25, info: 'What you charge for one cup.' },
    { id: 'cost', label: 'Ingredients and cup cost per cup', type: 'number', prefix: '$', default: 0.35, min: 0, step: 0.05, info: 'Lemons, sugar, ice and the cup itself, divided by cups made.' },
    { id: 'fixed', label: 'Set-up costs', type: 'number', prefix: '$', default: 12, min: 0, step: 1, info: 'Table, sign, pitcher and anything you bought once.' },
  ],
  outputs: [
    { id: 'profit', label: 'Profit', format: 'currency', primary: true, info: 'Revenue − ingredients − set-up costs.' },
    { id: 'breakEven', label: 'Cups to break even', format: 'integer', info: 'Set-up costs ÷ (price − cost per cup), rounded up.' },
    { id: 'revenue', label: 'Money taken in', format: 'currency', info: 'Cups × price.' },
    { id: 'margin', label: 'Profit per cup before set-up', format: 'currency', info: 'Price − cost per cup.' },
  ],
  compute: (v) => {
    const c = num(v.cups), p = num(v.price), k = num(v.cost), f = num(v.fixed);
    if ([c, p, k, f].some((x) => x === null)) return { profit: null };
    if (c! < 0 || p! < 0 || k! < 0 || f! < 0) return { profit: null, error: 'Enter cups, prices and set-up costs of 0 or more.' };
    const margin = p! - k!;
    const revenue = c! * p!;
    const profit = revenue - c! * k! - f!;
    if (margin <= 0) return { profit, revenue, margin, breakEven: null, tone: 'bad', badge: 'Each cup loses money', error: 'Never breaks even: the price is not above the cost of each cup.' };
    const breakEven = Math.ceil(f! / margin - 1e-9);
    return {
      profit,
      breakEven,
      revenue,
      margin,
      tone: profit >= 0 ? 'good' : 'warn',
      badge: profit >= 0 ? `Profit $${fmt(+profit.toFixed(2))}` : `Loss $${fmt(+(-profit).toFixed(2))}`,
      chart: {
        type: 'bar',
        title: 'Where the money goes',
        categories: ['Taken in', 'Ingredients', 'Set-up', 'Profit'],
        series: [{ name: 'Dollars', values: [+revenue.toFixed(2), +(c! * k!).toFixed(2), +f!.toFixed(2), +profit.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Revenue = ${fmt(c!)} × $${fmt(p!)} = $${fmt(+revenue.toFixed(2))}`,
        `Ingredients = ${fmt(c!)} × $${fmt(k!)} = $${fmt(+(c! * k!).toFixed(2))}`,
        `Profit = $${fmt(+revenue.toFixed(2))} − $${fmt(+(c! * k!).toFixed(2))} − $${fmt(f!)} = $${fmt(+profit.toFixed(2))}`,
        `Break-even = $${fmt(f!)} ÷ ($${fmt(p!)} − $${fmt(k!)}) = ${fmt(+(f! / margin).toFixed(2))}, rounded up to ${breakEven}`,
      ],
      note: 'This does not count the value of your time or any rules about selling food where you live. Check with a parent or your local council if unsure.',
    };
  },
  content: {
    formula: [
      'Revenue = cups sold × price per cup',
      'Profit = revenue − cups × cost per cup − set-up costs',
      'Cups to break even = set-up costs ÷ (price − cost per cup), rounded up',
    ],
    body: [
      'A lemonade stand is a first lesson in margins. Each cup brings in the price and costs the ingredients, and what is left over first pays back the table, sign and pitcher before any of it is profit.',
      'The break-even figure tells you how many cups you need to sell just to cover the set-up. Every cup after that adds the per cup margin to your profit.',
      'Everything runs in your browser and nothing is stored. See also the craft fair booth profit and side hustle goal calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How much profit from 60 cups at $1.50?', a: 'Revenue is $90. Ingredients at $0.35 a cup are $21 and set-up is $12, so profit is $57.' },
      { q: 'How many cups to break even?', a: 'Each cup earns $1.15 after ingredients. $12 ÷ $1.15 = 10.4, rounded up to 11 cups.' },
      { q: 'What is the profit per cup?', a: '$1.50 − $0.35 = $1.15 before set-up costs.' },
      { q: 'What if the price is below the cost per cup?', a: 'The stand loses money on every cup and the calculator says it never breaks even.' },
    ],
    sources: [],
  },
  related: ['craft-fair-booth-profit', 'side-hustle-goal', 'resale-profit-calculator'],
  examples: [
    // revenue 60*1.5 = 90; ingredients 60*.35 = 21; profit 90-21-12 = 57; margin 1.15; ceil(12/1.15) = ceil(10.43) = 11
    { values: { cups: 60, price: 1.5, cost: 0.35, fixed: 12 }, expect: { profit: 57, breakEven: 11, revenue: 90, margin: 1.15 }, tolerance: 1e-6 },
    // revenue 20; ingredients 5; profit 20-5-10 = 5; margin .75; ceil(13.33) = 14
    { values: { cups: 20, price: 1, cost: 0.25, fixed: 10 }, expect: { profit: 5, breakEven: 14, revenue: 20, margin: 0.75 }, tolerance: 1e-6 },
  ],
});
