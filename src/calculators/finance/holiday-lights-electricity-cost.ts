import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'holiday-lights-electricity-cost',
  title: 'Holiday Light Electricity Cost Calculator',
  category: 'finance',
  description: 'See what your holiday lights add to the power bill, the cost per night, and how much you would save by switching old incandescent strands to LED.',
  keywords: ['holiday lights electricity cost', 'christmas lights power bill', 'led vs incandescent christmas lights', 'cost to run christmas lights', 'holiday lights kwh'],
  updated: '2026-12-02',
  inputs: [
    { id: 'strands', label: 'Number of strands', type: 'number', default: 6, min: 0, step: 1, info: 'Count every strand or set you plug in.' },
    { id: 'watts', label: 'Watts per strand', type: 'number', default: 40, min: 0, step: 1, suffix: 'W', info: 'Check the plug label or box. Incandescent mini strands are about 40 W, LED about 5 W.' },
    { id: 'hours', label: 'Hours lit per day', type: 'number', default: 6, min: 0, max: 24, step: 0.5, suffix: 'h', info: 'How long the lights are on each night.' },
    { id: 'days', label: 'Days lit', type: 'number', default: 30, min: 0, step: 1, info: 'Nights the lights run over the season.' },
    { id: 'price', label: 'Price per kWh', type: 'number', default: 0.17, min: 0, step: 0.005, prefix: '$', info: 'Your electricity rate, shown on your bill.' },
    { id: 'ledWatts', label: 'LED watts per strand', type: 'number', default: 5, min: 0, step: 0.5, suffix: 'W', info: 'Used for the switch-to-LED comparison. Check the LED box for the real figure.' },
  ],
  outputs: [
    { id: 'cost', label: 'Season electricity cost', format: 'currency', primary: true, info: 'Total kWh × price per kWh.' },
    { id: 'kwh', label: 'Total energy', format: 'number', precision: 2, suffix: 'kWh', info: 'Strands × watts × hours × days ÷ 1,000.' },
    { id: 'perNight', label: 'Cost per night', format: 'currency', precision: 3, info: 'Season cost ÷ days lit.' },
    { id: 'ledCost', label: 'Cost with LED strands', format: 'currency', info: 'The same strands, hours and days at the LED wattage.' },
    { id: 'saving', label: 'Saved by switching to LED', format: 'currency', info: 'Current season cost minus the LED season cost.' },
  ],
  compute: (v) => {
    const n = num(v.strands), w = num(v.watts), h = num(v.hours), d = num(v.days), p = num(v.price), lw = num(v.ledWatts);
    if (n === null || w === null || h === null || d === null || p === null || lw === null) return { cost: null, note: 'Fill in every field.' };
    if (n < 0 || w < 0 || h < 0 || d < 0 || p < 0 || lw < 0) return { cost: null, error: 'Values cannot be negative.' };
    if (h > 24) return { cost: null, error: 'Hours per day cannot be more than 24.' };
    const kwh = (n * w * h * d) / 1000;
    const cost = kwh * p;
    const perNight = d > 0 ? cost / d : 0;
    const ledKwh = (n * lw * h * d) / 1000;
    const ledCost = ledKwh * p;
    const saving = cost - ledCost;
    return {
      cost, kwh, perNight, ledCost, saving,
      tone: saving > 0 ? 'good' : 'ok',
      badge: saving > 0 ? `${money(saving)} saved with LED` : 'No saving from LED',
      note: `${n} strands at ${w} W for ${h} hours over ${d} days use ${kwh.toFixed(2)} kWh and cost ${money(cost)}. At ${lw} W each they would cost ${money(ledCost)}.`,
      chart: { type: 'bar', title: 'Season cost', categories: ['Current strands', 'LED strands'], series: [{ name: 'Season cost', values: [+cost.toFixed(2), +ledCost.toFixed(2)] }], format: { format: 'currency' }, highlight: 0 },
      steps: [
        `Energy = ${n} × ${w} W × ${h} h × ${d} days ÷ 1,000 = ${kwh.toFixed(2)} kWh`,
        `Cost = ${kwh.toFixed(2)} kWh × ${money(p)} = ${money(cost)}`,
        `LED = ${n} × ${lw} W × ${h} h × ${d} days ÷ 1,000 = ${ledKwh.toFixed(2)} kWh, ${money(ledCost)}`,
      ],
    };
  },
  content: {
    formula: ['kWh = strands × watts × hours per day × days ÷ 1,000', 'Cost = kWh × price per kWh', 'Saving = cost now − cost at LED wattage'],
    body: [
      'Holiday lights look cheap to run until you add up the hours. Enter how many strands you use, their wattage, how long they are on and your electricity rate to see the season cost and the cost per night.',
      'With 6 incandescent strands at 40 W, lit 6 hours a night for 30 nights, the lights use 43.2 kWh. At $0.17 per kWh that is $7.34. The same six strands in LED at 5 W use 5.4 kWh and cost $0.92, a saving of $6.43.',
      'Wattage varies by product, so read the label rather than trusting the defaults. Timers cut the hours lit, which cuts the cost in proportion. Everything runs in your browser and nothing is stored.',
    ],
    faq: [
      { q: 'How much does it cost to run holiday lights?', a: 'Six 40 W strands lit 6 hours a night for 30 nights use 43.2 kWh. At $0.17 per kWh that costs $7.34, or about $0.245 a night.' },
      { q: 'How much would I save by switching to LED?', a: 'Six LED strands at 5 W use 5.4 kWh over the same season and cost $0.92, so you save $6.43 compared with $7.34 for the incandescent strands.' },
      { q: 'How do I work out kWh for lights?', a: 'Multiply strands by watts by hours per day by days, then divide by 1,000. For the defaults that is 6 × 40 × 6 × 30 ÷ 1,000 = 43.2 kWh.' },
    ],
    sources: [],
  },
  related: ['holiday-lights', 'electricity-cost', 'outdoor-light-strands', 'youth-sports-season-cost'],
  examples: [
    // 6*40*6*30/1000 = 43.2 kWh; *0.17 = 7.344; /30 = 0.2448; LED 6*5*6*30/1000 = 5.4 kWh *0.17 = 0.918; saving 6.426
    { values: { strands: 6, watts: 40, hours: 6, days: 30, price: 0.17, ledWatts: 5 }, expect: { kwh: 43.2, cost: 7.344, perNight: 0.2448, ledCost: 0.918, saving: 6.426 }, tolerance: 1e-9 },
    // 10*10*4*20/1000 = 8 kWh; *0.20 = 1.6; /20 = 0.08; LED 10*5*4*20/1000 = 4 kWh *0.20 = 0.8; saving 0.8
    { values: { strands: 10, watts: 10, hours: 4, days: 20, price: 0.2, ledWatts: 5 }, expect: { kwh: 8, cost: 1.6, perNight: 0.08, ledCost: 0.8, saving: 0.8 }, tolerance: 1e-9 },
  ],
});
