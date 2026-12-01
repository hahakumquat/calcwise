import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'propane-tank-days',
  title: 'Propane Tank: Days Left and Fill Cost',
  category: 'everyday',
  description: 'How long will your propane last? Enter tank size, gauge reading and daily use to get gallons left, days remaining and what a fill to 80 percent will cost.',
  keywords: ['how long will a propane tank last', 'propane tank gauge gallons left', 'cost to fill propane tank', 'propane heating days remaining', '500 gallon propane tank how many days'],
  updated: '2026-12-01',
  inputs: [
    { id: 'tank', label: 'Tank size', type: 'number', suffix: 'gal', default: 500, min: 0, step: 10, info: 'Nominal capacity. Common home tanks are 250, 500 and 1,000 gallons.' },
    { id: 'gauge', label: 'Gauge reading', type: 'number', suffix: '% full', default: 40, min: 0, max: 100, step: 1, info: 'The percent shown on the tank gauge. Gauges are approximate.' },
    { id: 'use', label: 'Average use per day', type: 'number', suffix: 'gal/day', default: 5, min: 0, step: 0.1, info: 'Your own estimate. Use is much higher on cold days, so use a cold-weather average for a safe answer.' },
    { id: 'price', label: 'Price per gallon', type: 'number', prefix: '$', default: 2.8, min: 0, step: 0.05, info: 'Quoted delivery price per gallon.' },
    { id: 'fillTo', label: 'Fill to', type: 'number', suffix: '% full', default: 80, min: 0, max: 80, step: 1, info: 'Propane tanks are filled to at most 80 percent so the liquid has room to expand.' },
  ],
  outputs: [
    { id: 'days', label: 'Days of propane left', format: 'number', precision: 1, suffix: 'days', primary: true, info: 'Gallons left ÷ average use per day.' },
    { id: 'left', label: 'Gallons left', format: 'number', precision: 1, suffix: 'gal', info: 'Tank size × gauge reading.' },
    { id: 'toFill', label: 'Gallons to buy', format: 'number', precision: 1, suffix: 'gal', info: 'Tank size × fill level minus gallons left.' },
    { id: 'cost', label: 'Cost to fill', format: 'currency', info: 'Gallons to buy × price per gallon.' },
  ],
  compute: (v) => {
    const t = num(v.tank), g = num(v.gauge), u = num(v.use), p = num(v.price), f = num(v.fillTo);
    if ([t, g, u, p, f].some((x) => x === null)) return { days: null };
    if (t! < 0 || g! < 0 || g! > 100 || f! < 0 || f! > 80 || u! <= 0 || p! < 0) return { days: null, error: 'Enter use above 0, a gauge from 0 to 100, a fill level from 0 to 80 and other values of 0 or more.' };
    const left = t! * (g! / 100);
    const days = left / u!;
    const toFill = Math.max(0, t! * (f! / 100) - left);
    const cost = toFill * p!;
    return {
      days, left, toFill, cost,
      tone: days < 7 ? 'warn' : 'ok',
      badge: `${fmt(+days.toFixed(1))} days left`,
      note: `${fmt(+left.toFixed(1))} gallons at ${fmt(u!)} gallons a day lasts about ${fmt(+days.toFixed(1))} days. Filling to ${fmt(f!)}% takes ${fmt(+toFill.toFixed(1))} gallons, about ${money(cost)}. Use rises in cold snaps, so order before you drop below a week.`,
      chart: {
        type: 'bar',
        title: 'Gallons: left, to buy, after fill',
        categories: ['Left now', 'To buy', 'After fill'],
        series: [{ name: 'Gallons', values: [+left.toFixed(1), +toFill.toFixed(1), +(left + toFill).toFixed(1)] }],
        format: { format: 'number', precision: 0 },
      },
      steps: [
        `Left = ${fmt(t!)} × ${fmt(g!)}% = ${fmt(+left.toFixed(2))} gal`,
        `Days = ${fmt(+left.toFixed(2))} ÷ ${fmt(u!)} = ${fmt(+days.toFixed(2))}`,
        `To buy = ${fmt(t!)} × ${fmt(f!)}% − ${fmt(+left.toFixed(2))} = ${fmt(+toFill.toFixed(2))} gal; cost = ${fmt(+toFill.toFixed(2))} × ${money(p!)} = ${money(cost)}`,
      ],
    };
  },
  content: {
    formula: ['Gallons left = tank size × gauge %', 'Days left = gallons left ÷ average use per day', 'Gallons to buy = tank size × fill % − gallons left (fill at most 80%)', 'Cost = gallons to buy × price per gallon'],
    body: [
      'A 500 gallon tank reading 40 percent holds 200 gallons. At 5 gallons a day that is 40 days of propane. Filling to the usual 80 percent limit means 400 gallons in the tank, so you buy 200 gallons, which at $2.80 a gallon costs $560.',
      'Propane tanks are never filled completely. Liquid propane expands as it warms, so the legal and safe fill limit is 80 percent of the water capacity. That is why the fill level here is capped at 80.',
      'Daily use is the biggest unknown and can double in a cold snap. Work it out from past deliveries, or use a cold-weather average. Gauges are only approximate and prices and delivery minimums vary, so treat the numbers as estimates and schedule a delivery with time to spare.',
    ],
    sections: [],
    faq: [
      { q: 'How long will a 500 gallon propane tank last?', a: 'At 40 percent full and 5 gallons a day, 200 gallons lasts 40 days. Divide the gallons left by your own daily use.' },
      { q: 'Why is a propane tank only filled to 80 percent?', a: 'Liquid propane expands as it warms, so tanks keep 20 percent of the space free for vapor and expansion.' },
      { q: 'How much does it cost to fill the tank?', a: 'Going from 40 to 80 percent on a 500 gallon tank takes 200 gallons, which is $560 at $2.80 per gallon.' },
      { q: 'What daily use should I enter?', a: 'Use your own average. Cold weather uses much more, so a cold-day figure gives a safer estimate.' },
    ],
    sources: [
      { label: 'U.S. EIA: Propane explained', url: 'https://www.eia.gov/energyexplained/hydrocarbon-gas-liquids/propane.php' },
    ],
  },
  related: ['heating-oil-tank-days', 'heating-fuel-cost', 'grill-propane-hours', 'firewood-burn-nights'],
  examples: [
    // left 500*0.4 = 200; days 200/5 = 40; to buy 500*0.8 - 200 = 200; cost 200*2.8 = 560
    { values: { tank: 500, gauge: 40, use: 5, price: 2.8, fillTo: 80 }, expect: { left: 200, days: 40, toFill: 200, cost: 560 }, tolerance: 1e-9 },
    // left 250*0.25 = 62.5; days 62.5/4 = 15.625; to buy 250*0.8 - 62.5 = 137.5; cost 137.5*3 = 412.5
    { values: { tank: 250, gauge: 25, use: 4, price: 3, fillTo: 80 }, expect: { left: 62.5, days: 15.625, toFill: 137.5, cost: 412.5 }, tolerance: 1e-9 },
  ],
});
