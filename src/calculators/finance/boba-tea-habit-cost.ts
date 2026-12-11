import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

/** Future value of `m` deposited at the end of each month for n months at monthly rate r (fraction). */
const fvMonthly = (m: number, r: number, n: number) => (r === 0 ? m * n : (m * (Math.pow(1 + r, n) - 1)) / r);

export default defineCalculator({
  slug: 'boba-tea-habit-cost',
  title: 'Boba Tea Habit Cost Calculator',
  category: 'finance',
  description: 'See what your boba tea habit costs per week, month and year, and what the same money could grow to if you invested it each month instead.',
  keywords: ['boba tea cost calculator', 'how much does boba cost per year', 'bubble tea habit cost', 'boba budget', 'boba vs investing', 'weekly boba spending'],
  updated: '2026-12-11',
  inputs: [
    { id: 'perWeek', label: 'Drinks per week', type: 'number', default: 3, min: 0.5, max: 21, step: 0.5, info: 'How many boba drinks you buy in a typical week. Use a decimal for less often, such as 0.5 for every other week.' },
    { id: 'price', label: 'Price per drink', type: 'number', prefix: '$', default: 6.75, min: 0, step: 0.25, info: 'What one drink costs. Include tax and tip if you pay them, because the page only counts what you enter.' },
    { id: 'years', label: 'Years', type: 'number', default: 10, min: 1, max: 40, step: 1, info: 'How long to project the habit, and how long the money would be invested instead.' },
    { id: 'rate', label: 'Assumed yearly return', type: 'number', suffix: '%', default: 7, min: 0, max: 15, step: 0.5, info: 'An assumption, not a promise. Real returns vary and can be negative. Set 0 to see plain saving with no growth.' },
  ],
  outputs: [
    { id: 'annual', label: 'Cost per year', format: 'currency', primary: true, info: 'Drinks per week × 52 × price per drink.' },
    { id: 'monthly', label: 'Cost per month', format: 'currency', info: 'Cost per year ÷ 12.' },
    { id: 'total', label: 'Cost over the years', format: 'currency', info: 'Cost per year × years, with no growth.' },
    { id: 'future', label: 'If invested monthly instead', format: 'currency', info: 'One twelfth of the yearly cost invested at the end of each month and compounded at the monthly return (yearly rate ÷ 12).' },
    { id: 'growth', label: 'Growth earned', format: 'currency', info: 'The invested value minus what you put in.' },
  ],
  compute: (v) => {
    const perWeek = num(v.perWeek);
    const price = num(v.price);
    const years = num(v.years);
    const rate = num(v.rate);
    if (perWeek === null || price === null || years === null || rate === null || perWeek <= 0 || price < 0 || years < 1 || rate < 0) return { annual: null };
    const n = Math.round(years);
    const annual = perWeek * 52 * price;
    const monthly = annual / 12;
    const total = annual * n;
    const r = rate / 12 / 100;
    const future = fvMonthly(monthly, r, n * 12);
    const growth = future - total;
    const xs: number[] = [];
    const contrib: number[] = [];
    const gain: number[] = [];
    for (let y = 0; y <= n; y++) {
      xs.push(y);
      contrib.push(annual * y);
      gain.push(fvMonthly(monthly, r, y * 12) - annual * y);
    }
    const tone: 'good' | 'ok' | 'warn' | 'bad' = annual < 300 ? 'good' : annual < 800 ? 'ok' : annual < 1800 ? 'warn' : 'bad';
    return {
      annual,
      monthly,
      total,
      future,
      growth,
      tone,
      badge: `${money(annual, 0)} a year on boba`,
      note: `${money(annual)} a year is ${money(total)} over ${n} years. Invested monthly at ${rate}% a year it could be about ${money(future, 0)}. That return is an assumption, and a drink you love may be worth it.`,
      chart: {
        type: 'area',
        stacked: true,
        title: 'What the money could become',
        x: xs,
        xLabel: 'Years',
        yFormat: { format: 'currency' },
        series: [
          { name: 'Money you put in', values: contrib },
          { name: 'Growth', values: gain },
        ],
      },
      steps: [
        `Per year = ${perWeek} × 52 × ${money(price)} = ${money(annual)}`,
        `Per month = ${money(annual)} ÷ 12 = ${money(monthly)}`,
        `Over ${n} years = ${money(annual)} × ${n} = ${money(total)}`,
        r === 0
          ? `Invested at 0% = ${money(total)}`
          : `Invested = ${money(monthly)} × ((1 + ${(r * 100).toFixed(4)}%)^${n * 12} − 1) ÷ ${(r * 100).toFixed(4)}% = ${money(future)}`,
        `Growth = ${money(future)} − ${money(total)} = ${money(growth)}`,
      ],
    };
  },
  content: {
    formula: [
      'Per year = drinks per week × 52 × price',
      'Per month = per year ÷ 12',
      'Invested value = monthly amount × ((1 + r)ⁿ − 1) ÷ r, with r = yearly return ÷ 12 and n = years × 12',
    ],
    body: [
      'Boba is a small treat that repeats. Three drinks a week at $6.75 does not feel like much on any one day, but it adds up to $1,053 a year. This calculator shows the yearly and monthly cost, then what the same money could become if you invested it each month instead.',
      'The investing figure assumes a steady return and one deposit at the end of every month. Real returns are uneven, and the result ignores tax, fees and inflation, so treat it as a way to see the size of a habit, not a forecast. Set the return to 0% to see plain saving.',
      'This is not saying never buy boba. Pick the number that feels right for you, and use the page to see the trade-off. If you add tax and tip to the price you enter, the result includes them.',
    ],
    faq: [
      { q: 'Is this saying I should never buy boba?', a: 'No. It shows the trade-off so you can pick your own number. A weekly treat you enjoy can be a good use of money.' },
      { q: 'How much does 3 boba a week cost per year?', a: 'At $6.75 a drink it is 3 × 52 × $6.75 = $1,053 a year, or $87.75 a month. Over 10 years that is $10,530.' },
      { q: 'Why 52 weeks?', a: 'The page assumes a steady weekly habit all year. If you skip weeks, lower the drinks per week to your real average.' },
      { q: 'Is 7% guaranteed?', a: 'No. It is an assumption, and real returns vary and can be negative. Try 0% to see the money with no growth: $10,530 over 10 years. At 7% the example grows to about $15,188, which is $4,658 of growth.' },
      { q: 'Does it include tax and tip?', a: 'Only if you put them in the price. Enter the full amount you pay per drink.' },
      { q: 'What about a daily coffee or other habits?', a: 'The latte factor calculator does the same sum with a yearly deposit and any purchase you like.' },
    ],
    sources: [],
  },
  related: ['latte-factor', 'snack-habit-cost-per-year', 'eating-out-cost', 'no-spend-challenge'],
  examples: [
    // annual = 3 × 52 × 6.75 = 1,053; monthly 87.75; total 10,530; r = 0.07/12, n = 120:
    // FV = 87.75 × ((1 + 0.07/12)^120 − 1) ÷ (0.07/12) = 15,188.19; growth 4,658.19.
    { values: { perWeek: 3, price: 6.75, years: 10, rate: 7 }, expect: { annual: 1053, monthly: 87.75, total: 10530, future: 15188.19, growth: 4658.19 }, tolerance: 1e-5 },
    // 1 × 52 × 7 = 364; × 5 = 1,820; 0% so FV = total.
    { values: { perWeek: 1, price: 7, years: 5, rate: 0 }, expect: { annual: 364, total: 1820, future: 1820, growth: 0 }, tolerance: 1e-9 },
    // 7 × 52 × 6 = 2,184; 1 year total 2,184; FV 2,255.45; growth 71.45.
    { values: { perWeek: 7, price: 6, years: 1, rate: 7 }, expect: { annual: 2184, total: 2184, future: 2255.45, growth: 71.45 }, tolerance: 1e-5 },
  ],
});
