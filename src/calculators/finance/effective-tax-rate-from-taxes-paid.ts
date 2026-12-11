import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'effective-tax-rate-from-taxes-paid',
  title: 'Effective Tax Rate Calculator',
  seoTitle: 'Effective Tax Rate Calculator',
  metaDescription: 'Find your effective tax rate from the total tax you paid and your gross income, and compare it with your marginal rate to see the gap.',
  updated: '2026-12-11',
  category: 'finance',
  description: 'Divide the tax you actually paid by your income to get your effective rate, and compare it with your marginal rate.',
  keywords: ['effective tax rate calculator', 'effective vs marginal tax rate', 'how to calculate effective tax rate', 'average tax rate', 'total tax rate'],
  popular: false,
  inputs: [
    { id: 'tax', label: 'Total tax paid in the year', type: 'number', prefix: '$', default: 18000, min: 0, step: 500, info: 'Add up federal, state and payroll (FICA) tax. Your tax return and pay stubs show these.' },
    { id: 'income', label: 'Gross income', type: 'number', prefix: '$', default: 95000, min: 0, step: 1000, info: 'Total income before any tax is taken out.' },
    { id: 'marginal', label: 'Marginal tax rate (optional)', type: 'number', suffix: '%', default: 22, min: 0, max: 100, step: 1, info: 'The rate on your last dollar of income, often your federal bracket. Enter 0 to skip the comparison.' },
  ],
  outputs: [
    { id: 'rate', label: 'Effective tax rate', format: 'percent', precision: 2, primary: true, info: 'Total tax paid divided by gross income.' },
    { id: 'gap', label: 'Gap below marginal rate (percentage points)', format: 'number', precision: 2, info: 'Marginal rate minus effective rate. Blank if no marginal rate is entered.' },
    { id: 'left', label: 'Income left after tax', format: 'currency', precision: 0, info: 'Gross income minus total tax paid.' },
  ],
  compute: (v) => {
    const tax = num(v.tax);
    const income = num(v.income);
    const marginal = num(v.marginal);
    if (tax === null || income === null || marginal === null) return { rate: null };
    if (tax < 0 || income < 0 || marginal < 0) return { rate: null, error: 'Amounts cannot be negative.' };
    if (income <= 0) return { rate: null, error: 'Enter a gross income above $0.' };
    if (tax > income) return { rate: null, error: 'Tax paid cannot be more than your income.' };

    const rate = tax / income;
    const left = income - tax;
    const pct = +(rate * 100).toFixed(2);
    const hasMarginal = marginal > 0;
    const gap = hasMarginal ? marginal - rate * 100 : null;
    const tone = rate < 0.15 ? 'good' : rate < 0.25 ? 'ok' : rate < 0.35 ? 'warn' : 'bad';
    return {
      rate,
      gap,
      left,
      tone,
      badge: `Effective rate ${pct}%`,
      chart: {
        type: 'donut',
        title: 'Where your income goes',
        slices: [
          { label: 'Tax paid', value: tax },
          { label: 'Left after tax', value: left },
        ],
        format: { format: 'currency', precision: 0 },
        centerLabel: 'Effective rate',
        centerValue: `${pct}%`,
      },
      steps: [
        `Effective rate = ${money(tax, 0)} ÷ ${money(income, 0)} = ${pct}%`,
        `Left after tax = ${money(income, 0)} − ${money(tax, 0)} = ${money(left, 0)}`,
        ...(gap !== null ? [`Gap = ${marginal}% − ${pct}% = ${gap.toFixed(2)} percentage points`] : []),
      ],
      note: `You paid ${money(tax, 0)} on ${money(income, 0)} of income, an effective rate of ${pct}%, leaving ${money(left, 0)}.${gap !== null ? (gap >= 0 ? ` That is ${gap.toFixed(2)} points below your ${marginal}% marginal rate.` : ` That is ${(-gap).toFixed(2)} points above your ${marginal}% marginal rate.`) : ''}`,
    };
  },
  content: {
    formula: [
      'Effective tax rate = total tax paid ÷ gross income',
      'Gap = marginal rate − effective rate (in percentage points)',
      'Income left = gross income − total tax paid',
    ],
    body: [
      'Your effective tax rate is the share of your total income that went to tax. Your marginal rate is the rate on your next dollar. They differ because only part of your income is taxed at the top rate.',
      'With $18,000 of total tax on $95,000 of income, your effective rate is 18.95%. If your marginal rate is 22%, the gap is 3.05 points, and you keep $77,000.',
    ],
    sections: [
      {
        heading: 'How to use it',
        paragraphs: [
          'Enter all the tax you paid for the year: federal income tax, state income tax and payroll tax. Then enter your gross income. Add your marginal rate if you want to see how far below it your average sits.',
          'The result depends on what you count as tax. Including payroll tax gives a higher figure than income tax alone, so use the same definition when you compare years.',
        ],
      },
    ],
    faq: [
      { q: 'How do I calculate my effective tax rate?', a: 'Divide the total tax you paid by your gross income. For $18,000 of tax on $95,000 of income that is 18,000 ÷ 95,000 = 18.95%.' },
      { q: 'What is the difference between effective and marginal rate?', a: 'The effective rate is the average share of all income paid in tax. The marginal rate applies only to your last dollar. With a 22% marginal rate and an 18.95% effective rate, the gap is 3.05 percentage points.' },
      { q: 'How much do I keep after tax?', a: 'Gross income minus total tax. For $95,000 income and $18,000 tax, you keep $77,000.' },
      { q: 'Should I include payroll tax?', a: 'It is your choice, but be consistent. This tool takes whatever total you enter, so including FICA raises the effective rate compared with income tax alone.' },
      { q: 'Can the effective rate be above the marginal rate?', a: 'Yes, if your total includes payroll and state tax but the marginal rate you enter is only the federal bracket. The gap then shows as negative in the note.' },
    ],
    sources: [{ label: 'Simple arithmetic on your own figures; no external data' }],
  },
  related: ['income-tax', 'tax-set-aside', 'tax-refund-estimator', 'self-employment-tax'],
  examples: [
    // 18000 / 95000 = 0.18947368; gap = 22 - 18.947368 = 3.052632; 95000 - 18000 = 77000
    { values: { tax: 18000, income: 95000, marginal: 22 }, expect: { rate: 0.1894736842, gap: 3.0526315789, left: 77000 }, tolerance: 1e-6 },
    // 10000 / 80000 = 0.125; gap = 12 - 12.5 = -0.5; left 70000
    { values: { tax: 10000, income: 80000, marginal: 12 }, expect: { rate: 0.125, gap: -0.5, left: 70000 }, tolerance: 1e-9 },
  ],
});
