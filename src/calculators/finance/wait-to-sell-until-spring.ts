import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'wait-to-sell-until-spring',
  title: 'Wait to Sell Until Spring Calculator',
  category: 'finance',
  description: 'Weigh the monthly cost of owning an unsold home against the price rise you expect by waiting, after selling costs, and find the break-even rise.',
  keywords: ['wait to sell house until spring', 'list house now or wait', 'carrying cost of unsold home', 'should I sell my house now or wait', 'break even price rise selling', 'holding cost house'],
  updated: '2026-12-13',
  popular: false,
  inputs: [
    { id: 'price', label: 'Expected sale price now', type: 'number', prefix: '$', default: 400000, min: 0, step: 5000, info: 'What you expect to sell for if you list now.' },
    { id: 'rise', label: 'Expected price rise if you wait', type: 'number', suffix: '%', default: 1.5, min: -50, max: 50, step: 0.25, info: 'Your own assumption. The market can move down as well as up; enter a negative number for a fall.' },
    { id: 'months', label: 'Months to wait', type: 'number', default: 3, min: 0, step: 1, suffix: 'months', info: 'How much longer you would own the home.' },
    { id: 'monthly', label: 'Monthly cost of owning while unsold', type: 'number', prefix: '$', default: 2600, min: 0, step: 50, info: 'Interest, property tax, insurance, utilities and upkeep. Principal is not a cost. If you live there anyway, count only costs you would not otherwise pay.' },
    { id: 'sellPct', label: 'Selling costs', type: 'number', suffix: '%', default: 6, min: 0, max: 30, step: 0.25, info: 'Commission and closing costs as a percent of price.' },
  ],
  outputs: [
    { id: 'net', label: 'Net gain from waiting (negative: waiting loses)', format: 'currency', precision: 2, primary: true, info: 'Extra proceeds minus waiting cost.' },
    { id: 'extra', label: 'Extra proceeds', format: 'currency', precision: 2, info: 'Price × rise × (1 - selling costs).' },
    { id: 'waitCost', label: 'Waiting cost', format: 'currency', precision: 2, info: 'Months × monthly cost.' },
    { id: 'breakEvenRise', label: 'Break-even price rise', format: 'percent', precision: 2, info: 'Waiting cost ÷ (price × (1 - selling costs)). A rise above this makes waiting pay.' },
  ],
  compute: (v) => {
    const price = num(v.price);
    const rise = num(v.rise);
    const months = num(v.months);
    const monthly = num(v.monthly);
    const sell = num(v.sellPct);
    if (price === null || rise === null || months === null || monthly === null || sell === null) return { net: null };
    if (price <= 0 || months < 0 || monthly < 0 || sell < 0 || sell >= 100) return { net: null };
    const keep = 1 - sell / 100;
    const extra = price * (rise / 100) * keep;
    const waitCost = months * monthly;
    const net = extra - waitCost;
    const breakEvenRise = waitCost / (price * keep);
    return {
      net,
      extra,
      waitCost,
      breakEvenRise,
      tone: net > 0 ? 'good' : net === 0 ? 'ok' : 'warn',
      badge: net > 0 ? 'Waiting pays' : net === 0 ? 'Break-even' : 'Waiting loses',
      note: `A ${rise}% rise adds ${money(extra)} after selling costs, while ${months} months of owning costs ${money(waitCost)}, so waiting ${net > 0 ? 'gains' : net === 0 ? 'breaks even at' : 'loses'} ${money(Math.abs(net))}. The price would need to rise ${(breakEvenRise * 100).toFixed(2)}% for waiting to pay. The rise is your own guess and prices can fall too.`,
      chart: {
        type: 'bar',
        title: 'Extra proceeds versus waiting cost',
        categories: ['Extra proceeds', 'Waiting cost'],
        series: [{ name: 'Amount', values: [extra, waitCost] }],
        format: { format: 'currency', precision: 0 },
      },
      steps: [
        `Extra proceeds = ${money(price)} × ${rise}% × (1 - ${sell}%) = ${money(extra)}`,
        `Waiting cost = ${months} × ${money(monthly)} = ${money(waitCost)}`,
        `Net = ${money(extra)} - ${money(waitCost)} = ${money(net)}`,
        `Break-even rise = ${money(waitCost)} ÷ (${money(price)} × ${keep.toFixed(2)}) = ${(breakEvenRise * 100).toFixed(2)}%`,
      ],
    };
  },
  content: {
    formula: [
      'Extra proceeds = price × rise × (1 - selling costs)',
      'Waiting cost = months to wait × monthly cost of owning',
      'Net = extra proceeds - waiting cost',
      'Break-even rise = waiting cost ÷ (price × (1 - selling costs))',
    ],
    body: [
      'Listing in winter or waiting for spring is a trade: you may get a better price, but you keep paying to own the home until it sells. This calculator compares the two so you can see how big a price rise waiting needs to justify itself.',
      'Example: a $400,000 home, a 1.5% rise, 3 months of waiting at $2,600 a month and 6% selling costs. The rise adds $400,000 × 1.5% × 94% = $5,640 after selling costs. Waiting costs 3 × $2,600 = $7,800. Net is -$2,160, so waiting loses. The break-even rise is $7,800 ÷ ($400,000 × 94%) = 2.07%.',
      'Count only real monthly costs: mortgage interest, property tax, insurance, utilities and upkeep. Principal is not a cost because it builds your equity. If you are living there anyway, count only costs you would not otherwise pay. The price rise is your own assumption; this page does not state what the market will do. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is it worth waiting to sell until spring?', a: 'Only if the price rise you expect, after selling costs, exceeds what waiting costs. In the example a 1.5% rise adds $5,640 but 3 months of owning costs $7,800, so waiting loses $2,160.' },
      { q: 'How much would the price need to rise?', a: 'Waiting cost ÷ (price × (1 - selling costs)). In the example, $7,800 ÷ $376,000 = 2.07%.' },
      { q: 'What price rise should I enter?', a: 'Your own guess. The page does not state a typical seasonal rise. Try several values, including a negative one, since the market can move down as well as up.' },
      { q: 'What counts as a monthly cost of owning?', a: 'Interest, property tax, insurance, utilities and upkeep. Principal is not a cost. If you are living there anyway, count only costs you would not otherwise pay.' },
    ],
    sources: [],
  },
  related: ['home-sale-net-proceeds', 'seller-credit-vs-price-cut', 'bridge-loan-cost', 'flip-70-rule'],
  examples: [
    // extra 400000*0.015*0.94 = 5640; wait 3*2600 = 7800; net -2160; break-even 7800/376000 = 0.020745
    { values: { price: 400000, rise: 1.5, months: 3, monthly: 2600, sellPct: 6 }, expect: { extra: 5640, waitCost: 7800, net: -2160, breakEvenRise: 7800 / 376000 }, tolerance: 1e-6 },
    // 3% rise: 400000*0.03*0.94 = 11280; net 11280-7800 = 3480
    { values: { price: 400000, rise: 3, months: 3, monthly: 2600, sellPct: 6 }, expect: { extra: 11280, waitCost: 7800, net: 3480 }, tolerance: 1e-6 },
  ],
});
