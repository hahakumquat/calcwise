import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, FILING_STATUS_OPTIONS, STANDARD_DEDUCTION, asStatus, federalIncomeTax, money } from '../../lib/helpers/finance';

/** Net self-employment earnings at or above this amount require a return (IRS Pub. 501). */
const SE_FILING_MIN = 400;

export default defineCalculator({
  slug: 'do-i-need-to-file-taxes',
  title: 'Do I Need to File Taxes? Calculator',
  metaDescription: 'Check whether your income is high enough that you must file a federal tax return, or whether filing would still get your withheld tax back as a refund.',
  updated: '2026-12-12',
  category: 'finance',
  description: 'Compare your gross income with the filing threshold for your status and see whether you must file or should file to get money back.',
  keywords: ['do i need to file taxes', 'do i have to file a tax return', 'tax filing requirement', 'filing threshold calculator', 'should i file taxes if i made little'],
  popular: false,
  inputs: [
    { id: 'status', label: 'Filing status', type: 'select', default: 'single', options: FILING_STATUS_OPTIONS.filter((o) => o.value !== 'mfs'), info: 'Married filing separately is left out: its gross-income test is far lower and has special rules, so use the IRS tool for it.' },
    { id: 'dependent', label: 'Can someone else claim you as a dependent?', type: 'select', default: 'no', segmented: true, options: [{ value: 'no', label: 'No' }, { value: 'yes', label: 'Yes' }], info: 'Dependents have different limits based on earned and unearned income. This page does not model them.' },
    { id: 'gross', label: 'Gross income for the year', type: 'number', prefix: '$', default: 12000, min: 0, step: 500, help: 'Wages, interest, unemployment, taxable side income, including net self-employment earnings.', info: 'All income that is not tax-exempt. See IRS Publication 501 for what counts.' },
    { id: 'se', label: 'Net self-employment earnings', type: 'number', prefix: '$', default: 0, min: 0, step: 100, info: 'Profit from a side gig or business after expenses. $400 or more means you must file, even with low income.' },
    { id: 'extra', label: 'Extra standard deduction (age 65+ or blind)', type: 'number', prefix: '$', default: 0, min: 0, step: 100, info: 'Check the IRS amount for your status and year, then enter it here. Leave 0 if it does not apply.' },
    { id: 'withheld', label: 'Federal income tax withheld', type: 'number', prefix: '$', default: 900, min: 0, step: 100, info: 'Box 2 of your W-2 forms plus any other federal tax withheld or paid in.' },
    { id: 'credits', label: 'Refundable credits you expect', type: 'number', prefix: '$', default: 0, min: 0, step: 100, info: 'Credits paid out even if you owe no tax. Check the IRS figure for your year.' },
  ],
  outputs: [
    { id: 'verdict', label: 'Do you need to file?', format: 'text', primary: true, info: 'Must file, not required but worth filing for a refund, or not required.' },
    { id: 'threshold', label: 'Filing threshold', format: 'currency', precision: 2, info: 'Standard deduction for your status plus any extra deduction. Gross income at or above it means you must file.' },
    { id: 'over', label: 'Gross income minus threshold', format: 'currency', precision: 2, info: 'Negative means you are under the threshold.' },
    { id: 'tax', label: 'Income tax estimate', format: 'currency', precision: 2, info: 'Federal income tax on income above the standard deduction. Self-employment tax is not included.' },
    { id: 'refund', label: 'Refund (negative = owed)', format: 'currency', precision: 2, info: 'Withholding plus refundable credits minus the income tax estimate.' },
    { id: 'rule', label: 'Rule that applies', format: 'text', info: 'Which test decided the result.' },
  ],
  compute: (v) => {
    const gross = num(v.gross);
    const se = num(v.se);
    const extra = num(v.extra);
    const withheld = num(v.withheld);
    const credits = num(v.credits);
    if (gross === null || se === null || extra === null || withheld === null || credits === null) return { verdict: null };
    if (gross < 0 || se < 0 || extra < 0 || withheld < 0 || credits < 0) return { verdict: null, error: 'Amounts cannot be negative.' };
    const status = asStatus(v.status) === 'mfs' ? 'single' : asStatus(v.status);

    if (v.dependent === 'yes') {
      return {
        verdict: 'Different rules apply',
        rule: 'Dependent filers have their own limits',
        tone: 'warn',
        badge: 'Dependent rules',
        note: 'If someone can claim you as a dependent, your filing limit depends on your earned and unearned income, which this page does not model. Use the IRS "Do I need to file a tax return?" tool. Not tax advice.',
      };
    }

    const std = STANDARD_DEDUCTION[status];
    const threshold = std + extra;
    const mustByIncome = gross >= threshold;
    const mustBySE = se >= SE_FILING_MIN;
    const taxable = Math.max(0, gross - std - extra);
    const tax = federalIncomeTax(taxable, status).tax;
    const refund = withheld + credits - tax;
    const must = mustByIncome || mustBySE;

    let verdict: string;
    let tone: 'good' | 'ok' | 'warn';
    if (must) {
      verdict = 'You must file';
      tone = 'warn';
    } else if (refund > 0) {
      verdict = `Not required, but file to get ${money(refund)} back`;
      tone = 'good';
    } else {
      verdict = 'You do not have to file';
      tone = 'ok';
    }
    const rule = mustByIncome
      ? `Gross income is at least the ${money(threshold, 0)} threshold`
      : mustBySE
        ? `Net self-employment earnings are ${money(SE_FILING_MIN, 0)} or more`
        : 'Under the income threshold and under the self-employment minimum';

    return {
      verdict,
      threshold,
      over: gross - threshold,
      tax,
      refund,
      rule,
      tone,
      badge: must ? 'Filing required' : refund > 0 ? 'File for a refund' : 'Not required',
      chart: {
        type: 'bar' as const,
        title: 'Gross income vs filing threshold',
        categories: ['Your gross income', 'Filing threshold'],
        series: [{ name: 'Amount', values: [gross, threshold] }],
        format: CURRENCY,
        highlight: 0,
      },
      steps: [
        `Threshold = standard deduction ${money(std, 0)} + extra ${money(extra, 0)} = ${money(threshold, 0)}`,
        `Gross income ${money(gross, 0)} is ${mustByIncome ? 'at least' : 'below'} the threshold`,
        `Net self-employment ${money(se, 0)} is ${mustBySE ? `${money(SE_FILING_MIN, 0)} or more` : `under ${money(SE_FILING_MIN, 0)}`}`,
        `Taxable income = max(0, ${money(gross, 0)} − ${money(threshold, 0)}) = ${money(taxable, 0)}, income tax ${money(tax)}`,
        `Refund = ${money(withheld, 0)} withheld + ${money(credits, 0)} credits − ${money(tax)} tax = ${money(refund)}`,
      ],
      note: `${mustBySE && !mustByIncome ? 'Self-employment tax is extra and not included here. ' : ''}Estimate for the 2026 tax year using the standard deduction only, not tax advice. Check IRS Publication 501 for your case.`,
    };
  },
  content: {
    formula: [
      'Filing threshold = standard deduction for your status + extra deduction',
      'You must file if gross income ≥ threshold, or net self-employment earnings ≥ $400',
      'Income tax = bracket tax on max(0, gross − threshold)',
      'Refund = withholding + refundable credits − income tax',
    ],
    body: [
      'You generally have to file a federal return when your gross income reaches the standard deduction for your filing status. Below it you may not be required to file, but you still need to file to get back any tax that was withheld. This calculator checks both: whether you must file, and what filing would return to you.',
      'Example: a single filer with $12,000 of gross income is under the $16,100 threshold, owes no tax, and has $900 withheld. Filing is not required, but it is the only way to get the $900 back. At $20,000 the same person must file, taxable income is $3,900, tax is $390, and a $1,800 withholding gives a $1,410 refund.',
      'Net self-employment earnings of $400 or more trigger filing even when total income is low. Self-employment tax is not modelled, so your real bill can be higher. Married filing separately and dependents follow different rules. This is general information, not tax advice.',
    ],
    sections: [
      {
        heading: 'What this leaves out',
        paragraphs: [
          'Only the standard deduction is used, with no itemizing, other credits, other taxes, state returns or special cases such as certain advance payments. Brackets and the standard deduction come from the 2026 tax year tables. Check the IRS figure for your year before relying on the result.',
        ],
      },
    ],
    faq: [
      { q: 'What does gross income include?', a: 'All income that is not tax-exempt: wages, interest, unemployment, taxable side income and net self-employment earnings. IRS Publication 501 has the full list. This calculator compares that total with a single-filer threshold of $16,100, or $32,200 for a couple filing jointly.' },
      { q: 'Why file if I do not have to?', a: 'Withheld tax and refundable credits only come back if you file. For example, a single filer with $12,000 of income and $900 withheld owes $0.00 in tax, so filing returns the full $900.' },
      { q: 'What if I can be claimed as a dependent?', a: 'Different limits apply, based on your earned and unearned income. This page does not model them, so it shows no numbers. Use the IRS filing tool instead.' },
      { q: 'Do I need to file for a side gig?', a: 'Yes if your net self-employment earnings are $400 or more, even when your total income is under the threshold. A single filer with $3,000 of side income must file, and the income tax here is $0.00, but self-employment tax is extra.' },
      { q: 'Is there a deadline to claim a refund?', a: 'Generally you have three years from the original due date to file and claim a refund. Check the IRS rules for your year, because the exact cut-off date matters.' },
    ],
    sources: [
      { label: 'IRS Publication 501, Dependents, Standard Deduction, and Filing Information', url: 'https://www.irs.gov/publications/p501' },
      { label: 'IRS: Do I need to file a tax return?', url: 'https://www.irs.gov/filing/do-i-need-to-file-a-tax-return' },
      { label: 'IRS Rev. Proc. 2025-32 (2026 inflation adjustments)', url: 'https://www.irs.gov/irb/2025-45_IRB' },
    ],
  },
  related: ['tax-refund-estimator', 'standard-vs-itemized', 'self-employment-tax', 'tax-deadline-countdown'],
  examples: [
    // single std 16,100; 12,000 < 16,100 so not required; taxable 0; tax 0; refund 900
    { values: { status: 'single', dependent: 'no', gross: 12000, se: 0, extra: 0, withheld: 900, credits: 0 }, expect: { threshold: 16100, over: -4100, tax: 0, refund: 900, verdict: 'Not required, but file to get $900.00 back' }, tolerance: 1e-6 },
    // 20,000 >= 16,100 so required; taxable 3,900; tax 10% x 3,900 = 390; refund 1,800 - 390 = 1,410
    { values: { status: 'single', dependent: 'no', gross: 20000, se: 0, extra: 0, withheld: 1800, credits: 0 }, expect: { threshold: 16100, tax: 390, refund: 1410, verdict: 'You must file' }, tolerance: 1e-6 },
    // gross 3,000 under threshold, but net SE 3,000 >= 400 so must file; tax 0
    { values: { status: 'single', dependent: 'no', gross: 3000, se: 3000, extra: 0, withheld: 0, credits: 0 }, expect: { tax: 0, refund: 0, verdict: 'You must file' }, tolerance: 1e-6 },
    // mfj std 32,200; 30,000 < 32,200; tax 0; refund 0
    { values: { status: 'mfj', dependent: 'no', gross: 30000, se: 0, extra: 0, withheld: 0, credits: 0 }, expect: { threshold: 32200, tax: 0, refund: 0, verdict: 'You do not have to file' }, tolerance: 1e-6 },
    // gross exactly 16,100: at least the threshold so must file; tax 0
    { values: { status: 'single', dependent: 'no', gross: 16100, se: 0, extra: 0, withheld: 0, credits: 0 }, expect: { threshold: 16100, over: 0, tax: 0, verdict: 'You must file' }, tolerance: 1e-6 },
  ],
});
