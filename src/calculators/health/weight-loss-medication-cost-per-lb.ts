import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'weight-loss-medication-cost-per-lb',
  title: 'Weight Loss Medication Cost Per Pound',
  category: 'health',
  description: 'Work out what you pay per pound lost on a weight loss medication, before and after the food money you save. Uses your own cost, months and pounds lost.',
  keywords: ['weight loss medication cost per pound', 'GLP-1 cost per pound lost', 'Ozempic cost per pound', 'weight loss shot cost calculator', 'cost of losing a pound on medication'],
  updated: '2026-12-12',
  inputs: [
    { id: 'cost', label: 'Monthly cost', type: 'number', prefix: '$', default: 500, min: 0, step: 10, info: 'What you actually pay each month after insurance, coupons and savings cards.' },
    { id: 'months', label: 'Months on it', type: 'number', suffix: 'months', default: 12, min: 0, step: 1, info: 'How many months you paid for it, or plan to.' },
    { id: 'lost', label: 'Pounds lost', type: 'number', suffix: 'lb', default: 30, min: 0, step: 1, info: 'The weight you lost over those months. Use your own number.' },
    { id: 'start', label: 'Starting weight', type: 'number', suffix: 'lb', default: 220, min: 0, step: 1, optional: true, info: 'Optional. Used only to show pounds lost as a share of body weight.' },
    { id: 'food', label: 'Food money you now save per month', type: 'number', prefix: '$', default: 50, min: 0, step: 10, optional: true, info: 'Optional. Groceries and eating out you spend less on each month. Leave blank for 0.' },
  ],
  outputs: [
    { id: 'perLb', label: 'Cost per pound lost', format: 'currency', precision: 2, primary: true, info: 'Total cost ÷ pounds lost.' },
    { id: 'total', label: 'Total cost', format: 'currency', precision: 2, info: 'Monthly cost × months.' },
    { id: 'savings', label: 'Food savings', format: 'currency', precision: 2, info: 'Food money saved per month × months.' },
    { id: 'net', label: 'Net cost after food savings', format: 'currency', precision: 2, info: 'Total cost minus food savings.' },
    { id: 'netPerLb', label: 'Net cost per pound lost', format: 'currency', precision: 2, info: 'Net cost ÷ pounds lost.' },
    { id: 'share', label: 'Share of body weight', format: 'percent', precision: 1, info: 'Pounds lost ÷ starting weight. Shown only when you enter a starting weight.' },
  ],
  compute: (v) => {
    const cost = num(v.cost);
    const months = num(v.months);
    const lost = num(v.lost);
    const start = num(v.start);
    const food = num(v.food) ?? 0;
    if (cost === null || months === null || lost === null) return { perLb: null };
    if (cost < 0 || months < 0 || food < 0) return { perLb: null, error: 'Enter costs and months of 0 or more.' };
    if (lost <= 0) return { perLb: null, error: 'Enter pounds lost above 0 to see a cost per pound.' };
    const total = cost * months;
    const savings = food * months;
    const net = total - savings;
    const perLb = total / lost;
    const netPerLb = net / lost;
    const share = start !== null && start > 0 ? lost / start : null;
    return {
      perLb,
      total,
      savings,
      net,
      netPerLb,
      share,
      tone: 'ok',
      badge: `${money(perLb)} per lb`,
      note: `You paid ${money(total)} over ${months} ${months === 1 ? 'month' : 'months'} for ${lost} lb lost. This is arithmetic on your own numbers. It says nothing about what results to expect. Talk to your prescriber about your own plan. Not medical advice.`,
      chart: {
        type: 'bar',
        title: 'Cost per pound lost',
        categories: ['Before food savings', 'After food savings'],
        series: [{ name: 'Cost per pound', values: [perLb, netPerLb] }],
        format: { format: 'currency', precision: 2 },
      },
      steps: [
        `Total cost = ${money(cost)} × ${months} = ${money(total)}`,
        `Food savings = ${money(food)} × ${months} = ${money(savings)}, so net cost = ${money(net)}`,
        `Per pound = ${money(total)} ÷ ${lost} = ${money(perLb)}; after food savings = ${money(net)} ÷ ${lost} = ${money(netPerLb)}`,
      ],
    };
  },
  content: {
    formula: [
      'Total cost = monthly cost × months',
      'Cost per pound = total cost ÷ pounds lost',
      'Net cost = total cost − (food savings per month × months)',
    ],
    body: [
      'Weight loss medications such as GLP-1 drugs can cost a lot each month. This calculator turns your own numbers into a cost per pound lost, so you can see what the spend looks like in plain terms.',
      'Enter what you pay after insurance, coupons and savings cards, not the list price. Many people also spend less on groceries and eating out. If that applies to you, add it and the page shows a net cost per pound as well.',
      'With the defaults, $500 a month for 12 months is $6,000. Over 30 lb lost, that is $200 per pound. With $50 a month saved on food ($600), the net cost is $5,400, or $180 per pound. Losing 30 lb from 220 lb is 13.6% of body weight.',
      'This page does no more than the arithmetic. It does not predict how much weight anyone will lose, and it makes no claim about how well any medication works. Talk to your prescriber about your own plan. This is not medical advice.',
    ],
    faq: [
      { q: 'What cost should I enter?', a: 'What you actually pay each month after insurance, coupons and manufacturer savings. If your cost changed over time, use the average monthly cost.' },
      { q: 'How is cost per pound worked out?', a: 'Total cost (monthly cost × months) divided by pounds lost. With $500 a month for 12 months and 30 lb lost, that is $6,000 ÷ 30 = $200 per pound.' },
      { q: 'What does the food savings box do?', a: 'It subtracts the money you now save on groceries and eating out from the total. With $50 a month over 12 months, that is $600, so the net cost is $5,400 and the net cost per pound is $180.' },
      { q: 'What if I have not lost any weight yet?', a: 'The calculator needs pounds lost above 0 to divide by, so it asks you to enter a number. Cost per pound has no meaning until some weight has come off.' },
      { q: 'Will I lose this much weight?', a: 'This page cannot say. It uses the pounds you enter and makes no prediction or efficacy claim. Talk to your prescriber about what to expect.' },
      { q: 'Is this medical advice?', a: 'No. It is cost arithmetic on numbers you provide. Decisions about medication belong with your prescriber.' },
    ],
    sources: [],
  },
  related: ['weight-loss-goal', 'protein-cost', 'eating-out-cost', 'supplement-cost-per-day'],
  examples: [
    // total 500 × 12 = 6000; food 50 × 12 = 600; net 5400; per lb 6000 ÷ 30 = 200; net per lb 5400 ÷ 30 = 180; share 30 ÷ 220 = 0.136363...
    { values: { cost: 500, months: 12, lost: 30, start: 220, food: 50 }, expect: { total: 6000, savings: 600, net: 5400, perLb: 200, netPerLb: 180, share: 30 / 220 }, tolerance: 1e-9 },
    // no food savings: net equals total; 300 × 6 = 1800; 1800 ÷ 20 = 90
    { values: { cost: 300, months: 6, lost: 20, start: null, food: null }, expect: { total: 1800, savings: 0, net: 1800, perLb: 90, netPerLb: 90 }, tolerance: 1e-9 },
  ],
});
