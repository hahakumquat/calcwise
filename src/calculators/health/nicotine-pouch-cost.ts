import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'nicotine-pouch-cost',
  title: 'Nicotine Pouch Cost Calculator',
  category: 'health',
  description: 'See what nicotine pouches cost per year, month and pouch from cans a week and price per can, plus what that money could grow to if invested instead.',
  keywords: ['nicotine pouch cost', 'zyn cost per year', 'how much do nicotine pouches cost', 'nicotine pouch savings calculator', 'cost of pouches per month'],
  updated: '2026-12-11',
  inputs: [
    { id: 'cans', label: 'Cans per week', type: 'number', default: 3, min: 0.25, max: 20, step: 0.25, info: 'How many cans you go through in a typical week.' },
    { id: 'price', label: 'Price per can', type: 'number', prefix: '$', default: 5.5, min: 0, step: 0.25, info: 'What you pay for one can, including tax. Use your real local price.' },
    { id: 'pouches', label: 'Pouches per can', type: 'number', default: 20, min: 1, max: 100, step: 1, info: 'The count printed on the can. Many cans hold 15 or 20.' },
    { id: 'years', label: 'Years to project', type: 'number', default: 10, min: 1, max: 40, step: 1, info: 'How long to project the cost and the invested alternative.' },
    { id: 'rate', label: 'Assumed investment return (assumption)', type: 'number', suffix: '% a year', default: 7, min: 0, max: 20, step: 0.5, info: 'An assumption, not a forecast. Real returns vary and can be negative. 0 means the money is just kept.' },
  ],
  outputs: [
    { id: 'annual', label: 'Cost per year', format: 'currency', primary: true, info: 'Cans per week × 52 × price per can.' },
    { id: 'monthly', label: 'Cost per month', format: 'currency', info: 'Cost per year ÷ 12.' },
    { id: 'perPouch', label: 'Cost per pouch', format: 'currency', info: 'Price per can ÷ pouches per can.' },
    { id: 'perDay', label: 'Pouches per day', format: 'number', precision: 2, info: 'Cans per week × pouches per can ÷ 7.' },
    { id: 'total', label: 'Cost over the years', format: 'currency', info: 'Cost per year × years.' },
    { id: 'fv', label: 'If invested monthly instead', format: 'currency', info: 'Monthly cost put aside at the end of each month and compounded monthly at the assumed return. Not a forecast.' },
  ],
  compute: (v) => {
    const cans = num(v.cans), price = num(v.price), pouches = num(v.pouches), yearsRaw = num(v.years), rate = num(v.rate);
    if ([cans, price, pouches, yearsRaw, rate].some((x) => x === null)) return { annual: null };
    const C = cans as number, P = price as number, PC = pouches as number, Y = Math.round(yearsRaw as number), RT = rate as number;
    if (C <= 0 || P < 0 || PC < 1 || Y < 1 || RT < 0) return { annual: null, error: 'Enter cans, a price of zero or more, at least 1 pouch per can and at least 1 year.' };
    const annual = C * 52 * P;
    const monthly = annual / 12;
    const perPouch = P / PC;
    const perDay = (C * PC) / 7;
    const total = annual * Y;
    const r = RT / 12 / 100;
    const growth = (n: number) => (r === 0 ? n : (Math.pow(1 + r, n) - 1) / r);
    const fv = monthly * growth(Y * 12);
    const xs: number[] = [], kept: number[] = [], grown: number[] = [];
    for (let y = 0; y <= Y; y++) { xs.push(y); kept.push(annual * y); grown.push(monthly * growth(y * 12)); }
    return {
      annual, monthly, perPouch, perDay, total, fv,
      tone: 'ok' as const,
      badge: `$${fmt(monthly, 0)} a month`,
      note: 'This shows cost only and makes no health claims. For help with stopping, contact a doctor or a quit-line service in your area.',
      chart: { type: 'line' as const, title: 'Cost over time', x: xs, xLabel: 'Years', yFormat: { format: 'currency' as const }, series: [{ name: 'Money spent', values: kept }, { name: `Invested at ${fmt(RT, 1)}% (assumed)`, values: grown }] },
      steps: [
        `Per year = ${fmt(C, 2)} cans × 52 × $${fmt(P, 2)} = $${fmt(annual, 2)}`,
        `Per pouch = $${fmt(P, 2)} ÷ ${fmt(PC)} = $${fmt(perPouch, 3)}; pouches per day = ${fmt(C, 2)} × ${fmt(PC)} ÷ 7 = ${fmt(perDay, 2)}`,
        `Invested: $${fmt(monthly, 2)} a month for ${Y * 12} months at ${fmt(RT, 2)}% a year = $${fmt(fv, 2)}`,
      ],
    };
  },
  content: {
    formula: [
      'Per year = cans per week × 52 × price per can',
      'Per pouch = price per can ÷ pouches per can; pouches per day = cans per week × pouches per can ÷ 7',
      'Invested total = monthly cost × ((1 + r ÷ 12)^n − 1) ÷ (r ÷ 12), with r the yearly return and n the months',
    ],
    body: [
      'Nicotine pouches are sold by the can, so the cost is easy to lose track of. Enter how many cans you use in a week and what a can costs, and this calculator shows the cost per year, per month and per pouch.',
      'It also shows what the same money could grow to if you put it aside every month and invested it. The return is an assumption you choose, not a forecast. Set it to 0 to see simply the money kept.',
      'This page describes cost only and makes no health claims. If you want help to stop, talk to a doctor or look for a quit-line service in your area. Everything runs in your browser and nothing is stored.',
    ],
    faq: [
      { q: 'Does this count nicotine intake?', a: 'No. It only does the money arithmetic: cans, price and pouches per can.' },
      { q: 'Why 52 weeks?', a: 'It assumes a steady habit all year. With the defaults, 3 cans × 52 × $5.50 is $858.00 a year, or $71.50 a month.' },
      { q: 'Is the 7% return guaranteed?', a: 'No. It is an assumption you can change. With the defaults, $71.50 a month for 10 years at 7% comes to about $12,375.56. Set the return to 0 and it is $8,580.00, the money kept.' },
      { q: 'How many pouches a day is that?', a: 'With 3 cans of 20 a week, it is 3 × 20 ÷ 7 = about 8.57 pouches a day, at $0.275 each.' },
      { q: 'Is there a similar calculator for cigarettes?', a: 'Yes, the quit smoking savings calculator does the same arithmetic for cigarettes.' },
    ],
    sources: [],
  },
  related: ['quit-smoking-savings', 'latte-factor', 'no-spend-challenge'],
  examples: [
    // annual 3x52x5.5=858; monthly 71.5; per pouch .275; per day 60/7=8.5714; total 8580; FV 71.5 x 173.08394 = 12375.56
    { values: { cans: 3, price: 5.5, pouches: 20, years: 10, rate: 7 }, expect: { annual: 858, monthly: 71.5, perPouch: 0.275, perDay: 60 / 7, total: 8580, fv: 12375.56 }, tolerance: 1e-5 },
    // 7x52x6 = 2184; per pouch .4; per day 15; 0% -> FV = total
    { values: { cans: 7, price: 6, pouches: 15, years: 1, rate: 0 }, expect: { annual: 2184, perPouch: 0.4, perDay: 15, total: 2184, fv: 2184 }, tolerance: 1e-9 },
  ],
});
