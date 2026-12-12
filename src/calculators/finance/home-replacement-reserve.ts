import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const usd0 = (n: number) => (n < 0 ? '-' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US');
const usd2 = (n: number) => (n < 0 ? '-' : '') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const ITEMS = [
  { id: 'roof', name: 'Roof' },
  { id: 'hvac', name: 'HVAC' },
  { id: 'wh', name: 'Water heater' },
  { id: 'paint', name: 'Exterior paint' },
  { id: 'app', name: 'Appliances' },
];

export default defineCalculator({
  slug: 'home-replacement-reserve',
  title: 'Home Replacement Reserve Calculator',
  category: 'finance',
  description: 'Work out how much to save each month for a new roof, HVAC, water heater, paint and appliances, and how much you should already have set aside by now.',
  keywords: ['home replacement reserve', 'how much to save for a new roof', 'home sinking fund by component', 'home repair savings per month', 'replacement reserve calculator'],
  updated: '2026-12-12',
  inputs: [
    { id: 'roofCost', label: 'Roof: replacement cost', type: 'number', prefix: '$', default: 12000, min: 0, step: 100, info: 'What it would cost to replace the roof today.' },
    { id: 'roofLife', label: 'Roof: expected life', type: 'number', suffix: 'years', default: 25, min: 0, step: 1, info: 'Your own estimate of how many years it lasts in total.' },
    { id: 'roofAge', label: 'Roof: current age', type: 'number', suffix: 'years', default: 10, min: 0, step: 1, info: 'How many years old it is now.' },
    { id: 'hvacCost', label: 'HVAC: replacement cost', type: 'number', prefix: '$', default: 9000, min: 0, step: 100, info: 'What it would cost to replace the hvac today.' },
    { id: 'hvacLife', label: 'HVAC: expected life', type: 'number', suffix: 'years', default: 15, min: 0, step: 1, info: 'Your own estimate of how many years it lasts in total.' },
    { id: 'hvacAge', label: 'HVAC: current age', type: 'number', suffix: 'years', default: 8, min: 0, step: 1, info: 'How many years old it is now.' },
    { id: 'whCost', label: 'Water heater: replacement cost', type: 'number', prefix: '$', default: 1500, min: 0, step: 100, info: 'What it would cost to replace the water heater today.' },
    { id: 'whLife', label: 'Water heater: expected life', type: 'number', suffix: 'years', default: 12, min: 0, step: 1, info: 'Your own estimate of how many years it lasts in total.' },
    { id: 'whAge', label: 'Water heater: current age', type: 'number', suffix: 'years', default: 6, min: 0, step: 1, info: 'How many years old it is now.' },
    { id: 'paintCost', label: 'Exterior paint: replacement cost', type: 'number', prefix: '$', default: 6000, min: 0, step: 100, info: 'What it would cost to replace the exterior paint today.' },
    { id: 'paintLife', label: 'Exterior paint: expected life', type: 'number', suffix: 'years', default: 10, min: 0, step: 1, info: 'Your own estimate of how many years it lasts in total.' },
    { id: 'paintAge', label: 'Exterior paint: current age', type: 'number', suffix: 'years', default: 4, min: 0, step: 1, info: 'How many years old it is now.' },
    { id: 'appCost', label: 'Appliances: replacement cost', type: 'number', prefix: '$', default: 5000, min: 0, step: 100, info: 'What it would cost to replace the appliances today.' },
    { id: 'appLife', label: 'Appliances: expected life', type: 'number', suffix: 'years', default: 12, min: 0, step: 1, info: 'Your own estimate of how many years it lasts in total.' },
    { id: 'appAge', label: 'Appliances: current age', type: 'number', suffix: 'years', default: 7, min: 0, step: 1, info: 'How many years old it is now.' },
  ],
  outputs: [
    { id: 'monthly', label: 'Save per month', format: 'currency', primary: true, precision: 2, info: 'Sum of each item cost divided by its life in months.' },
    { id: 'yearly', label: 'Save per year', format: 'currency', precision: 2, info: 'Monthly total times 12.' },
    { id: 'shouldHave', label: 'Should have saved by now', format: 'currency', precision: 2, info: 'Sum of cost x age / life for each item.' },
    { id: 'totalCost', label: 'Total replacement cost', format: 'currency', precision: 2, info: 'Sum of all five replacement costs.' },
    { id: 'toFund', label: 'Still to fund', format: 'currency', precision: 2, info: 'Total replacement cost minus what you should have saved by now.' },
  ],
  compute: (v) => {
    let monthly = 0, shouldHave = 0, totalCost = 0;
    const rows: { name: string; mo: number }[] = [];
    const steps: string[] = [];
    for (const it of ITEMS) {
      const cost = num(v[it.id + 'Cost']) ?? 0, life = num(v[it.id + 'Life']) ?? 0, age = num(v[it.id + 'Age']) ?? 0;
      if (cost < 0 || life < 0 || age < 0) return { monthly: null, error: 'Values cannot be negative.' };
      if (cost > 0 && life <= 0) return { monthly: null, error: `Enter a life of more than 0 years for ${it.name.toLowerCase()}.` };
      const mo = life > 0 ? cost / (life * 12) : 0;
      monthly += mo;
      shouldHave += life > 0 ? (cost * age) / life : 0;
      totalCost += cost;
      rows.push({ name: it.name, mo });
      if (cost > 0) steps.push(`${it.name}: ${usd0(cost)} ÷ (${life} × 12) = ${usd2(mo)} a month`);
    }
    const toFund = totalCost - shouldHave;
    steps.push(`Total = ${usd2(monthly)} a month; should have saved ${usd2(shouldHave)}; still to fund ${usd2(toFund)}`);
    return {
      monthly, yearly: monthly * 12, shouldHave, totalCost, toFund,
      chart: {
        type: 'bar',
        title: 'Monthly saving by item',
        categories: rows.map((r) => r.name),
        series: [{ name: 'Per month', values: rows.map((r) => r.mo) }],
        format: { format: 'currency' },
      },
      tone: 'ok',
      badge: `${usd2(monthly)} a month`,
      note: 'Lives are your own estimates. Real replacement costs and timing vary, so revisit the numbers each year.',
      steps,
    };
  },
  content: {
    formula: [
      'Monthly per item = replacement cost ÷ (life in years × 12)',
      'Total monthly = sum of the five items',
      'Should have saved by now = sum of cost × age ÷ life',
      'Total replacement cost = sum of costs',
      'Still to fund = total replacement cost − should have saved',
    ],
    body: [
      'Big home components wear out on their own schedules. A replacement reserve spreads each one over its life, so a new roof is a planned withdrawal instead of a shock. This calculator takes five components, each with a replacement cost, an expected life and a current age.',
      'It gives the monthly amount to set aside, the amount you would have saved by now if you had started on day one, and how much is still left to fund. If the second number is bigger than your real savings, that is your catch-up gap.',
      'The lives are your own estimates, so the calculator makes no claim about how long any item lasts. It also ignores inflation and interest, which would move the figures in opposite directions.',
    ],
    faq: [
      { q: 'What is the result with the default inputs?', a: 'Roof $40.00, HVAC $50.00, water heater $10.42, exterior paint $50.00 and appliances $34.72 a month, for a total of $185.14 a month.' },
      { q: 'How much should I have saved by now?', a: 'With the defaults, $15,666.67 of the $33,500.00 total replacement cost, which leaves $17,833.33 still to fund.' },
      { q: 'How is the monthly amount worked out?', a: 'Each item cost is divided by its life in months. A $12,000 roof with a 25 year life is $12,000 ÷ 300 = $40.00 a month.' },
      { q: 'What if an item is already past its life?', a: 'Its share of should have saved is more than its cost. Replace it, then start the age over with the new cost.' },
      { q: 'Does this account for inflation?', a: 'No. Use today\'s replacement cost and update it each year.' },
    ],
    sources: [],
  },
  related: ['home-maintenance-budget', 'sinking-fund', 'emergency-fund'],
  examples: [
    // monthly: 12000/300=40 + 9000/180=50 + 1500/144=10.4167 + 6000/120=50 + 5000/144=34.7222 = 185.1389
    // should have: 12000*10/25=4800 + 9000*8/15=4800 + 1500*6/12=750 + 6000*4/10=2400 + 5000*7/12=2916.6667 = 15666.6667
    // total cost 33500; to fund 33500-15666.6667 = 17833.3333
    { values: { roofCost: 12000, roofLife: 25, roofAge: 10, hvacCost: 9000, hvacLife: 15, hvacAge: 8, whCost: 1500, whLife: 12, whAge: 6, paintCost: 6000, paintLife: 10, paintAge: 4, appCost: 5000, appLife: 12, appAge: 7 }, expect: { monthly: 185.1389, yearly: 2221.6667, shouldHave: 15666.6667, totalCost: 33500, toFund: 17833.3333 }, tolerance: 1e-3 },
  ],
});
