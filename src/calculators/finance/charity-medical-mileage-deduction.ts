import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'charity-medical-mileage-deduction',
  title: 'Charity and Medical Mileage Deduction Calculator',
  category: 'finance',
  description: 'Turn miles driven for charity and medical care into an itemized deduction, including the 7.5% of income floor, and see what it saves in tax.',
  keywords: ['charity mileage deduction', 'medical mileage deduction', 'volunteer mileage 14 cents', 'medical miles tax deduction', 'itemized mileage calculator', 'mileage tax savings'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'charityMiles', label: 'Miles driven for charity', type: 'number', default: 400, min: 0, step: 10, optional: true, placeholder: '0', info: 'Miles driven in your own car while volunteering for a qualified charity. Commuting to a paid job does not count.' },
    { id: 'charityCents', label: 'Charity rate', type: 'number', suffix: 'cents / mile', default: 14, min: 0, max: 100, step: 0.5, info: 'The charity rate is set by law at 14 cents a mile.' },
    { id: 'medMiles', label: 'Miles driven for medical care', type: 'number', default: 600, min: 0, step: 10, optional: true, placeholder: '0', info: 'Trips to doctors, hospitals and pharmacies for care, for you, your spouse or a dependent.' },
    { id: 'medCents', label: 'Medical rate', type: 'number', suffix: 'cents / mile', default: 21, min: 0, max: 100, step: 0.5, info: 'The IRS sets the medical mileage rate each year. Check irs.gov for the year you are filing and update this.' },
    { id: 'otherMedical', label: 'Other medical expenses', type: 'number', prefix: '$', default: 6000, min: 0, step: 250, optional: true, placeholder: '0', info: 'Unreimbursed medical costs for the year apart from mileage: premiums you paid after tax, bills, prescriptions.' },
    { id: 'agi', label: 'Adjusted gross income', type: 'number', prefix: '$', default: 80000, min: 0, step: 1000, info: 'Medical costs are only deductible above 7.5% of this.' },
    { id: 'marginal', label: 'Federal marginal tax rate', type: 'number', suffix: '%', default: 22, min: 0, max: 50, step: 1, info: 'Used to turn the deduction into tax saved. This only applies if you itemize.' },
  ],
  outputs: [
    { id: 'taxValue', label: 'Estimated tax saved', format: 'currency', precision: 2, primary: true, info: 'Deductible mileage times your marginal rate, if you itemize.' },
    { id: 'deduction', label: 'Total mileage deduction', format: 'currency', precision: 2, info: 'Charity mileage plus the part of medical mileage that clears the income floor.' },
    { id: 'charityAmt', label: 'Charity mileage amount', format: 'currency', precision: 2, info: 'Charity miles times the charity rate.' },
    { id: 'medAmt', label: 'Medical mileage amount', format: 'currency', precision: 2, info: 'Medical miles times the medical rate, before the income floor.' },
    { id: 'medCounted', label: 'Medical mileage that counts', format: 'currency', precision: 2, info: 'The part of the medical mileage that falls above 7.5% of your AGI.' },
    { id: 'floor', label: 'Medical floor (7.5% of AGI)', format: 'currency', precision: 0, info: 'Medical costs only count once the total passes this amount.' },
  ],
  compute: (v) => {
    const agi = num(v.agi);
    const marginal = num(v.marginal);
    const charityCents = num(v.charityCents);
    const medCents = num(v.medCents);
    if (agi === null || marginal === null || charityCents === null || medCents === null) return { taxValue: null };
    const charityMiles = num(v.charityMiles) ?? 0;
    const medMiles = num(v.medMiles) ?? 0;
    const other = num(v.otherMedical) ?? 0;
    if ([agi, marginal, charityCents, medCents, charityMiles, medMiles, other].some((x) => x < 0)) return { taxValue: null };
    if (charityMiles + medMiles <= 0) return { taxValue: null };
    const charityAmt = (charityMiles * charityCents) / 100;
    const medAmt = (medMiles * medCents) / 100;
    const floor = agi * 0.075;
    const total = other + medAmt;
    const medCounted = Math.min(medAmt, Math.max(0, total - floor));
    const deduction = charityAmt + medCounted;
    const taxValue = (deduction * marginal) / 100;
    const tone = medAmt > 0 && medCounted === 0 ? ('warn' as const) : ('ok' as const);
    return {
      taxValue,
      deduction,
      charityAmt,
      medAmt,
      medCounted,
      floor,
      tone,
      badge: medAmt > 0 && medCounted < medAmt ? 'Medical miles held back by the 7.5% floor' : 'Itemized deduction',
      note: `Charity miles add ${money(charityAmt)}. Medical miles add ${money(medAmt)}, but only ${money(medCounted)} clears the ${money(floor, 0)} floor once your other medical costs are counted. Together that is a ${money(deduction)} deduction, worth about ${money(taxValue)} at ${fmt(marginal)}%, and only if you itemize instead of taking the standard deduction.`,
      chart: {
        type: 'bar' as const,
        title: 'Mileage amount versus what counts',
        format: { format: 'currency' as const },
        categories: ['Charity miles', 'Medical miles'],
        series: [
          { name: 'Mileage amount', values: [+charityAmt.toFixed(2), +medAmt.toFixed(2)] },
          { name: 'Counts toward deduction', values: [+charityAmt.toFixed(2), +medCounted.toFixed(2)] },
        ],
      },
      steps: [
        `Charity = ${fmt(charityMiles, 0)} miles × ${fmt(charityCents)} cents = ${money(charityAmt)}; medical = ${fmt(medMiles, 0)} miles × ${fmt(medCents)} cents = ${money(medAmt)}`,
        `Floor = ${money(agi, 0)} × 7.5% = ${money(floor)}; medical total = ${money(other)} + ${money(medAmt)} = ${money(total)}; counted = ${money(medCounted)}`,
        `Deduction = ${money(charityAmt)} + ${money(medCounted)} = ${money(deduction)}; tax saved = ${money(deduction)} × ${fmt(marginal)}% = ${money(taxValue)}`,
      ],
    };
  },
  content: {
    formula: [
      'Charity amount = charity miles × charity rate',
      'Medical amount = medical miles × medical rate',
      'Floor = AGI × 7.5%',
      'Medical counted = smaller of the medical amount and (other medical + medical amount - floor), not below zero',
      'Tax saved = (charity amount + medical counted) × marginal rate',
    ],
    body: [
      'Two kinds of driving can be deducted if you itemize. Miles in your own car for a qualified charity, such as delivering meals or driving to a volunteer shift, use a fixed rate of 14 cents a mile. Miles driven to get medical care use a rate the IRS sets each year, 21 cents a mile for 2025. Check the current figure for the year you file.',
      'Medical costs only help once the total is above 7.5% of your adjusted gross income, so mileage often adds nothing unless the rest of your medical bills are already near that line. Example: 400 charity miles are $56 and 600 medical miles are $126. With $6,000 of other medical costs and $80,000 of AGI, the floor is $6,000, so all $126 counts. The deduction is $182 and, at 22%, it saves $40.04.',
      'Keep a log of dates, places and miles, and add parking and tolls separately. This estimate assumes you itemize and ignores state rules. It is general information, not tax advice, and runs only in your browser.',
    ],
    faq: [
      { q: 'How much is the charity mileage deduction?', a: 'The rate is 14 cents a mile, set by law. In the example, 400 miles gives $56.' },
      { q: 'How much is the medical mileage rate?', a: 'The IRS sets it each year. The default here is 21 cents a mile (the 2025 rate). Change it to the rate for the year you file.' },
      { q: 'Why does my medical mileage count for nothing?', a: 'Medical costs are only deductible above 7.5% of AGI. If your total medical spending, mileage included, stays under that floor, none of it counts.' },
      { q: 'Do I need to itemize?', a: 'Yes. Both deductions are itemized deductions, so they only help if your itemized total is larger than the standard deduction. The tax saved shown here assumes you itemize.' },
      { q: 'Can I deduct commuting to a volunteer job?', a: 'Only miles driven for the charity itself count, such as a delivery route or a trip to a site. Ordinary commuting to a paid job never counts, and keep a mileage log to back it up.' },
    ],
    sources: [
      { label: 'IRS Topic No. 502, Medical and dental expenses', url: 'https://www.irs.gov/taxtopics/tc502' },
      { label: 'IRS Publication 526, Charitable Contributions', url: 'https://www.irs.gov/publications/p526' },
    ],
  },
  related: ['business-mileage-deduction', 'medical-expense-floor', 'standard-vs-itemized', 'charitable-giving-tax-value'],
  examples: [
    // charity 400*14/100 = 56; medical 600*21/100 = 126; floor 80000*0.075 = 6000; total 6126; counted min(126, 126) = 126; deduction 182; tax 182*0.22 = 40.04
    { values: { charityMiles: 400, charityCents: 14, medMiles: 600, medCents: 21, otherMedical: 6000, agi: 80000, marginal: 22 }, expect: { taxValue: 40.04, deduction: 182, charityAmt: 56, medAmt: 126, medCounted: 126, floor: 6000 } },
    // other medical 2000: total 2126 < floor 6000, so medical counts 0; deduction 56; tax 56*0.22 = 12.32
    { values: { charityMiles: 400, charityCents: 14, medMiles: 600, medCents: 21, otherMedical: 2000, agi: 80000, marginal: 22 }, expect: { taxValue: 12.32, deduction: 56, charityAmt: 56, medAmt: 126, medCounted: 0, floor: 6000 } },
    // partial: other 5950 + 126 = 6076; excess 76; deduction 56+76 = 132; tax 29.04
    { values: { charityMiles: 400, charityCents: 14, medMiles: 600, medCents: 21, otherMedical: 5950, agi: 80000, marginal: 22 }, expect: { taxValue: 29.04, deduction: 132, charityAmt: 56, medAmt: 126, medCounted: 76, floor: 6000 }, tolerance: 0.001 },
  ],
});
