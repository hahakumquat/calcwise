import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'slow-cooker-cost',
  title: 'Slow Cooker Electricity Cost Calculator',
  category: 'everyday',
  description: 'See what a slow cooker costs per meal and per year from its wattage, cooking hours, meals per week and your electricity price per kWh.',
  keywords: ['slow cooker electricity cost', 'how much does it cost to run a slow cooker', 'crock pot electricity cost per hour', 'slow cooker cost per meal', 'slow cooker watts cost'],
  updated: '2026-12-01',
  inputs: [
    { id: 'watts', label: 'Slow cooker power', type: 'number', suffix: 'W', default: 200, min: 1, step: 10, info: 'Wattage on the label. Many slow cookers are rated 150 to 300 W, but once hot they cycle on and off, so the average draw is often lower; this is an assumption.' },
    { id: 'hours', label: 'Hours per meal', type: 'number', suffix: 'h', default: 8, min: 0, max: 24, step: 0.5, info: 'How long the cooker runs for one meal.' },
    { id: 'meals', label: 'Meals per week', type: 'number', default: 3, min: 0, max: 21, step: 1, info: 'How many slow cooker meals you make in a typical week.' },
    { id: 'price', label: 'Electricity price', type: 'number', prefix: '$', suffix: '/kWh', default: 0.17, min: 0, step: 0.01, info: 'Your rate from the electric bill, in dollars per kWh.' },
  ],
  outputs: [
    { id: 'perMeal', label: 'Cost per meal', format: 'currency', precision: 3, primary: true, info: 'Watts × hours ÷ 1,000 × price.' },
    { id: 'yearly', label: 'Cost per year', format: 'currency', info: 'Cost per meal × meals per week × 52.' },
    { id: 'monthly', label: 'Cost per month', format: 'currency', info: 'Yearly cost ÷ 12.' },
    { id: 'kwhMeal', label: 'Energy per meal', format: 'number', precision: 3, suffix: 'kWh', info: 'Watts × hours ÷ 1,000.' },
  ],
  compute: (v) => {
    const w = num(v.watts), h = num(v.hours), m = num(v.meals), p = num(v.price);
    if ([w, h, m, p].some((x) => x === null)) return { perMeal: null };
    if (w! <= 0 || h! < 0 || h! > 24 || m! < 0 || p! < 0) return { perMeal: null, error: 'Enter watts above 0, hours from 0 to 24 and values of 0 or more elsewhere.' };
    const kwhMeal = (w! * h!) / 1000;
    const perMeal = kwhMeal * p!;
    const yearly = perMeal * m! * 52;
    const monthly = yearly / 12;
    return {
      perMeal, yearly, monthly, kwhMeal,
      tone: 'good',
      badge: `${fmt(perMeal * 100, 1)} cents a meal`,
      note: `${fmt(h!)} hours at ${fmt(w!, 0)} W uses ${fmt(kwhMeal, 3)} kWh, costing ${money(perMeal, 3)} a meal. ${fmt(m!, 0)} meals a week is ${money(yearly)} a year. Real cookers cycle on and off, so the true figure is often lower.`,
      chart: {
        type: 'bar' as const,
        title: 'Slow cooker cost',
        categories: ['Per month', 'Per year'],
        series: [{ name: 'Cost', values: [monthly, yearly] }],
        format: { format: 'currency', precision: 2 },
      },
      steps: [
        `Energy per meal: ${fmt(w!, 0)} W × ${fmt(h!)} h ÷ 1,000 = ${fmt(kwhMeal, 3)} kWh`,
        `Cost per meal: ${fmt(kwhMeal, 3)} × ${money(p!)} = ${money(perMeal, 3)}`,
        `Per year: ${money(perMeal, 3)} × ${fmt(m!, 0)} × 52 = ${money(yearly)}`,
        `Per month: ${money(yearly)} ÷ 12 = ${money(monthly)}`,
      ],
    };
  },
  content: {
    formula: [
      'Energy per meal (kWh) = watts × hours ÷ 1,000',
      'Cost per meal = kWh × price per kWh',
      'Cost per year = cost per meal × meals per week × 52',
    ],
    body: [
      'Slow cookers are cheap to run because they use low power for a long time. Multiply the wattage by the hours, divide by 1,000 for kilowatt-hours, then multiply by your electricity price. Eight hours at 200 W is only 1.6 kWh.',
      'The wattage on the label is the maximum. A slow cooker heats up, then its thermostat cycles the element on and off to hold temperature, so average draw is often lower. If you have a plug-in power meter, use its reading for the most accurate answer.',
      'To compare with other ways of cooking, try the oven vs air fryer vs slow cooker calculator or the general electricity cost calculator.',
    ],
    faq: [
      { q: 'How much does it cost to run a slow cooker for 8 hours?', a: 'At 200 W for 8 hours it uses 1.6 kWh. At $0.17 per kWh that costs $0.272, about 27 cents.' },
      { q: 'What does that come to per year?', a: 'Three meals a week is 0.272 × 3 × 52 = $42.43 a year, or $3.54 a month.' },
      { q: 'Is a slow cooker cheaper than an oven?', a: 'Often yes. An oven draws well over 1,000 W while heating, whereas a slow cooker draws a couple of hundred watts, though it runs for longer. Compare your own numbers with the oven cost calculator.' },
      { q: 'Does the low or high setting change the cost?', a: 'Slightly. High reaches temperature sooner and the element cycles more, but both settings usually end up drawing similar energy over a full cook. Enter your average wattage for the best estimate.' },
    ],
    sources: [
      { label: 'U.S. Department of Energy: Estimating appliance and home electronic energy use', url: 'https://www.energy.gov/energysaver/estimating-appliance-and-home-electronic-energy-use' },
    ],
  },
  related: ['electricity-cost', 'cook-appliance-cost', 'oven-cost'],
  examples: [
    // 200*8/1000 = 1.6 kWh; *0.17 = 0.272; *3*52 = 42.432; /12 = 3.536
    { values: { watts: 200, hours: 8, meals: 3, price: 0.17 }, expect: { kwhMeal: 1.6, perMeal: 0.272, yearly: 42.432, monthly: 3.536 }, tolerance: 1e-9 },
    // 300*6/1000 = 1.8 kWh; *0.20 = 0.36; *2*52 = 37.44; /12 = 3.12
    { values: { watts: 300, hours: 6, meals: 2, price: 0.2 }, expect: { kwhMeal: 1.8, perMeal: 0.36, yearly: 37.44, monthly: 3.12 }, tolerance: 1e-9 },
  ],
});
