import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'vehicle-donation-deduction',
  title: 'Vehicle Donation Tax Deduction Calculator',
  metaDescription: 'Estimate the tax deduction and tax saved when you donate a car to charity, based on whether the charity sells it or keeps it, and whether you itemize.',
  updated: '2026-12-12',
  category: 'finance',
  description: 'See how much a vehicle donation can cut your tax bill after the standard deduction, using the sale price or fair market value.',
  keywords: ['vehicle donation tax deduction calculator', 'car donation tax deduction', 'donate car to charity tax savings', 'form 1098-c deduction', 'car donation fair market value vs sale price'],
  inputs: [
    { id: 'fmv', label: 'Fair market value of the vehicle', type: 'number', prefix: '$', default: 6000, min: 0, step: 100, info: 'What a similar vehicle would sell for between a willing buyer and seller, for example from a used-car pricing guide.' },
    { id: 'sale', label: 'What the charity sells it for', type: 'number', prefix: '$', default: 4200, min: 0, step: 100, info: 'The gross sale price the charity reports to you on Form 1098-C. Ignored if the charity keeps and uses the vehicle.' },
    {
      id: 'use',
      label: 'What does the charity do with it?',
      type: 'select',
      default: 'sells',
      options: [
        { value: 'sells', label: 'Sells it' },
        { value: 'keeps', label: 'Keeps and uses it' },
      ],
      info: 'Usually, if the charity sells the vehicle your deduction is limited to the sale price (capped at fair market value). If it keeps it for its own use, you can generally deduct fair market value. Check IRS rules for your case.',
    },
    { id: 'rate', label: 'Your marginal tax rate', type: 'number', suffix: '%', default: 24, min: 0, max: 60, step: 1, info: 'The federal rate on your last dollars of income. State tax is not included.' },
    { id: 'other', label: 'Your other itemized deductions', type: 'number', prefix: '$', default: 14000, min: 0, step: 500, info: 'Mortgage interest, state and local taxes (up to the cap), other charity and so on, before this donation.' },
    { id: 'std', label: 'Standard deduction', type: 'number', prefix: '$', default: 16100, min: 0, step: 100, info: 'A placeholder you can edit. Check irs.gov for the amount for your filing status and tax year.' },
  ],
  outputs: [
    { id: 'saved', label: 'Estimated tax saved', format: 'currency', precision: 2, primary: true, info: 'Extra deduction over what you would take anyway, times your marginal rate.' },
    { id: 'deduction', label: 'Vehicle deduction', format: 'currency', precision: 2, info: 'Sale price (capped at fair market value) if sold, or fair market value if kept and used.' },
    { id: 'extra', label: 'Extra over the standard deduction', format: 'currency', precision: 2, info: 'How much larger your deductions become because of the donation.' },
  ],
  compute: (v) => {
    const fmv = num(v.fmv), sale = num(v.sale), r = num(v.rate), o = num(v.other), s = num(v.std);
    const sells = v.use !== 'keeps';
    if (fmv === null || r === null || o === null || s === null || (sells && sale === null)) return { saved: null };
    if (fmv < 0 || (sells && sale! < 0) || o < 0 || s < 0) return { saved: null, error: 'Amounts cannot be negative.' };
    if (r < 0 || r > 60) return { saved: null, error: 'Enter a tax rate between 0% and 60%.' };

    const deduction = sells ? Math.min(fmv, sale!) : fmv;
    const before = Math.max(s, o);
    const after = Math.max(s, o + deduction);
    const extra = after - before;
    const saved = extra * (r / 100);

    return {
      saved,
      deduction,
      extra,
      tone: saved > 0 ? 'good' : 'ok',
      badge: saved > 0 ? `About ${money(saved, 0)} less tax` : 'No tax benefit: you would not itemize',
      chart: {
        type: 'bar',
        title: 'Total deductions with and without the donation',
        categories: ['Without donation', 'With donation'],
        series: [{ name: 'Deductions you take', values: [before, after] }],
        format: CURRENCY,
        highlight: 1,
      },
      steps: [
        `Deduction = ${sells ? `min(${money(fmv, 0)}, ${money(sale!, 0)})` : money(fmv, 0)} = ${money(deduction, 2)}`,
        `Deductions without the donation = max(${money(s, 0)}, ${money(o, 0)}) = ${money(before, 2)}`,
        `Deductions with the donation = max(${money(s, 0)}, ${money(o, 0)} + ${money(deduction, 2)}) = ${money(after, 2)}`,
        `Tax saved = ${money(extra, 2)} × ${r}% = ${money(saved, 2)}`,
      ],
      note: 'General information, not tax advice. The 30% of AGI limit, appraisal rules and special cases (such as a charity that improves the vehicle) are not modelled. Check IRS Publication 526 or ask a tax professional.',
    };
  },
  content: {
    formula: [
      'Deduction = min(fair market value, sale price) if the charity sells it, or fair market value if it keeps and uses it',
      'Extra over standard = max(standard, other + deduction) − max(standard, other)',
      'Tax saved = extra over standard × marginal rate',
    ],
    body: [
      'Donating a car to a qualified charity can lower your tax bill, but only if you itemize and only by the amount your total deductions rise above the standard deduction. For many people that makes the benefit smaller than the headline value of the car.',
      'Example: you donate a car worth $6,000 that the charity sells for $4,200. Your deduction is $4,200. With $14,000 of other itemized deductions and a $16,100 standard deduction, itemizing now gives $18,200, which is $2,100 more than the standard deduction. At 24% that saves about $504.',
      'If the charity keeps and uses the vehicle instead, you can generally deduct the full $6,000. Your deductions become $20,000, which is $3,900 over the standard deduction, and the tax saved is $936.',
      'Everything runs in your browser and nothing is saved. The standard deduction is a placeholder you can edit, so check irs.gov for the current figure.',
    ],
    sections: [
      {
        heading: 'Paperwork to expect',
        paragraphs: [
          'For a claim over $500, the charity should send you Form 1098-C (or an equivalent written acknowledgement) and you attach Form 8283 to your return. Over $5,000 you may also need a qualified appraisal. These rules and the 30% of adjusted gross income limit for gifts to public charities are not modelled here, so check IRS Publication 526 and Publication 4303, or ask a tax professional. This is not tax advice.',
        ],
      },
    ],
    faq: [
      { q: 'How much can I deduct for donating a car?', a: 'It depends on what the charity does. If it sells the car, you generally deduct the sale price, up to fair market value. In the default example that is $4,200.00. If it keeps and uses the car, you can generally deduct fair market value, $6,000.00 in the example.' },
      { q: 'How much tax does that save?', a: 'Only the part that lifts your total above the standard deduction counts. In the default example the extra is $2,100.00, so at 24% you save $504.00. If the charity keeps the car, the extra is $3,900.00 and you save $936.00.' },
      { q: 'What if I take the standard deduction?', a: 'Then the donation saves nothing. With only $5,000 of other itemized deductions, adding $4,200 gives $9,200, still under the $16,100 standard deduction, so the extra is $0.00 and the tax saved is $0.00.' },
      { q: 'What forms do I need?', a: 'For a claim over $500 you need Form 1098-C or a written acknowledgement from the charity, plus Form 8283. Over $5,000 you may need an appraisal. Check the IRS publications linked below.' },
      { q: 'Does this include the 30% of AGI limit?', a: 'No. Deductions for gifts to public charities are limited as a share of adjusted gross income, and that is not modelled. See IRS Publication 526.' },
    ],
    sources: [
      { label: 'IRS Publication 526: Charitable Contributions', url: 'https://www.irs.gov/publications/p526' },
      { label: 'IRS Publication 4303: A Donor\'s Guide to Vehicle Donations', url: 'https://www.irs.gov/publications/p4303' },
      { label: 'IRS: Instructions for Form 1098-C', url: 'https://www.irs.gov/instructions/i1098c' },
    ],
  },
  related: ['standard-vs-itemized', 'charitable-giving-tax-value', 'donate-stock-vs-cash'],
  examples: [
    // sells: deduction min(6000,4200)=4200; after = max(16100, 18200)=18200; before = max(16100,14000)=16100; extra 2100; saved 0.24*2100 = 504
    { values: { fmv: 6000, sale: 4200, use: 'sells', rate: 24, other: 14000, std: 16100 }, expect: { deduction: 4200, extra: 2100, saved: 504 }, tolerance: 1e-6 },
    // keeps: deduction 6000; after = 20000; extra 3900; saved 936
    { values: { fmv: 6000, sale: 4200, use: 'keeps', rate: 24, other: 14000, std: 16100 }, expect: { deduction: 6000, extra: 3900, saved: 936 }, tolerance: 1e-6 },
    // other 5000: after = max(16100, 9200) = 16100; before 16100; extra 0
    { values: { fmv: 6000, sale: 4200, use: 'sells', rate: 24, other: 5000, std: 16100 }, expect: { deduction: 4200, extra: 0, saved: 0 }, tolerance: 1e-6 },
    // other 20000: after 24200, before 20000; extra 4200; saved 1008
    { values: { fmv: 6000, sale: 4200, use: 'sells', rate: 24, other: 20000, std: 16100 }, expect: { deduction: 4200, extra: 4200, saved: 1008 }, tolerance: 1e-6 },
  ],
});
