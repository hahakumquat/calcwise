import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'heating-oil-tank-days',
  title: 'Heating Oil Tank: Days Left and Fill Cost',
  category: 'everyday',
  description: 'How long will your heating oil last? Enter tank size, gauge reading and daily burn to get gallons left, days of oil left and the cost to fill to a set level.',
  keywords: ['how long will 100 gallons of heating oil last', 'heating oil tank calculator', 'oil tank gauge gallons', 'cost to fill oil tank', 'heating oil days remaining'],
  updated: '2026-12-01',
  inputs: [
    { id: 'tank', label: 'Tank size', type: 'number', suffix: 'gal', default: 275, min: 0, step: 5, info: 'Nominal tank capacity. A common home tank is 275 gallons.' },
    { id: 'gauge', label: 'Gauge reading', type: 'number', suffix: '% full', default: 40, min: 0, max: 100, step: 1, info: 'The fill percent on the tank gauge. Gauges are approximate.' },
    { id: 'burn', label: 'Average burn per day', type: 'number', suffix: 'gal/day', default: 4.5, min: 0, step: 0.1, info: 'Your own estimate. Burn is much higher on cold days, so use a cold-weather average for a safe answer.' },
    { id: 'price', label: 'Price per gallon', type: 'number', prefix: '$', default: 3.6, min: 0, step: 0.05, info: 'Quoted delivery price per gallon.' },
    { id: 'fillTo', label: 'Fill to', type: 'number', suffix: '% full', default: 80, min: 0, max: 100, step: 1, info: 'Tanks are usually filled to about 80 to 90 percent, not to the brim.' },
  ],
  outputs: [
    { id: 'days', label: 'Days of oil left', format: 'number', precision: 1, suffix: 'days', primary: true, info: 'Gallons left ÷ average burn per day.' },
    { id: 'left', label: 'Gallons left', format: 'number', precision: 1, suffix: 'gal', info: 'Tank size × gauge reading.' },
    { id: 'toFill', label: 'Gallons to buy', format: 'number', precision: 1, suffix: 'gal', info: 'Tank size × fill level minus gallons left.' },
    { id: 'cost', label: 'Cost to fill', format: 'currency', info: 'Gallons to buy × price per gallon.' },
  ],
  compute: (v) => {
    const t = num(v.tank), g = num(v.gauge), b = num(v.burn), p = num(v.price), f = num(v.fillTo);
    if ([t, g, b, p, f].some((x) => x === null)) return { days: null };
    if (t! < 0 || g! < 0 || g! > 100 || f! < 0 || f! > 100 || b! <= 0 || p! < 0) return { days: null, error: 'Enter a burn rate above 0, percentages from 0 to 100 and other values of 0 or more.' };
    const left = t! * (g! / 100);
    const days = left / b!;
    const toFill = Math.max(0, t! * (f! / 100) - left);
    const cost = toFill * p!;
    return {
      days, left, toFill, cost,
      tone: days < 7 ? 'warn' : 'ok',
      badge: `${fmt(+days.toFixed(1))} days left`,
      note: `${fmt(+left.toFixed(1))} gallons at ${fmt(b!)} gallons a day lasts about ${fmt(+days.toFixed(1))} days. Filling to ${fmt(f!)}% takes ${fmt(+toFill.toFixed(1))} gallons, about $${fmt(+cost.toFixed(2))}. Burn rises in cold snaps, so order early.`,
      chart: {
        type: 'bar',
        title: 'Gallons: left, to buy, after fill',
        categories: ['Left now', 'To buy', 'After fill'],
        series: [{ name: 'Gallons', values: [+left.toFixed(1), +toFill.toFixed(1), +(left + toFill).toFixed(1)] }],
        format: { format: 'number', precision: 0 },
      },
      steps: [
        `Left = ${fmt(t!)} × ${fmt(g!)}% = ${fmt(+left.toFixed(2))} gal`,
        `Days = ${fmt(+left.toFixed(2))} ÷ ${fmt(b!)} = ${fmt(+days.toFixed(2))}`,
        `To buy = ${fmt(t!)} × ${fmt(f!)}% − ${fmt(+left.toFixed(2))} = ${fmt(+toFill.toFixed(2))} gal; cost = ${fmt(+toFill.toFixed(2))} × $${fmt(p!)} = $${fmt(+cost.toFixed(2))}`,
      ],
    };
  },
  content: {
    formula: ['Gallons left = tank size × gauge %', 'Days left = gallons left ÷ average burn per day', 'Gallons to buy = tank size × fill % − gallons left', 'Cost = gallons to buy × price per gallon'],
    body: [
      'A 275 gallon tank that reads 40 percent holds 110 gallons. At 4.5 gallons a day that is about 24.4 days of heat. Filling to 80 percent means 220 gallons in the tank, so you buy 110 gallons, which at $3.60 a gallon costs $396.',
      'Your burn rate is the biggest unknown. It depends on outdoor temperature, house insulation and thermostat settings, and it can double in a cold snap. Use a cold-weather average for a cautious answer, or work it out from past deliveries.',
      'Tank gauges are only approximate, and delivery prices and minimum orders vary, so treat the cost as an estimate. Do not let a tank run completely dry; schedule delivery with days to spare.',
    ],
    sections: [],
    faq: [
      { q: 'How long will 110 gallons of heating oil last?', a: 'At 4.5 gallons a day, about 24.4 days. Divide gallons by your own daily burn.' },
      { q: 'How many gallons are in my tank at 40 percent?', a: 'For a 275 gallon tank, 110 gallons. The calculator multiplies tank size by the gauge reading.' },
      { q: 'How much does it cost to fill the tank?', a: 'Filling a 275 gallon tank from 40 to 80 percent takes 110 gallons, which is $396 at $3.60 a gallon.' },
      { q: 'What burn rate should I use?', a: 'Use your own average. Cold weather uses much more, so a cold-day number gives a safer days-left estimate.' },
    ],
    sources: [
      { label: 'U.S. EIA: Heating oil explained', url: 'https://www.eia.gov/energyexplained/heating-oil/' },
    ],
  },
  related: ['heating-fuel-cost', 'heating-cost', 'firewood-burn-nights', 'propane-tank-days'],
  examples: [
    // left 275*0.4 = 110; days 110/4.5 = 24.4444; toFill 275*0.8 - 110 = 110; cost 110*3.6 = 396
    { values: { tank: 275, gauge: 40, burn: 4.5, price: 3.6, fillTo: 80 }, expect: { left: 110, days: 24.444444444444443, toFill: 110, cost: 396 }, tolerance: 1e-9 },
    // left 200*0.5 = 100; days 100/5 = 20; toFill 200*0.9 - 100 = 80; cost 80*4 = 320
    { values: { tank: 200, gauge: 50, burn: 5, price: 4, fillTo: 90 }, expect: { left: 100, days: 20, toFill: 80, cost: 320 }, tolerance: 1e-9 },
  ],
});
