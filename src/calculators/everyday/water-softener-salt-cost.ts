import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'water-softener-salt-cost',
  title: 'Water Softener Salt Cost Calculator',
  category: 'everyday',
  description: 'Work out how much salt your water softener uses and what it costs per month and year from regenerations per week, salt per cycle, bag size and bag price.',
  keywords: ['water softener salt cost', 'how much salt does a water softener use', 'water softener salt per year', 'softener salt bags per year', 'water softener running cost'],
  updated: '2026-12-01',
  inputs: [
    { id: 'regen', label: 'Regenerations per week', type: 'number', default: 2, min: 0, step: 0.5, info: 'How often the softener cleans itself. Check the unit settings or count the cycles.' },
    { id: 'salt', label: 'Salt per regeneration', type: 'number', suffix: 'lb', default: 7, min: 0, step: 0.5, info: 'Pounds of salt used per cycle. See your unit manual or setting.' },
    { id: 'bag', label: 'Bag size', type: 'number', suffix: 'lb', default: 40, min: 1, step: 1, info: 'Pounds of salt in one bag.' },
    { id: 'price', label: 'Bag price', type: 'number', prefix: '$', default: 7.5, min: 0, step: 0.25, info: 'What one bag costs.' },
  ],
  outputs: [
    { id: 'yearly', label: 'Salt cost per year', format: 'currency', primary: true, info: 'Bags per year × bag price.' },
    { id: 'monthly', label: 'Salt cost per month', format: 'currency', info: 'Yearly cost ÷ 12.' },
    { id: 'lbYear', label: 'Salt per year', format: 'number', precision: 0, suffix: 'lb', info: 'Regenerations per week × lb per cycle × 52.' },
    { id: 'bagsYear', label: 'Bags per year', format: 'number', precision: 1, info: 'Salt per year ÷ bag size.' },
  ],
  compute: (v) => {
    const r = num(v.regen), s = num(v.salt), b = num(v.bag), p = num(v.price);
    if ([r, s, b, p].some((x) => x === null)) return { yearly: null };
    if (r! < 0 || s! < 0 || b! < 1 || p! < 0) return { yearly: null, error: 'Enter values of 0 or more and a bag size of at least 1 lb.' };
    const lbYear = r! * s! * 52;
    const bagsYear = lbYear / b!;
    const yearly = bagsYear * p!;
    const monthly = yearly / 12;
    return {
      yearly, monthly, lbYear, bagsYear,
      tone: 'ok',
      badge: `${fmt(bagsYear, 1)} bags a year`,
      note: `${fmt(lbYear, 0)} lb of salt a year is ${fmt(bagsYear, 1)} bags, costing ${money(yearly)} a year or ${money(monthly)} a month. Real use varies with your water and settings.`,
      chart: {
        type: 'bar' as const,
        title: 'Salt cost',
        categories: ['Per month', 'Per year'],
        series: [{ name: 'Cost', values: [monthly, yearly] }],
        format: { format: 'currency', precision: 2 },
      },
      steps: [
        `Salt a year: ${fmt(r!)} × ${fmt(s!)} lb × 52 = ${fmt(lbYear)} lb`,
        `Bags: ${fmt(lbYear)} ÷ ${fmt(b!)} lb = ${fmt(bagsYear, 3)}`,
        `Cost: ${fmt(bagsYear, 3)} × ${money(p!)} = ${money(yearly)} a year, ${money(monthly)} a month`,
      ],
    };
  },
  content: {
    formula: [
      'Salt per year (lb) = regenerations per week × lb per regeneration × 52',
      'Bags per year = salt per year ÷ bag size',
      'Cost per year = bags per year × bag price',
    ],
    body: [
      'A salt-based water softener uses a fixed amount of salt each time it regenerates. Multiply the cycles per week by the pounds per cycle to get weekly use, scale it to a year, then price it by the bag.',
      'Enter your own regeneration count, salt per cycle and bag price. The calculator only turns those numbers into a cost; it does not judge water quality or settings. Everything runs in your browser and nothing is stored.',
      'For other running costs see the water heater and laundry cost calculators.',
    ],
    faq: [
      { q: 'How much does softener salt cost a year?', a: 'With 2 regenerations a week at 7 lb each you use 728 lb a year. On 40 lb bags at $7.50 that is 18.2 bags and $136.50 a year.' },
      { q: 'What is that per month?', a: '$136.50 ÷ 12 = $11.38 a month.' },
      { q: 'What about a heavier setup?', a: '3 regenerations a week at 10 lb is 1,560 lb a year, or 31.2 bags of 50 lb at $9, which is $280.80 a year.' },
      { q: 'Where do I find my regeneration settings?', a: 'Check the unit manual or control panel, or count the cycles over a few weeks.' },
    ],
    sources: [],
  },
  related: ['water-heater-cost', 'laundry-cost', 'dehumidifier-cost'],
  examples: [
    // 2*7*52 = 728 lb; 728/40 = 18.2 bags; 18.2*7.5 = 136.5; /12 = 11.375
    { values: { regen: 2, salt: 7, bag: 40, price: 7.5 }, expect: { lbYear: 728, bagsYear: 18.2, yearly: 136.5, monthly: 11.375 }, tolerance: 1e-9 },
    // 3*10*52 = 1560; /50 = 31.2; *9 = 280.8; /12 = 23.4
    { values: { regen: 3, salt: 10, bag: 50, price: 9 }, expect: { lbYear: 1560, bagsYear: 31.2, yearly: 280.8, monthly: 23.4 }, tolerance: 1e-9 },
  ],
});
