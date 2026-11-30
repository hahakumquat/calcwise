import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'chest-freezer-payback',
  title: 'Chest Freezer Payback Calculator',
  category: 'finance',
  description: 'See whether buying groceries in bulk covers the price of a chest freezer and the electricity it uses, and how many months it takes to pay for itself.',
  keywords: ['chest freezer payback', 'is a chest freezer worth it', 'chest freezer running cost', 'buying in bulk freezer savings', 'freezer break even'],
  updated: '2026-11-30',
  inputs: [
    { id: 'price', label: 'Freezer price', type: 'number', prefix: '$', default: 450, min: 0, step: 10, info: 'What you pay for the freezer, including delivery.' },
    { id: 'kwhYear', label: 'Energy use per year', type: 'number', suffix: 'kWh', default: 300, min: 0, step: 10, info: 'The yearly kWh on the freezer\'s energy label or spec sheet.' },
    { id: 'rate', label: 'Electricity price', type: 'number', prefix: '$', suffix: '/kWh', default: 0.16, min: 0, step: 0.01, info: 'Your rate in dollars per kWh. If you only have a bill, the electricity rate from your bill calculator works it out.' },
    { id: 'spend', label: 'Monthly grocery spend you would shift to bulk', type: 'number', prefix: '$', default: 400, min: 0, step: 10, info: 'The part of your monthly food spending you would buy in bulk or on sale to freeze.' },
    { id: 'savePct', label: 'Saving on that spend', type: 'number', suffix: '%', default: 15, min: 0, max: 100, step: 1, info: 'Your own estimate. Nothing says bulk buying saves any set amount, so try a low figure as well as a hopeful one.' },
    { id: 'years', label: 'Years you keep it', type: 'number', default: 5, min: 1, max: 30, step: 1, info: 'How long you expect the freezer to last.' },
  ],
  outputs: [
    { id: 'payback', label: 'Months to pay for itself', format: 'number', precision: 1, suffix: 'months', primary: true, info: 'Freezer price ÷ net monthly saving. Shows never when the electricity costs as much as you save.' },
    { id: 'power', label: 'Electricity per year', format: 'currency', info: 'kWh per year × price per kWh.' },
    { id: 'monthlySaving', label: 'Grocery saving per month', format: 'currency', info: 'Monthly spend shifted × saving percent.' },
    { id: 'netMonthly', label: 'Net saving per month', format: 'currency', info: 'Grocery saving minus electricity ÷ 12.' },
    { id: 'netYear', label: 'Net saving per year', format: 'currency', info: 'Net monthly saving × 12.' },
    { id: 'netTotal', label: 'Net over the years you keep it', format: 'currency', info: 'Net saving per year × years − freezer price. Negative means you lose money.' },
  ],
  compute: (v) => {
    const price = num(v.price), kwh = num(v.kwhYear), rate = num(v.rate), spend = num(v.spend), pct = num(v.savePct), years = num(v.years);
    if ([price, kwh, rate, spend, pct, years].some((x) => x === null)) return { payback: null };
    if ((price as number) < 0 || (kwh as number) < 0 || (rate as number) < 0 || (spend as number) < 0 || (pct as number) < 0 || (pct as number) > 100 || (years as number) < 1) return { payback: null, error: 'Amounts cannot be negative, the saving cannot be over 100%, and years must be at least 1.' };
    const p = price as number, y = years as number;
    const power = (kwh as number) * (rate as number);
    const monthlySaving = (spend as number) * ((pct as number) / 100);
    const netMonthly = monthlySaving - power / 12;
    const netYear = netMonthly * 12;
    const netTotal = netYear * y - p;
    const never = netMonthly <= 0;
    const payback = never ? null : p / netMonthly;
    const text = never ? 'never' : `${fmt(payback as number, 1)} months`;
    const xs: number[] = [];
    const cum: number[] = [];
    const months = Math.round(y * 12);
    for (let m = 0; m <= months; m++) { xs.push(m); cum.push(netMonthly * m - p); }
    return {
      payback,
      power,
      monthlySaving,
      netMonthly,
      netYear,
      netTotal,
      tone: never ? 'bad' : (payback as number) <= y * 12 ? 'good' : 'warn',
      badge: never ? 'Never pays back' : (payback as number) <= y * 12 ? `Pays back in ${text}` : 'Not within your years',
      note: never
        ? `The freezer uses $${fmt(power)} of electricity a year, which is as much as, or more than, you save on groceries ($${fmt(monthlySaving * 12)} a year), so it never pays for itself at these numbers.`
        : `The freezer saves a net $${fmt(netMonthly)} a month after $${fmt(power)} a year of power, and pays for itself in ${text}. Over ${fmt(y, 0)} years you end up $${fmt(netTotal)} ${netTotal >= 0 ? 'ahead' : 'behind'}. The saving percent is your own estimate, so test a lower one too.`,
      chart: {
        type: 'line' as const,
        title: 'Net position by month (saving minus price)',
        x: xs,
        xLabel: 'Month',
        yFormat: { format: 'currency' as const },
        series: [{ name: 'Net position', values: cum }],
      },
      steps: [
        `Electricity = ${fmt(kwh as number, 0)} kWh × $${fmt(rate as number)} = $${fmt(power)} a year`,
        `Grocery saving = $${fmt(spend as number)} × ${fmt(pct as number, 0)}% = $${fmt(monthlySaving)} a month`,
        `Net monthly = $${fmt(monthlySaving)} − $${fmt(power)} ÷ 12 = $${fmt(netMonthly)}`,
        `Payback = $${fmt(p)} ÷ $${fmt(netMonthly)} = ${never ? 'never' : fmt(payback as number, 2) + ' months'}`,
        `Net over ${fmt(y, 0)} years = $${fmt(netYear)} × ${fmt(y, 0)} − $${fmt(p)} = $${fmt(netTotal)}`,
      ],
    };
  },
  content: {
    formula: [
      'Electricity per year = kWh per year × price per kWh',
      'Net monthly = spend shifted × saving % − electricity per year ÷ 12',
      'Payback months = freezer price ÷ net monthly',
      'Net over the years = net monthly × 12 × years − freezer price',
    ],
    body: [
      'A chest freezer lets you buy in bulk, catch sales and freeze leftovers, but it costs money to buy and to run. This calculator sets the grocery saving against the price of the freezer and its electricity, and tells you how many months it takes to pay for itself.',
      'The saving percent is the number that decides everything, and it is yours to estimate. Nothing guarantees a set saving from bulk buying, and food that is wasted or never eaten cancels it out. Try a low figure such as 2% as well as a hopeful one to see how fragile the result is.',
      'Delivery, repairs and the space the freezer takes up are not counted beyond the price you enter. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How long does a chest freezer take to pay for itself?', a: 'Divide the price by the net monthly saving. A $450 freezer using 300 kWh a year at $0.16 costs $48.00 a year to run. Shifting $400 a month to bulk at a 15% saving gives $60.00 a month, so the net is $56.00 and payback is 8.0 months.' },
      { q: 'How much does a chest freezer cost to run?', a: 'Multiply its yearly kWh by your price per kWh. 300 kWh at $0.16 is $48.00 a year, or $4.00 a month.' },
      { q: 'What if I only save 2%?', a: 'The monthly saving falls to $8.00, so the net is $4.00 a month and payback is 112.5 months, far longer than a freezer lasts. The saving percent is your own estimate, so test a low one.' },
      { q: 'How much do I end up ahead over five years?', a: 'At $56.00 net a month the freezer nets $672.00 a year. Over 5 years that is $3,360.00 less the $450 price, which is $2,910.00.' },
    ],
  },
  related: ['bulk-buy-break-even', 'warehouse-membership-break-even', 'electricity-rate-from-bill', 'electricity-cost', 'payback-period'],
  examples: [
    // power = 300 × 0.16 = 48; saving = 400 × 0.15 = 60; net = 60 − 48/12 = 56; payback = 450 / 56 = 8.0357; year = 672; 5 years = 3,360 − 450 = 2,910
    { values: { price: 450, kwhYear: 300, rate: 0.16, spend: 400, savePct: 15, years: 5 }, expect: { power: 48, monthlySaving: 60, netMonthly: 56, payback: 8.0357, netYear: 672, netTotal: 2910 }, tolerance: 1e-4 },
    // saving = 400 × 0.02 = 8; net = 8 − 4 = 4; payback = 450 / 4 = 112.5
    { values: { price: 450, kwhYear: 300, rate: 0.16, spend: 400, savePct: 2, years: 5 }, expect: { monthlySaving: 8, netMonthly: 4, payback: 112.5 }, tolerance: 1e-9 },
  ],
});
