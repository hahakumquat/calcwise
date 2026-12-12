import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, FILING_STATUS_OPTIONS, STANDARD_DEDUCTION, asStatus, federalIncomeTax, money, pct } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'inherited-ira-10-year',
  title: 'Inherited IRA 10-Year Withdrawal Plan',
  category: 'finance',
  description: 'Compare emptying an inherited IRA at the end of the 10-year window with even yearly withdrawals, and see the federal income tax each plan costs.',
  keywords: ['inherited ira 10 year rule calculator', 'inherited ira withdrawal plan', 'beneficiary ira tax', 'inherited ira lump sum vs spread', '10-year rule inherited ira', 'inherited traditional ira tax'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'balance', label: 'Inherited traditional IRA balance', type: 'number', prefix: '$', default: 400000, min: 0, step: 5000, info: 'The balance today.' },
    { id: 'years', label: 'Years left in the 10-year window', type: 'number', suffix: 'years', default: 10, min: 1, max: 10, step: 1, info: 'Most non-spouse beneficiaries must empty the account by the end of the 10th year after the owner’s death.' },
    { id: 'ret', label: 'Assumed return per year', type: 'number', suffix: '%', default: 5, min: -50, max: 50, step: 0.5, info: 'An assumption, not a forecast.' },
    { id: 'other', label: 'Your other taxable income per year, before the standard deduction', type: 'number', prefix: '$', default: 90000, min: 0, step: 1000, info: 'Wages and other income, held constant.' },
    { id: 'status', label: 'Filing status', type: 'select', default: 'single', options: FILING_STATUS_OPTIONS, info: 'Sets the brackets and the standard deduction (tax year 2026 figures).' },
  ],
  outputs: [
    { id: 'saved', label: 'Tax saved by spreading withdrawals', format: 'currency', precision: 2, primary: true, info: 'Tax on the end-of-window lump sum minus the total tax on even yearly withdrawals.' },
    { id: 'payment', label: 'Even yearly withdrawal', format: 'currency', precision: 2, info: 'Level payment that empties the account at the assumed return, taken at the end of each year.' },
    { id: 'yearlyTax', label: 'Yearly tax on the even plan', format: 'currency', precision: 2, info: 'Extra federal income tax each year from the withdrawal.' },
    { id: 'spreadTax', label: 'Total tax on the even plan', format: 'currency', precision: 2, info: 'Yearly tax × years.' },
    { id: 'lumpTax', label: 'Tax if you take it all at the end', format: 'currency', precision: 2, info: 'Extra federal income tax in the final year.' },
    { id: 'lump', label: 'Balance at the end if untouched', format: 'currency', precision: 2, info: 'Balance grown at the assumed return.' },
    { id: 'brackets', label: 'Top bracket reached', format: 'text', info: 'Marginal rate in the last dollar of each plan.' },
  ],
  compute: (v) => {
    const bal = num(v.balance), n0 = num(v.years), ret = num(v.ret), other = num(v.other);
    if (bal === null || n0 === null || ret === null || other === null) return { saved: null };
    if (bal < 0 || other < 0) return { saved: null, error: 'Values cannot be negative.' };
    if (n0 < 1 || n0 > 10) return { saved: null, error: 'Years left must be between 1 and 10.' };
    if (bal === 0) return { saved: null, note: 'Enter a balance to plan withdrawals.' };
    const n = Math.round(n0);
    const status = asStatus(v.status);
    const std = STANDARD_DEDUCTION[status];
    const r = ret / 100;
    const lump = bal * (1 + r) ** n;
    const base = federalIncomeTax(other - std, status);
    const lumpT = federalIncomeTax(other + lump - std, status);
    const lumpTax = lumpT.tax - base.tax;
    const payment = r === 0 ? bal / n : (bal * r) / (1 - (1 + r) ** -n);
    const evenT = federalIncomeTax(other + payment - std, status);
    const yearlyTax = evenT.tax - base.tax;
    const spreadTax = yearlyTax * n;
    const saved = lumpTax - spreadTax;
    return {
      saved, payment, yearlyTax, spreadTax, lumpTax, lump,
      brackets: `Lump sum: ${pct(lumpT.marginal, 0)}. Even plan: ${pct(evenT.marginal, 0)}.`,
      tone: saved > 0 ? 'good' : 'ok',
      badge: saved > 0 ? `Spreading saves ${money(saved, 0)}` : 'No saving from spreading',
      note: 'Federal income tax only, with today’s brackets held constant, no state tax and no inflation. If the original owner had already started required distributions, yearly withdrawals are also required in years 1 to 9. A Roth inherited IRA has no income tax on qualified withdrawals. Spouses and some others have other options. Not tax advice.',
      chart: {
        type: 'bar' as const,
        title: 'Total federal tax on the IRA money',
        categories: ['All at the end', 'Even yearly'],
        series: [{ name: 'Tax', values: [lumpTax, spreadTax] }],
        format: CURRENCY,
        highlight: 1,
      },
      steps: [
        `Balance at the end = ${money(bal)} × (1 + ${ret}%)^${n} = ${money(lump)}`,
        `Tax without any IRA money = ${money(base.tax)} (income ${money(other)} − standard deduction ${money(std)})`,
        `Lump plan: tax on ${money(Math.max(0, other + lump - std))} − ${money(base.tax)} = ${money(lumpTax)}`,
        `Even withdrawal = ${money(payment)} a year; tax on ${money(Math.max(0, other + payment - std))} − ${money(base.tax)} = ${money(yearlyTax)} a year`,
        `Even plan total = ${money(yearlyTax)} × ${n} = ${money(spreadTax)}; saved = ${money(lumpTax)} − ${money(spreadTax)} = ${money(saved)}`,
      ],
    };
  },
  content: {
    formula: [
      'Lump sum = balance × (1 + return)^years',
      'Even withdrawal = balance × r ÷ (1 − (1 + r)^−years), taken at the end of each year (balance ÷ years if r = 0)',
      'Extra tax = tax on (other income + withdrawal − standard deduction) − tax on (other income − standard deduction)',
      'Tax saved = lump-sum tax − (yearly tax × years)',
    ],
    body: [
      'Most non-spouse beneficiaries must empty an inherited traditional IRA by the end of the 10th year after the owner’s death. Withdrawals are ordinary income, so one big withdrawal in the last year can push you into the top brackets, while even withdrawals keep each year in a lower one.',
      'Example: a $400,000 balance, 5% return, 10 years, $90,000 of other income, single. Left alone it grows to $651,557.85. Taking it all at the end adds $213,406.65 of tax. Even withdrawals of $51,801.83 a year add $11,796.44 of tax each year, $117,964.40 in all, so spreading saves $95,442.25.',
      'The even plan is a simple benchmark, not always the best one. Low-income years may call for larger withdrawals. Brackets and the standard deduction are tax year 2026 and held constant, and state tax is not included. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is the 10-year rule?', a: 'Most non-spouse beneficiaries must empty an inherited IRA by the end of the 10th year after the owner’s death. Check IRS Publication 590-B and the final regulations for exceptions and for the annual-withdrawal requirement.' },
      { q: 'Is even withdrawal always best?', a: 'Not always. Some years of low income may call for larger withdrawals. Try other numbers. Here it simply levels the taxable income across years.' },
      { q: 'Does it apply to a Roth IRA?', a: 'The 10-year deadline does. Withdrawals are generally tax-free if the account is old enough, so there is no income tax to spread.' },
      { q: 'Is this tax advice?', a: 'No. Rules differ by beneficiary type and by whether the owner had started required distributions. Ask a tax professional.' },
    ],
    sources: [
      { label: 'IRS Publication 590-B: Distributions from IRAs', url: 'https://www.irs.gov/publications/p590b' },
      { label: 'IRS: Retirement topics, beneficiary', url: 'https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-beneficiary' },
    ],
  },
  related: ['required-minimum-distribution', 'roth-conversion', 'bracket-headroom', 'inherited-stock-basis'],
  examples: [
    // lump 400000×1.05^10=651557.85; base tax on 73,900 = 10,970; lump tax 213,406.65; P=51,801.83; yearly 11,796.44; ×10=117,964.40; saved 95,442.25
    { values: { balance: 400000, years: 10, ret: 5, other: 90000, status: 'single' }, expect: { lump: 651557.8507109768, lumpTax: 213406.6547630614, payment: 51801.82998618264, yearlyTax: 11796.43919668383, spreadTax: 117964.3919668383, saved: 95442.2627962231 }, tolerance: 0.01 },
    { values: { balance: 250000, years: 10, ret: 5, other: 60000, status: 'single' }, expect: { lump: 407223.6566943605, lumpTax: 121642.52984302616, payment: 32376.14374136415, yearlyTax: 6472.751623100114, saved: 56915.013612025024 }, tolerance: 0.01 },
  ],
});
