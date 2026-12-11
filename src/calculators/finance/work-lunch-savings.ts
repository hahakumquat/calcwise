import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

/** Future value of `m` deposited at the end of each month for n months at monthly rate r (fraction). */
const fvMonthly = (m: number, r: number, n: number) => (r === 0 ? m * n : (m * (Math.pow(1 + r, n) - 1)) / r);

export default defineCalculator({
  slug: 'work-lunch-savings',
  title: 'Work Lunch Savings Calculator',
  category: 'finance',
  description: 'See how much you save by packing lunch instead of buying it, per lunch, month and year, and what that money could grow to if invested monthly.',
  keywords: ['bring lunch to work savings', 'packed lunch vs buying lunch', 'work lunch cost calculator', 'brown bag lunch savings', 'how much does buying lunch cost per year'],
  updated: '2026-12-11',
  inputs: [
    { id: 'bought', label: 'Price of a bought lunch', type: 'number', prefix: '$', default: 14.5, min: 0, step: 0.25, info: 'What a typical lunch out costs you, including tax and tip if you pay them.' },
    { id: 'packed', label: 'Cost of a packed lunch', type: 'number', prefix: '$', default: 4.25, min: 0, step: 0.25, info: 'Your real average cost of groceries for one packed lunch.' },
    { id: 'perWeek', label: 'Lunches you would pack per week', type: 'number', default: 4, min: 0.5, max: 7, step: 0.5, info: 'How many bought lunches you would swap for a packed one in a typical week.' },
    { id: 'weeks', label: 'Weeks per year', type: 'number', default: 48, min: 1, max: 52, step: 1, info: 'Working weeks in a year. 48 leaves room for holidays and time off.' },
    { id: 'rate', label: 'Assumed yearly return', type: 'number', suffix: '%', default: 7, min: 0, max: 15, step: 0.5, info: 'An assumption, not a promise. Set 0 to see plain saving with no growth.' },
    { id: 'years', label: 'Years', type: 'number', default: 10, min: 1, max: 40, step: 1, info: 'How long the saving continues and stays invested.' },
  ],
  outputs: [
    { id: 'save', label: 'Saving per lunch', format: 'currency', primary: true, info: 'Bought price minus packed cost.' },
    { id: 'yearly', label: 'Saving per year', format: 'currency', info: 'Saving per lunch × lunches per week × weeks per year.' },
    { id: 'monthly', label: 'Saving per month', format: 'currency', info: 'Saving per year ÷ 12.' },
    { id: 'lunches', label: 'Packed lunches per year', format: 'number', precision: 1, info: 'Lunches per week × weeks per year.' },
    { id: 'future', label: 'If invested monthly', format: 'currency', info: 'The monthly saving deposited at the end of each month and compounded at the yearly return ÷ 12.' },
    { id: 'contributed', label: 'Total saved', format: 'currency', info: 'Saving per year × years, with no growth.' },
  ],
  compute: (v) => {
    const bought = num(v.bought);
    const packed = num(v.packed);
    const perWeek = num(v.perWeek);
    const weeks = num(v.weeks);
    const rate = num(v.rate);
    const years = num(v.years);
    if (bought === null || packed === null || perWeek === null || weeks === null || rate === null || years === null) return { save: null };
    if (bought < 0 || packed < 0 || perWeek <= 0 || weeks < 1 || rate < 0 || years < 1) return { save: null };
    if (packed >= bought) return { save: null, error: 'A packed lunch should cost less than a bought one for there to be a saving.' };
    const n = Math.round(years);
    const save = bought - packed;
    const lunches = perWeek * weeks;
    const yearly = save * lunches;
    const monthly = yearly / 12;
    const r = rate / 1200;
    const future = fvMonthly(monthly, r, n * 12);
    const contributed = yearly * n;
    const xs: number[] = [];
    const put: number[] = [];
    const gain: number[] = [];
    for (let y = 0; y <= n; y++) {
      xs.push(y);
      put.push(yearly * y);
      gain.push(fvMonthly(monthly, r, y * 12) - yearly * y);
    }
    const tone: 'good' | 'ok' = yearly >= 1000 ? 'good' : 'ok';
    return {
      save,
      yearly,
      monthly,
      lunches,
      future,
      contributed,
      tone,
      badge: `${money(yearly, 0)} saved a year`,
      note: `Packing ${perWeek} lunches a week for ${weeks} weeks saves ${money(yearly)} a year. Invested monthly at ${rate}% a year, ${n} years could grow to about ${money(future, 0)}. That return is an assumption.`,
      chart: {
        type: 'area',
        stacked: true,
        title: 'What the saving could become',
        x: xs,
        xLabel: 'Years',
        yFormat: { format: 'currency' },
        series: [
          { name: 'Money you saved', values: put },
          { name: 'Growth', values: gain },
        ],
      },
      steps: [
        `Saving per lunch = ${money(bought)} − ${money(packed)} = ${money(save)}`,
        `Lunches per year = ${perWeek} × ${weeks} = ${lunches}`,
        `Per year = ${money(save)} × ${lunches} = ${money(yearly)}`,
        `Per month = ${money(yearly)} ÷ 12 = ${money(monthly)}`,
        r === 0 ? `Invested at 0% = ${money(contributed)}` : `Invested = ${money(monthly)} × ((1 + ${(r * 100).toFixed(4)}%)^${n * 12} − 1) ÷ ${(r * 100).toFixed(4)}% = ${money(future)}`,
      ],
    };
  },
  content: {
    formula: [
      'Saving per lunch = bought price − packed cost',
      'Per year = saving per lunch × lunches per week × weeks per year',
      'Invested value = monthly saving × ((1 + r)ⁿ − 1) ÷ r, with r = yearly return ÷ 12 and n = years × 12',
    ],
    body: [
      'A bought lunch is easy to shrug off one day at a time. At $14.50, buying lunch four days a week for 48 weeks costs $2,784 a year. Packing the same meals at about $4.25 each costs $816, so the gap is $1,968 a year, or $164 a month.',
      'The page then shows what that monthly saving could become if you invested it instead. It assumes a steady return and one deposit at the end of every month, and it ignores tax, fees and inflation. Use it to see the size of the habit, not as a forecast.',
      'Enter your real packed cost, groceries included. If you only pack on some days, lower the lunches per week to your honest average.',
    ],
    faq: [
      { q: 'Does the packed cost include groceries?', a: 'Yes, enter your real average. If a packed lunch costs $4.25 in groceries, put 4.25. A lower guess makes the saving look bigger than it is.' },
      { q: 'What if I only pack some days?', a: 'Change the lunches per week. With the defaults, 4 lunches a week for 48 weeks is 192 packed lunches, and each saves $10.25, so $1,968.00 a year.' },
      { q: 'Is the return guaranteed?', a: 'No. It is an input and real returns vary and can be negative. At 7% the default example grows to about $28,386 over 10 years, from $19,680 put in. Set 0% to see only the money saved.' },
      { q: 'Why monthly compounding?', a: 'It matches the latte factor page. One twelfth of the yearly saving is deposited at the end of each month and grows at the yearly rate ÷ 12.' },
    ],
    sources: [],
  },
  related: ['eating-out-cost', 'latte-factor', 'meal-prep-containers', 'delivery-app-true-cost'],
  examples: [
    // save 14.50 − 4.25 = 10.25; lunches 4 × 48 = 192; yearly 10.25 × 192 = 1,968; monthly 164; contributed 19,680;
    // FV = 164 × ((1 + 0.07/12)^120 − 1) ÷ (0.07/12) = 164 × 173.0848 = 28,385.91.
    { values: { bought: 14.5, packed: 4.25, perWeek: 4, weeks: 48, rate: 7, years: 10 }, expect: { save: 10.25, yearly: 1968, monthly: 164, lunches: 192, future: 28385.91, contributed: 19680 }, tolerance: 1e-5 },
    // save 5; lunches 5 × 50 = 250; yearly 1,250; 0% so FV = 3 × 1,250 = 3,750.
    { values: { bought: 10, packed: 5, perWeek: 5, weeks: 50, rate: 0, years: 3 }, expect: { save: 5, yearly: 1250, lunches: 250, future: 3750, contributed: 3750 }, tolerance: 1e-9 },
  ],
});
