import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money, pct } from '../../lib/helpers/finance';

const SE_FACTOR = 0.9235;
const SE_RATE = 0.153;

export default defineCalculator({
  slug: 'payment-app-1099k-check',
  title: 'Payment App 1099-K Check',
  category: 'finance',
  description: 'Check whether Venmo, PayPal or Cash App may send you a 1099-K, then estimate the tax on only the business part of what you received.',
  keywords: ['will i get a 1099-k', 'do i have to report venmo income', '1099-k threshold 20000', '1099-k 200 transactions', 'paypal 1099-k calculator', 'cash app taxes'],
  updated: '2026-12-12',
  inputs: [
    { id: 'gross', label: 'Gross payments received', type: 'number', prefix: '$', default: 24000, min: 0, step: 500, info: 'Everything paid to you through the app for goods and services in the year, before fees.' },
    { id: 'transactions', label: 'Number of transactions', type: 'number', default: 260, min: 0, step: 1, info: 'How many payments you received through the app in the year.' },
    { id: 'personal', label: 'Personal reimbursements and gifts', type: 'number', prefix: '$', default: 9000, min: 0, step: 500, info: 'Money in that was not business income, such as splitting dinner or paying you back. It is not taxable income.' },
    { id: 'fee', label: 'Fee on business part', type: 'number', suffix: '%', default: 3, min: 0, max: 100, step: 0.1, info: 'The processing fee the app charges on business payments. Check your app.' },
    { id: 'thresholdDollars', label: 'Reporting threshold, dollars', type: 'number', prefix: '$', default: 20000, min: 0, step: 100, info: 'Editable. After the 2025 law change the federal 1099-K threshold is believed to be more than $20,000. Confirm the current figure with the IRS.' },
    { id: 'thresholdCount', label: 'Reporting threshold, transactions', type: 'number', default: 200, min: 0, step: 1, info: 'Editable. The federal rule is believed to also require more than 200 transactions. Some states use lower limits.' },
    { id: 'rate', label: 'Income tax rate', type: 'number', suffix: '%', default: 22, min: 0, max: 60, step: 0.5, info: 'Your estimated marginal federal income tax rate.' },
  ],
  outputs: [
    { id: 'total', label: 'Estimated tax on business income', format: 'currency', primary: true, info: 'Income tax plus self-employment tax on the net business income. An estimate, not tax advice.' },
    { id: 'form', label: 'Form 1099-K likely?', format: 'text', info: 'Yes only when gross payments exceed the dollar threshold AND transactions exceed the count threshold.' },
    { id: 'business', label: 'Business income', format: 'currency', info: 'Gross payments minus personal reimbursements and gifts.' },
    { id: 'fees', label: 'Fees', format: 'currency', info: 'Business income times the fee rate.' },
    { id: 'net', label: 'Net business income', format: 'currency', info: 'Business income minus fees. This is the taxable amount in this estimate.' },
    { id: 'se', label: 'Self-employment tax', format: 'currency', info: 'Net × 0.9235 × 15.3%. Flat estimate that ignores the Social Security wage base cap.' },
    { id: 'incomeTax', label: 'Income tax', format: 'currency', info: 'Net business income × your income tax rate.' },
    { id: 'share', label: 'Share of net lost to tax', format: 'percent', precision: 1, info: 'Total estimated tax divided by net business income.' },
  ],
  compute: (v) => {
    const gross = num(v.gross), n = num(v.transactions), personal = num(v.personal), fee = num(v.fee);
    const td = num(v.thresholdDollars), tc = num(v.thresholdCount), rate = num(v.rate);
    if (gross === null || n === null || personal === null || fee === null || td === null || tc === null || rate === null) return { total: null };
    if (gross < 0 || n < 0 || personal < 0 || fee < 0 || fee > 100 || td < 0 || tc < 0 || rate < 0) return { total: null };
    if (personal > gross) return { total: null, error: 'Personal reimbursements and gifts cannot be more than gross payments.' };
    const likely = gross > td && n > tc;
    const business = gross - personal;
    const fees = business * (fee / 100);
    const net = business - fees;
    const se = net * SE_FACTOR * SE_RATE;
    const incomeTax = net * (rate / 100);
    const total = se + incomeTax;
    const share = net > 0 ? total / net : 0;
    return {
      total, form: likely ? 'Yes, likely' : 'No, below threshold', business, fees, net, se, incomeTax, share,
      tone: likely ? 'warn' : 'ok',
      badge: likely ? 'Expect a 1099-K' : 'No 1099-K expected',
      note: 'A 1099-K is a report of payments, not a bill. Only business income is taxable, and income is taxable even without the form. Estimates only, not tax advice.',
      chart: {
        type: 'donut',
        title: 'Where the business income goes',
        slices: [
          { label: 'Fees', value: +fees.toFixed(2) },
          { label: 'Self-employment tax', value: +se.toFixed(2) },
          { label: 'Income tax', value: +incomeTax.toFixed(2) },
          { label: 'Left over', value: +Math.max(0, net - total).toFixed(2) },
        ],
        format: { format: 'currency' },
      },
      steps: [
        `Form likely: ${money(gross, 0)} > ${money(td, 0)} and ${n} > ${tc} transactions is ${likely ? 'true' : 'false'}`,
        `Business income = ${money(gross)} − ${money(personal)} = ${money(business)}`,
        `Fees = ${money(business)} × ${fee}% = ${money(fees)}; net = ${money(net)}`,
        `Self-employment tax = ${money(net)} × 0.9235 × 15.3% = ${money(se)}`,
        `Income tax = ${money(net)} × ${rate}% = ${money(incomeTax)}; total = ${money(total)} (${pct(share, 1)} of net)`,
      ],
    };
  },
  content: {
    formula: [
      'Form likely = gross payments > dollar threshold AND transactions > count threshold',
      'Business income = gross payments − personal reimbursements and gifts',
      'Net = business income × (1 − fee rate)',
      'Self-employment tax = net × 0.9235 × 0.153',
      'Total tax = net × income tax rate + self-employment tax',
    ],
    body: [
      'Payment apps such as Venmo, PayPal and Cash App report payments for goods and services to the IRS on Form 1099-K. After the 2025 law change the federal threshold is believed to be more than $20,000 in payments and more than 200 transactions. Both tests must be met. Both thresholds are editable here because states can differ and rules can change, so confirm the current figures with the IRS.',
      'Reporting is not the same as owing. A 1099-K shows gross payments, which can include money that is not income, like friends paying you back. Only business income is taxable, and it is taxable whether or not you receive the form. If you receive no form, you still report your income.',
      'Example: $24,000 received across 260 transactions is above both thresholds, so a form is likely. If $9,000 was personal, business income is $15,000. A 3% fee is $450, leaving $14,550. Self-employment tax is $2,055.85 and income tax at 22% is $3,201.00, a total of $5,256.85 or 36.1% of net.',
      'These are estimates, not tax advice. The self-employment figure is flat and ignores the Social Security wage base and deductions. See a tax professional for your situation.',
    ],
    faq: [
      { q: 'Will I get a 1099-K for $24,000 and 260 transactions?', a: 'Likely yes with the default thresholds of $20,000 and 200 transactions, because $24,000 is above $20,000 and 260 is above 200.' },
      { q: 'Do both tests have to be met?', a: 'Yes. In this calculator the form is likely only if gross payments exceed the dollar threshold and the transaction count exceeds the count threshold.' },
      { q: 'If I get a 1099-K, do I owe tax on all of it?', a: 'No. Only business income is taxable. With $9,000 of the $24,000 being personal reimbursements, business income is $15,000.' },
      { q: 'How much tax is estimated on the defaults?', a: 'Net income is $14,550 after a $450 fee. Self-employment tax is $2,055.85, income tax at 22% is $3,201.00, and the total is $5,256.85, about 36.1% of net.' },
      { q: 'What if I get no 1099-K?', a: 'Income is still taxable and should be reported. The form is only a report of payments.' },
    ],
    sources: [
      { label: 'IRS, Understanding your Form 1099-K (check irs.gov for the current threshold)', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/understanding-your-form-1099-k' },
    ],
  },
  related: ['self-employment-tax', 'estimated-tax-safe-harbor', 'side-hustle-goal', 'income-tax'],
  examples: [
    // business 15000; fees 450; net 14550; SE 14550*.9235*.153=2055.8495; IT 3201; total 5256.8495; share .3612955
    { values: { gross: 24000, transactions: 260, personal: 9000, fee: 3, thresholdDollars: 20000, thresholdCount: 200, rate: 22 }, expect: { business: 15000, fees: 450, net: 14550, se: 2055.8495, incomeTax: 3201, total: 5256.8495, share: 0.3612955 }, tolerance: 1e-4 },
    // 18000 no personal, no fee: SE 18000*.9235*.153=2543.319; IT 12% = 2160; total 4703.319
    { values: { gross: 18000, transactions: 300, personal: 0, fee: 0, thresholdDollars: 20000, thresholdCount: 200, rate: 12 }, expect: { business: 18000, net: 18000, se: 2543.319, incomeTax: 2160, total: 4703.319 }, tolerance: 1e-4 },
  ],
});
