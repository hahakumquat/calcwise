import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'irs-late-filing-penalty',
  title: 'IRS Late Filing Penalty Calculator',
  category: 'finance',
  description: 'Estimate the IRS failure-to-file and failure-to-pay penalties on unpaid tax from the amount owed and how many months late you file. Interest is extra.',
  keywords: ['irs late filing penalty calculator', 'failure to file penalty', 'failure to pay penalty calculator', 'irs penalty for filing late', 'late tax return penalty'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'tax', label: 'Tax still owed at the deadline', type: 'number', prefix: '$', default: 4000, min: 0, step: 100, info: 'The tax due on the return that you had not paid by the deadline. A refund means no penalty.' },
    { id: 'months', label: 'Months late (part of a month counts as a full month)', type: 'number', default: 3, min: 0, max: 600, step: 1, info: 'How long after the deadline you file and pay. The IRS counts each month or part of a month.' },
    { id: 'minimum', label: 'Minimum penalty if over 60 days late', type: 'number', prefix: '$', default: 0, min: 0, step: 5, info: 'The IRS sets a minimum failure-to-file amount for returns more than 60 days late. Enter the current figure from irs.gov, or leave 0 to switch it off.' },
  ],
  outputs: [
    { id: 'total', label: 'Total penalties', format: 'currency', precision: 2, primary: true, info: 'Failure-to-file plus failure-to-pay, before interest.' },
    { id: 'file', label: 'Failure-to-file penalty', format: 'currency', precision: 2, info: '4.5% of the unpaid tax per month, up to 5 months (or the minimum, if higher).' },
    { id: 'pay', label: 'Failure-to-pay penalty', format: 'currency', precision: 2, info: '0.5% of the unpaid tax per month, up to 50 months.' },
    { id: 'share', label: 'Share of the tax owed', format: 'percent', precision: 1, info: 'Total penalties divided by the tax owed.' },
  ],
  compute: (v) => {
    const tax = num(v.tax);
    const monthsIn = num(v.months);
    const minimum = num(v.minimum);
    if (tax === null || monthsIn === null || minimum === null) return { total: null };
    if (tax < 0 || monthsIn < 0 || minimum < 0) return { total: null };
    const months = Math.ceil(+monthsIn.toFixed(9));
    const fileMonths = Math.min(months, 5);
    const payMonths = Math.min(months, 50);
    let file = tax * 0.045 * fileMonths;
    const pay = tax * 0.005 * payMonths;
    const minApplies = months > 2 && minimum > 0;
    const floor = minApplies ? Math.min(minimum, tax) : 0;
    if (floor > file) file = floor;
    const total = file + pay;
    const share = tax > 0 ? total / tax : 0;
    return {
      total,
      file,
      pay,
      share: share * 100,
      tone: months === 0 ? 'good' : share <= 0.1 ? 'ok' : 'warn',
      badge: months === 0 ? 'On time, no penalty' : `${fmt(share * 100, 1)}% of the tax owed`,
      note: `Filing and paying ${months} ${months === 1 ? 'month' : 'months'} late on ${money(tax)} of tax costs about ${money(total)} in penalties: ${money(file)} for filing late and ${money(pay)} for paying late. Interest is charged on top. It is an estimate, not tax advice.`,
      chart: {
        type: 'bar' as const,
        title: 'Penalties on the tax owed',
        categories: ['Failure to file', 'Failure to pay'],
        series: [{ name: 'Penalty', values: [+file.toFixed(2), +pay.toFixed(2)] }],
        format: { format: 'currency' as const },
        highlight: 0,
      },
      steps: [
        `Months late = ${months} (part of a month counts as a full month)`,
        `Failure to file = 4.5% × ${fileMonths} × ${money(tax)} = ${money(tax * 0.045 * fileMonths)}${floor > tax * 0.045 * fileMonths ? `, raised to the ${money(floor)} minimum` : ''}`,
        `Failure to pay = 0.5% × ${payMonths} × ${money(tax)} = ${money(pay)}`,
        `Total = ${money(file)} + ${money(pay)} = ${money(total)}`,
      ],
    };
  },
  content: {
    formula: [
      'Failure to file = 4.5% × unpaid tax × months late (up to 5 months)',
      'Failure to pay = 0.5% × unpaid tax × months late (up to 50 months)',
      'Over 60 days late: failure to file is at least the lesser of the IRS minimum and the tax owed',
      'Total penalties = failure to file + failure to pay (interest is extra)',
    ],
    body: [
      'Miss the tax deadline and the IRS can charge two penalties. Failure to file is 5% of the unpaid tax for each month or part of a month the return is late. Failure to pay is 0.5% a month. When both apply, the filing penalty drops to 4.5%, so the two together are 5% a month, capped at 25% over 5 months. The payment penalty keeps running after that, up to 50 months.',
      'Example: $4,000 of tax filed and paid 3 months late. Failure to file is 4.5% × 3 × $4,000 = $540. Failure to pay is 0.5% × 3 × $4,000 = $60. Total penalties are $600, or 15% of the tax. At 7 months the filing penalty stops at 5 months ($900) and the payment penalty is $140, for $1,040.',
      'Interest is separate, set quarterly by the IRS, and grows on the tax and the penalties until you pay. Filing on time, even if you cannot pay in full, avoids the larger penalty. This is arithmetic, not tax advice. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much is the IRS late filing penalty?', a: 'On $4,000 of unpaid tax, 3 months late comes to $540 for failure to file plus $60 for failure to pay, $600 in total.' },
      { q: 'Does this include interest?', a: 'No. Interest accrues on top at a rate the IRS resets every quarter. See irs.gov for the current rate.' },
      { q: 'What if I am owed a refund?', a: 'Penalties are a percentage of tax owed, so a refund generally means no penalty for filing late.' },
      { q: 'Does an extension to file also extend the time to pay?', a: 'No. An extension gives more time to file, not to pay. Tax unpaid by the original deadline can still draw the failure-to-pay penalty and interest.' },
      { q: 'Can the penalties be removed?', a: 'Sometimes. The IRS offers first-time penalty abatement and relief for reasonable cause. Ask the IRS or a tax professional.' },
    ],
    sources: [
      { label: 'IRS: Failure to file penalty', url: 'https://www.irs.gov/payments/failure-to-file-penalty' },
      { label: 'IRS: Failure to pay penalty', url: 'https://www.irs.gov/payments/failure-to-pay-penalty' },
    ],
  },
  related: ['tax-deadline-countdown', 'tax-payment-plan-cost', 'estimated-tax-safe-harbor'],
  examples: [
    // file 0.045*3*4000 = 540; pay 0.005*3*4000 = 60; total 600; 15%
    { values: { tax: 4000, months: 3, minimum: 0 }, expect: { total: 600, file: 540, pay: 60, share: 15 }, tolerance: 0.001 },
    // 7 months: file capped at 5 months = 900; pay 0.005*7*4000 = 140; total 1040; 26%
    { values: { tax: 4000, months: 7, minimum: 0 }, expect: { total: 1040, file: 900, pay: 140, share: 26 }, tolerance: 0.001 },
    // 3 months on 500: file 67.5 raised to min(450,500)=450; pay 7.5; total 457.5; 91.5%
    { values: { tax: 500, months: 3, minimum: 450 }, expect: { total: 457.5, file: 450, pay: 7.5, share: 91.5 }, tolerance: 0.001 },
  ],
});
