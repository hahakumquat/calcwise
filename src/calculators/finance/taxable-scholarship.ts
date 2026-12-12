import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'taxable-scholarship',
  title: 'Taxable Scholarship Calculator',
  category: 'finance',
  description: 'See how much of your scholarship or grant money is taxable when it exceeds tuition, fees and books, and what that portion costs in tax. Arithmetic only.',
  keywords: ['is my scholarship taxable', 'taxable scholarship calculator', 'scholarship room and board taxable', 'scholarship income tax', 'qualified education expenses', 'taxable grant money'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'scholarships', label: 'Scholarships and grants', type: 'number', prefix: '$', default: 20000, min: 0, step: 500, info: 'Total scholarship and grant money for the year that you did not have to work for or repay.' },
    { id: 'qualified', label: 'Tuition, required fees, books and supplies', type: 'number', prefix: '$', default: 14000, min: 0, step: 250, optional: true, placeholder: '0', info: 'Qualified expenses only: tuition, required fees, and books, supplies and equipment the course requires. Room and board is not qualified.' },
    { id: 'marginal', label: 'Federal marginal tax rate', type: 'number', suffix: '%', default: 12, min: 0, max: 50, step: 1, info: 'Your top federal bracket. Used to estimate the tax on the taxable part.' },
  ],
  outputs: [
    { id: 'taxable', label: 'Taxable scholarship', format: 'currency', precision: 2, primary: true, info: 'Scholarships minus qualified expenses, never below zero.' },
    { id: 'tax', label: 'Estimated federal tax', format: 'currency', precision: 2, info: 'Taxable amount times your marginal rate.' },
    { id: 'share', label: 'Share of scholarship that is taxable', format: 'percent', precision: 1, info: 'Taxable amount divided by total scholarships.' },
    { id: 'taxFree', label: 'Tax-free part', format: 'currency', precision: 2, info: 'The part of the scholarship covered by qualified expenses.' },
  ],
  compute: (v) => {
    const scholarships = num(v.scholarships);
    const marginal = num(v.marginal);
    if (scholarships === null || marginal === null) return { taxable: null };
    const qualified = num(v.qualified) ?? 0;
    if (scholarships <= 0 || qualified < 0 || marginal < 0) return { taxable: null };
    const taxable = Math.max(0, scholarships - qualified);
    const taxFree = scholarships - taxable;
    const tax = (taxable * marginal) / 100;
    const share = taxable / scholarships;
    return {
      taxable,
      tax,
      share,
      taxFree,
      tone: taxable > 0 ? ('warn' as const) : ('ok' as const),
      badge: taxable > 0 ? 'Part of it is taxable' : 'Fully covered by qualified expenses',
      note: taxable > 0
        ? `Your ${money(scholarships, 0)} scholarship is ${money(taxFree)} tax-free and ${money(taxable)} (${fmt(share * 100, 1)}%) taxable. At ${fmt(marginal)}% that is about ${money(tax)}. This is arithmetic, not tax advice: degree-candidate status and other rules apply.`
        : `Your qualified expenses of ${money(qualified, 0)} cover the whole ${money(scholarships, 0)} scholarship, so nothing is taxable in this simple model. This is arithmetic, not tax advice: degree-candidate status and other rules apply.`,
      chart: {
        type: 'bar' as const,
        title: 'Where the scholarship money falls',
        format: { format: 'currency' as const },
        categories: ['Tax-free', 'Taxable'],
        series: [{ name: 'Scholarship', values: [+taxFree.toFixed(2), +taxable.toFixed(2)] }],
      },
      steps: [
        `Taxable = ${money(scholarships)} - ${money(qualified)} = ${money(taxable)} (never below zero)`,
        `Share taxable = ${money(taxable)} ÷ ${money(scholarships)} = ${fmt(share * 100, 1)}%`,
        `Tax = ${money(taxable)} × ${fmt(marginal)}% = ${money(tax)}`,
      ],
    };
  },
  content: {
    formula: [
      'Taxable scholarship = scholarships and grants - qualified expenses, not below zero',
      'Estimated tax = taxable scholarship × marginal rate',
      'Taxable share = taxable scholarship ÷ scholarships and grants',
    ],
    body: [
      'Scholarship and grant money is generally tax-free only up to what you spend on tuition, required fees, and books, supplies and equipment the course requires. Anything beyond that, such as money that pays for room and board, is generally treated as income. This page does that subtraction and applies your tax rate.',
      'Example: a $20,000 scholarship with $14,000 of qualified expenses leaves $6,000 taxable, which is 30% of the award. At a 12% marginal rate that is $720.00. Room and board is not a qualified expense, so it does not reduce the taxable amount.',
      'This is arithmetic, not tax advice. Rules such as degree-candidate status, scholarships paid for teaching or research work, and how the same expenses are used for education credits all change the answer. The IRS explains them in Publication 970, so check it or a tax professional before you file. It runs only in your browser.',
    ],
    faq: [
      { q: 'Is room and board covered by a tax-free scholarship?', a: 'No. Room and board is not a qualified expense, so scholarship money that pays for it is generally taxable. In the example, only the $14,000 of tuition, fees and books is tax-free.' },
      { q: 'What counts as a qualified expense?', a: 'Tuition, fees required for enrollment, and books, supplies and equipment required for your courses. Travel, living costs and optional fees are left out of this calculator.' },
      { q: 'How is the taxable amount worked out?', a: 'Scholarships minus qualified expenses, with a floor of zero. With $20,000 and $14,000 the result is $6,000, or 30%, and at 12% the tax is $720.00. If qualified expenses are $25,000 or more, the taxable amount is $0.00.' },
      { q: 'Can the same expenses also be used for the American opportunity credit?', a: 'Generally not at the same time. Expenses paid with tax-free scholarship money cannot also support a credit, so some people choose to treat more of the scholarship as income. See the AOTC calculator and IRS Publication 970.' },
      { q: 'Is this tax advice?', a: 'No. It is arithmetic only. Degree-candidate status and other rules apply, so check IRS Publication 970 or ask a tax professional.' },
    ],
    sources: [
      { label: 'IRS Publication 970, Tax Benefits for Education', url: 'https://www.irs.gov/publications/p970' },
    ],
  },
  related: ['aotc-credit', 'college-net-price'],
  examples: [
    // taxable 20000 - 14000 = 6000; tax 6000 * 0.12 = 720; share 6000 / 20000 = 0.3; tax-free 14000
    { values: { scholarships: 20000, qualified: 14000, marginal: 12 }, expect: { taxable: 6000, tax: 720, share: 0.3, taxFree: 14000 } },
    // qualified 25000 exceeds the scholarship: taxable 0, tax-free 20000
    { values: { scholarships: 20000, qualified: 25000, marginal: 12 }, expect: { taxable: 0, tax: 0, share: 0, taxFree: 20000 } },
  ],
});
