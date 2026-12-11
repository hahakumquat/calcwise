import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'savings-rate-calculator',
  title: 'Savings Rate Calculator',
  seoTitle: 'Savings Rate Calculator',
  metaDescription: 'Work out your savings rate from monthly take-home pay and spending, with optional pre-tax retirement saving, and see how much you save a year.',
  updated: '2026-12-11',
  category: 'finance',
  description: 'Find the share of your income you keep, from take-home pay, spending and any pre-tax retirement saving.',
  keywords: ['savings rate calculator', 'how to calculate savings rate', 'what is my savings rate', 'savings rate formula', 'personal savings rate'],
  popular: false,
  inputs: [
    { id: 'takeHome', label: 'Monthly take-home pay', type: 'number', prefix: '$', default: 6000, min: 0, step: 100, info: 'Pay that lands in your account after tax and after pre-tax retirement contributions.' },
    { id: 'spending', label: 'Monthly spending', type: 'number', prefix: '$', default: 4200, min: 0, step: 100, info: 'Everything you spend in a month, including rent, bills and fun.' },
    { id: 'pretax', label: 'Pre-tax retirement saved per month (optional)', type: 'number', prefix: '$', default: 0, min: 0, step: 50, info: 'For example 401(k) or similar contributions taken from your paycheck. Enter 0 if none.' },
  ],
  outputs: [
    { id: 'rate', label: 'Savings rate', format: 'percent', precision: 1, primary: true, info: 'Saved per month divided by take-home pay plus pre-tax saving.' },
    { id: 'monthly', label: 'Saved per month', format: 'currency', precision: 0, info: 'Take-home minus spending, plus pre-tax saving.' },
    { id: 'annual', label: 'Saved per year', format: 'currency', precision: 0, info: '12 times the monthly amount.' },
  ],
  compute: (v) => {
    const takeHome = num(v.takeHome);
    const spending = num(v.spending);
    const pretax = num(v.pretax);
    if (takeHome === null || spending === null || pretax === null) return { rate: null };
    if (takeHome < 0 || spending < 0 || pretax < 0) return { rate: null, error: 'Amounts cannot be negative.' };
    const base = takeHome + pretax;
    if (base <= 0) return { rate: null, error: 'Enter a take-home pay above $0.' };

    const monthly = takeHome - spending + pretax;
    const rate = monthly / base;
    const annual = monthly * 12;
    const pct = +(rate * 100).toFixed(1);
    const tone = rate >= 0.2 ? 'good' : rate >= 0.1 ? 'ok' : rate >= 0 ? 'warn' : 'bad';
    const x = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    return {
      rate,
      monthly,
      annual,
      tone,
      badge: rate < 0 ? 'Spending more than you earn' : `Saving ${pct}% of income`,
      chart: {
        type: 'line',
        title: 'Total saved at this rate (no investment growth)',
        x,
        xLabel: 'Years',
        yFormat: { format: 'currency', precision: 0 },
        series: [{ name: 'Saved', values: x.map((y) => +(annual * y).toFixed(2)) }],
      },
      steps: [
        `Saved per month = ${money(takeHome, 0)} − ${money(spending, 0)}${pretax > 0 ? ` + ${money(pretax, 0)} pre-tax` : ''} = ${money(monthly, 0)}`,
        `Income base = ${money(takeHome, 0)}${pretax > 0 ? ` + ${money(pretax, 0)}` : ''} = ${money(base, 0)}`,
        `Savings rate = ${money(monthly, 0)} ÷ ${money(base, 0)} = ${pct}%`,
        `Saved per year = 12 × ${money(monthly, 0)} = ${money(annual, 0)}`,
      ],
      note: `You save ${money(monthly, 0)} a month, which is ${pct}% of your income and ${money(annual, 0)} a year.`,
    };
  },
  content: {
    formula: [
      'Saved per month = take-home − spending + pre-tax retirement saving',
      'Savings rate = saved per month ÷ (take-home + pre-tax retirement saving)',
      'Saved per year = 12 × saved per month',
    ],
    body: [
      'Your savings rate is the share of your income that you keep instead of spending. It is a simple way to compare months, track progress and see how much room a budget leaves.',
      'With $6,000 take-home and $4,200 of spending, you keep $1,800 a month. That is 30% of take-home pay, or $21,600 a year.',
    ],
    sections: [
      {
        heading: 'How to use it',
        paragraphs: [
          'Enter what lands in your account each month and what you spend. If part of your pay goes into a pre-tax retirement plan, add it in the optional box: it counts as saved and is added to the income base so the rate is not understated.',
          'This version measures against take-home pay. Some people measure against gross pay instead, which gives a lower percentage for the same dollars, so compare like with like when you read other figures.',
        ],
      },
    ],
    faq: [
      { q: 'How do I calculate my savings rate?', a: 'Subtract spending from take-home pay, add any pre-tax retirement saving, and divide by take-home plus pre-tax saving. For $6,000 take-home and $4,200 spending that is $1,800 ÷ $6,000 = 30%.' },
      { q: 'How much is that per year?', a: 'Twelve times the monthly amount. Saving $1,800 a month is $21,600 a year.' },
      { q: 'Why add pre-tax retirement saving to both sides?', a: 'It is money you saved that never reached your take-home pay. With $6,000 take-home, $4,200 spending and $500 pre-tax, you save $2,300 of a $6,500 base, which is 35.4%.' },
      { q: 'What if I spend more than I take home?', a: 'The rate is negative. For $5,000 take-home and $5,500 spending it is −$500 ÷ $5,000 = −10%, meaning you are drawing down savings or borrowing.' },
      { q: 'What is a good savings rate?', a: 'There is no single answer. It depends on your goals, debts and stage of life. This tool only does the arithmetic on your own figures.' },
    ],
    sources: [{ label: 'Simple arithmetic on your own figures; no external data' }],
  },
  related: ['savings-rate-escalator', 'years-to-fi', 'savings-goal', 'budget-50-30-20'],
  examples: [
    // (6000 - 4200) / 6000 = 0.30; 1800 x 12 = 21600
    { values: { takeHome: 6000, spending: 4200, pretax: 0 }, expect: { rate: 0.3, monthly: 1800, annual: 21600 }, tolerance: 1e-9 },
    // saved 6000 - 4200 + 500 = 2300; base 6500; 2300/6500 = 0.353846...; 2300 x 12 = 27600
    { values: { takeHome: 6000, spending: 4200, pretax: 500 }, expect: { rate: 0.3538461538, monthly: 2300, annual: 27600 }, tolerance: 1e-6 },
    // (5000 - 5500) / 5000 = -0.10; -500 x 12 = -6000
    { values: { takeHome: 5000, spending: 5500, pretax: 0 }, expect: { rate: -0.1, monthly: -500, annual: -6000 }, tolerance: 1e-9 },
  ],
});
