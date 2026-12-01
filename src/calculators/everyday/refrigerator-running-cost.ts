import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'refrigerator-running-cost',
  title: 'Refrigerator Running Cost Calculator',
  category: 'everyday',
  description: 'Find what your fridge costs to run per day, month, year and over 10 years from the yearly kWh on its EnergyGuide label and your electricity price.',
  keywords: ['refrigerator running cost', 'how much does a fridge cost to run', 'refrigerator electricity cost per year', 'fridge cost per month', 'energyguide kwh per year cost'],
  updated: '2026-12-01',
  inputs: [
    { id: 'kwh', label: 'Fridge energy use per year', type: 'number', suffix: 'kWh', default: 400, min: 0, step: 10, info: 'The yearly kWh printed on the yellow EnergyGuide label or in the manual. Older fridges often use more than the label of a new one.' },
    { id: 'price', label: 'Electricity price', type: 'number', prefix: '$', suffix: '/kWh', default: 0.17, min: 0, step: 0.01, info: 'Your rate from the electric bill, in dollars per kWh.' },
  ],
  outputs: [
    { id: 'yearly', label: 'Cost per year', format: 'currency', primary: true, info: 'Yearly kWh × price per kWh.' },
    { id: 'monthly', label: 'Cost per month', format: 'currency', info: 'Yearly cost ÷ 12.' },
    { id: 'daily', label: 'Cost per day', format: 'currency', precision: 3, info: 'Yearly cost ÷ 365.' },
    { id: 'tenYear', label: 'Cost over 10 years', format: 'currency', info: 'Yearly cost × 10 at today\'s price.' },
  ],
  compute: (v) => {
    const k = num(v.kwh), p = num(v.price);
    if (k === null || p === null) return { yearly: null };
    if (k < 0 || p < 0) return { yearly: null, error: 'Enter values of 0 or more.' };
    const yearly = k * p;
    const monthly = yearly / 12;
    const daily = yearly / 365;
    const tenYear = yearly * 10;
    return {
      yearly, monthly, daily, tenYear,
      tone: 'ok',
      badge: `${money(monthly)} a month`,
      note: `${fmt(k, 0)} kWh a year at ${money(p)} per kWh costs ${money(yearly)} a year, ${money(monthly)} a month or ${money(daily, 3)} a day.`,
      chart: {
        type: 'bar' as const,
        title: 'Running cost',
        categories: ['Per month', 'Per year'],
        series: [{ name: 'Cost', values: [monthly, yearly] }],
        format: { format: 'currency', precision: 2 },
      },
      steps: [
        `Per year: ${fmt(k)} kWh × ${money(p)} = ${money(yearly)}`,
        `Per month: ${money(yearly)} ÷ 12 = ${money(monthly)}`,
        `Per day: ${money(yearly)} ÷ 365 = ${money(daily, 3)}`,
        `10 years: ${money(yearly)} × 10 = ${money(tenYear)}`,
      ],
    };
  },
  content: {
    formula: [
      'Cost per year = yearly kWh × price per kWh',
      'Cost per month = cost per year ÷ 12',
      'Cost per day = cost per year ÷ 365',
    ],
    body: [
      'Every new refrigerator in the US carries a yellow EnergyGuide label that lists its estimated yearly electricity use in kWh. Multiply that figure by your own electricity price and you have the yearly running cost.',
      'The label figure is a lab estimate. A fridge in a hot kitchen, one that is packed full or one with worn door seals will use more. If you cannot find a label, a plug-in energy meter over a few days gives a real reading.',
      'To price other appliances by wattage use the electricity cost calculator, or see the chest freezer payback calculator for a second freezer.',
    ],
    faq: [
      { q: 'How much does a refrigerator cost to run per year?', a: 'A fridge rated at 400 kWh a year with electricity at $0.17 per kWh costs 400 × 0.17 = $68.00 a year.' },
      { q: 'What is that per month and per day?', a: '$68.00 ÷ 12 = $5.67 a month, and $68.00 ÷ 365 = $0.186 a day.' },
      { q: 'What does an older, thirstier fridge cost?', a: 'At 600 kWh a year and $0.25 per kWh the cost is $150.00 a year, or $1,500.00 over 10 years.' },
      { q: 'Where do I find the yearly kWh?', a: 'On the EnergyGuide label inside the fridge or the manual. Many manufacturer product pages list it too.' },
    ],
    sources: [
      { label: 'U.S. Department of Energy: Energy Saver', url: 'https://www.energy.gov/energysaver' },
    ],
  },
  related: ['electricity-cost', 'standby-power-cost', 'chest-freezer-payback'],
  examples: [
    // 400*0.17 = 68; /12 = 5.6667; /365 = 0.186301; *10 = 680
    { values: { kwh: 400, price: 0.17 }, expect: { yearly: 68, monthly: 68 / 12, daily: 68 / 365, tenYear: 680 }, tolerance: 1e-9 },
    // 600*0.25 = 150; /12 = 12.5; /365 = 0.410959; *10 = 1500
    { values: { kwh: 600, price: 0.25 }, expect: { yearly: 150, monthly: 12.5, daily: 150 / 365, tenYear: 1500 }, tolerance: 1e-9 },
  ],
});
