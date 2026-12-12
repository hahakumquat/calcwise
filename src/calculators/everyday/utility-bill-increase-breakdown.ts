import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
const signed = (n: number) => (n < 0 ? '-' : '+') + money(Math.abs(n));

export default defineCalculator({
  slug: 'utility-bill-increase-breakdown',
  title: 'Why Is My Utility Bill Higher?',
  category: 'everyday',
  description: 'Split a higher utility bill into what came from using more, what came from a higher price per unit, and (with degree days) what came from colder weather.',
  keywords: ['why is my utility bill higher', 'utility bill increase breakdown', 'electric bill went up why', 'gas bill higher than last year', 'price vs usage bill change', 'bill increase rate or usage'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'bill1', label: 'Bill last year (same month)', type: 'number', prefix: '$', default: 142, min: 0, step: 1, info: 'The total on the bill, including fixed charges and taxes.' },
    { id: 'use1', label: 'Usage last year', type: 'number', default: 780, min: 0, step: 1, info: 'kWh or therms, from the bill. Use the same unit for both years.' },
    { id: 'bill2', label: 'Bill this year', type: 'number', prefix: '$', default: 187, min: 0, step: 1, info: 'The total on this year’s bill for the same month.' },
    { id: 'use2', label: 'Usage this year', type: 'number', default: 910, min: 0, step: 1, info: 'In the same unit as last year’s usage.' },
    { id: 'hdd1', label: 'Heating degree days last year (optional)', type: 'number', default: 1100, min: 0, step: 10, info: 'Leave blank to skip the weather split. Use the same period as the bill.' },
    { id: 'hdd2', label: 'Heating degree days this year (optional)', type: 'number', default: 1350, min: 0, step: 10, info: 'Needs both degree-day figures. Same period as the bill.' },
  ],
  outputs: [
    { id: 'change', label: 'Change in bill', format: 'currency', precision: 2, primary: true, info: 'This year’s bill minus last year’s.' },
    { id: 'changePct', label: 'Change in bill', format: 'percent', info: 'Change ÷ last year’s bill.' },
    { id: 'usageEffect', label: 'From using more or less', format: 'currency', precision: 2, info: '(Usage this year − usage last year) × last year’s price per unit.' },
    { id: 'priceEffect', label: 'From a higher or lower price per unit', format: 'currency', precision: 2, info: 'Usage this year × (price this year − price last year). Includes fixed charges.' },
    { id: 'weatherEffect', label: 'Of the usage change: colder or warmer weather', format: 'currency', precision: 2, info: 'Only with both degree-day figures. An estimate.' },
    { id: 'otherEffect', label: 'Of the usage change: everything else', format: 'currency', precision: 2, info: 'Usage change not explained by weather. Only with degree days.' },
    { id: 'p1', label: 'All-in price per unit, last year', format: 'currency', precision: 4, info: 'Bill ÷ usage.' },
    { id: 'p2', label: 'All-in price per unit, this year', format: 'currency', precision: 4, info: 'Bill ÷ usage.' },
  ],
  compute: (v) => {
    const b1 = num(v.bill1), u1 = num(v.use1), b2 = num(v.bill2), u2 = num(v.use2);
    if (b1 === null || u1 === null || b2 === null || u2 === null) return { change: null };
    if (b1 < 0 || b2 < 0) return { change: null, error: 'Bills cannot be negative.' };
    if (u1 <= 0 || u2 <= 0) return { change: null, error: 'Usage must be above zero in both years.' };
    const h1 = num(v.hdd1), h2 = num(v.hdd2);
    const p1 = b1 / u1, p2 = b2 / u2;
    const change = b2 - b1;
    const usageEffect = (u2 - u1) * p1;
    const priceEffect = u2 * (p2 - p1);
    const out: Record<string, unknown> = { change, usageEffect, priceEffect, p1, p2 };
    if (b1 > 0) out.changePct = change / b1;
    const steps = [
      `Price per unit: ${money(b1)} ÷ ${fmt(u1, 0)} = ${money(p1, 4)} last year; ${money(b2)} ÷ ${fmt(u2, 0)} = ${money(p2, 4)} this year`,
      `Usage effect = (${fmt(u2, 0)} − ${fmt(u1, 0)}) × ${money(p1, 4)} = ${signed(usageEffect)}`,
      `Price effect = ${fmt(u2, 0)} × (${money(p2, 4)} − ${money(p1, 4)}) = ${signed(priceEffect)}`,
    ];
    let wx: { weather: number; other: number } | null = null;
    if (h1 !== null && h2 !== null && h1 > 0 && h2 >= 0) {
      const expected = (u1 * h2) / h1;
      wx = { weather: (expected - u1) * p1, other: (u2 - expected) * p1 };
      out.weatherEffect = wx.weather;
      out.otherEffect = wx.other;
      steps.push(`Expected usage with the weather = ${fmt(u1, 0)} × ${fmt(h2, 0)} ÷ ${fmt(h1, 0)} = ${fmt(expected)}`);
      steps.push(`Weather = ${signed(wx.weather)}; other usage = ${signed(wx.other)}`);
    }
    const dir = change >= 0 ? 'up' : 'down';
    return {
      ...out,
      tone: change > 0 ? 'warn' : 'good',
      badge: `${dir} ${money(Math.abs(change))}: ${money(Math.abs(priceEffect), 0)} price, ${money(Math.abs(usageEffect), 0)} usage`,
      note: wx
        ? 'The weather split assumes all usage tracks degree days. Base load such as hot water and lights does not, so treat it as an estimate.'
        : 'Add both heating degree-day figures to split the usage change into weather and everything else.',
      chart: {
        type: 'bar' as const,
        title: 'Where the change came from',
        categories: ['Usage', 'Price per unit'],
        series: [{ name: 'Change in bill', values: [usageEffect, priceEffect] }],
        format: CURRENCY,
        highlight: Math.abs(priceEffect) > Math.abs(usageEffect) ? 1 : 0,
      },
      steps,
    };
  },
  content: {
    formula: [
      'Price per unit = bill ÷ usage (all-in, fixed charges included)',
      'Usage effect = (usage this year − usage last year) × price last year',
      'Price effect = usage this year × (price this year − price last year)',
      'Usage effect + price effect = bill this year − bill last year',
      'Weather effect = (usage last year × degree days this year ÷ degree days last year − usage last year) × price last year',
    ],
    body: [
      'A bill moves for two reasons: you used a different amount, or each unit cost a different amount. Dividing the bill by usage gives an all-in price per unit, and the change splits cleanly into those two parts that add up to the exact difference.',
      'Example: $142 for 780 units last year and $187 for 910 units this year. Price per unit went from $0.1821 to $0.2055. Using 130 more units adds $23.67, and the higher price adds $21.33, for $45.00 in total.',
      'If you also enter heating degree days for both periods, the usage part splits again. In the example, a colder period (1,350 vs 1,100) would be expected to raise usage from 780 to about 957 units, which is $32.27. You used less than that, so other changes are worth -$8.61.',
      'Because the price is all-in, a fixed monthly charge is spread over the units and shows up in the price effect. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Where do I get degree days?', a: 'From your local utility, a weather service, or the heating degree days calculator here. Use the same period as the bill in both years.' },
      { q: 'Why does the price effect include fixed charges?', a: 'The price is the whole bill divided by units used, so a fixed charge is part of it. Using fewer units makes each unit look pricier even if the rate did not change.' },
      { q: 'Is the weather split exact?', a: 'No. It assumes all usage scales with degree days. Base load such as hot water and lights does not, so the weather part is an estimate. In the example it is $32.27 and the rest is -$8.61.' },
      { q: 'What can I do about a rate-driven increase?', a: 'Compare plans or suppliers, ask about budget billing, and see the budget billing true-up calculator. Cutting usage lowers every part of the bill.' },
    ],
    sources: [],
  },
  related: ['electricity-rate-from-bill', 'heating-degree-days', 'budget-billing-true-up', 'thermostat-setback'],
  examples: [
    // p1 142/780=0.182051, p2 187/910=0.205495; change 45; usage 130×0.182051=23.6667; price 910×0.023444=21.3333
    { values: { bill1: 142, use1: 780, bill2: 187, use2: 910, hdd1: '', hdd2: '' }, expect: { change: 45, changePct: 45 / 142, usageEffect: 23.666666666666664, priceEffect: 21.333333333333332, p1: 0.18205128205128204, p2: 0.20549450549450549 }, tolerance: 0.001 },
    // expected usage 780×1350/1100=957.27; weather 177.27×0.182051=32.27; other (910−957.27)×0.182051=−8.61; 32.27−8.61=23.67
    { values: { bill1: 142, use1: 780, bill2: 187, use2: 910, hdd1: 1100, hdd2: 1350 }, expect: { change: 45, weatherEffect: 32.272727272727266, otherEffect: -8.606060606060602, usageEffect: 23.666666666666664 }, tolerance: 0.001 },
  ],
});
