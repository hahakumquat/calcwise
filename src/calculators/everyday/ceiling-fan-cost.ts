import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'ceiling-fan-cost',
  title: 'Ceiling Fan Electricity Cost Calculator',
  category: 'everyday',
  description: 'Find out what a ceiling fan costs to run per day, month and year from its wattage, hours of use and your electricity price per kWh.',
  keywords: ['ceiling fan electricity cost', 'how much does it cost to run a ceiling fan', 'ceiling fan running cost per month', 'ceiling fan watts cost per hour', 'is a ceiling fan cheap to run'],
  updated: '2026-12-01',
  inputs: [
    { id: 'watts', label: 'Fan power', type: 'number', suffix: 'W', default: 75, min: 1, step: 5, info: 'Wattage on the fan label or manual, at the speed you use. Many ceiling fans draw 15 to 90 W; this is a typical range, check yours.' },
    { id: 'hours', label: 'Hours per day', type: 'number', suffix: 'h', default: 8, min: 0, max: 24, step: 0.5, info: 'How long the fan runs on an average day.' },
    { id: 'price', label: 'Electricity price', type: 'number', prefix: '$', suffix: '/kWh', default: 0.17, min: 0, step: 0.01, info: 'Your rate from the electric bill, in dollars per kWh.' },
  ],
  outputs: [
    { id: 'daily', label: 'Cost per day', format: 'currency', precision: 3, primary: true, info: 'Watts × hours ÷ 1,000 × price.' },
    { id: 'monthly', label: 'Cost per month', format: 'currency', info: 'Yearly cost ÷ 12.' },
    { id: 'yearly', label: 'Cost per year', format: 'currency', info: 'Daily cost × 365.' },
    { id: 'kwhDay', label: 'Energy per day', format: 'number', precision: 3, suffix: 'kWh', info: 'Watts × hours ÷ 1,000.' },
  ],
  compute: (v) => {
    const w = num(v.watts), h = num(v.hours), p = num(v.price);
    if ([w, h, p].some((x) => x === null)) return { daily: null };
    if (w! <= 0 || h! < 0 || h! > 24 || p! < 0) return { daily: null, error: 'Enter watts above 0, hours from 0 to 24 and a price of 0 or more.' };
    const kwhDay = (w! * h!) / 1000;
    const daily = kwhDay * p!;
    const yearly = daily * 365;
    const monthly = yearly / 12;
    return {
      daily, monthly, yearly, kwhDay,
      tone: 'good',
      badge: `${fmt(daily * 100, 1)} cents a day`,
      note: `A ${fmt(w!, 0)} W fan running ${fmt(h!)} hours uses ${fmt(kwhDay, 3)} kWh a day, costing ${money(daily, 3)}. That is ${money(monthly)} a month and ${money(yearly)} a year.`,
      chart: {
        type: 'bar' as const,
        title: 'Ceiling fan cost',
        categories: ['Per month', 'Per year'],
        series: [{ name: 'Cost', values: [monthly, yearly] }],
        format: { format: 'currency', precision: 2 },
      },
      steps: [
        `Energy per day: ${fmt(w!, 0)} W × ${fmt(h!)} h ÷ 1,000 = ${fmt(kwhDay, 3)} kWh`,
        `Cost per day: ${fmt(kwhDay, 3)} × ${money(p!)} = ${money(daily, 3)}`,
        `Per year: ${money(daily, 3)} × 365 = ${money(yearly)}`,
        `Per month: ${money(yearly)} ÷ 12 = ${money(monthly)}`,
      ],
    };
  },
  content: {
    formula: [
      'Energy per day (kWh) = watts × hours per day ÷ 1,000',
      'Cost per day = kWh × price per kWh',
      'Cost per year = cost per day × 365',
    ],
    body: [
      'A ceiling fan is one of the cheapest ways to feel cooler. It moves air rather than cooling it, so it draws far less power than an air conditioner. The cost is simply the fan\'s wattage, multiplied by the hours it runs, divided by 1,000 to give kilowatt-hours, times your price per kWh.',
      'Wattage depends on the speed setting. The label usually shows the highest-speed figure, and low speed can use a fraction of it. Enter the watts for the speed you actually use. Fans with a light kit add the bulb wattage on top.',
      'For other appliances use the electricity cost calculator, or see what a window air conditioner costs to run for comparison.',
    ],
    faq: [
      { q: 'How much does it cost to run a ceiling fan?', a: 'A 75 W fan running 8 hours a day uses 0.6 kWh, which costs $0.102 a day at $0.17 per kWh.' },
      { q: 'What is that per month and per year?', a: 'The same fan costs 0.102 × 365 = $37.23 a year, or $3.10 a month.' },
      { q: 'Is a ceiling fan cheaper than air conditioning?', a: 'Usually yes by a wide margin. A 75 W fan uses about 0.075 kWh an hour, while a window air conditioner often uses a kilowatt or more. A fan cools people, not rooms, so turn it off when nobody is there.' },
      { q: 'How do I find my fan\'s wattage?', a: 'Check the label on the motor housing or the manual. If it only lists volts and amps, multiply them to get watts.' },
    ],
    sources: [
      { label: 'U.S. Department of Energy: Fans for cooling', url: 'https://www.energy.gov/energysaver/fans-cooling' },
    ],
  },
  related: ['electricity-cost', 'window-ac-cost', 'led-bulb-savings'],
  examples: [
    // 75*8/1000 = 0.6 kWh; *0.17 = 0.102; *365 = 37.23; /12 = 3.1025
    { values: { watts: 75, hours: 8, price: 0.17 }, expect: { kwhDay: 0.6, daily: 0.102, yearly: 37.23, monthly: 3.1025 }, tolerance: 1e-9 },
    // 50*10/1000 = 0.5 kWh; *0.25 = 0.125; *365 = 45.625; /12 = 3.8020833
    { values: { watts: 50, hours: 10, price: 0.25 }, expect: { kwhDay: 0.5, daily: 0.125, yearly: 45.625, monthly: 3.8020833333333335 }, tolerance: 1e-9 },
  ],
});
