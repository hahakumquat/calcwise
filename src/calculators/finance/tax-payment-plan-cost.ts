import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'tax-payment-plan-cost',
  title: 'IRS Payment Plan Cost Calculator',
  category: 'finance',
  description: 'Estimate the monthly payment and extra cost of paying a tax bill over time, from the balance, months, interest and penalty rates, and setup fee.',
  keywords: ['irs installment agreement calculator', 'irs payment plan calculator', 'irs payment plan interest', 'tax payment plan cost', 'how much interest on irs payment plan'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'balance', label: 'Tax balance', type: 'number', prefix: '$', default: 8000, min: 0, step: 100, info: 'The amount you owe the IRS and plan to pay over time.' },
    { id: 'months', label: 'Months to pay', type: 'number', default: 24, min: 1, max: 600, step: 1, info: 'Length of the payment plan in months.' },
    { id: 'interest', label: 'IRS interest rate', type: 'number', suffix: '% a year', default: 7, min: 0, max: 100, step: 0.25, info: 'Changes every quarter. Check the current rate on irs.gov before relying on the result.' },
    { id: 'penalty', label: 'Failure-to-pay penalty on a plan', type: 'number', suffix: '% a month', default: 0.25, min: 0, max: 5, step: 0.05, info: 'The monthly failure-to-pay rate while on a plan. Check irs.gov for the current rate.' },
    { id: 'fee', label: 'Setup fee', type: 'number', prefix: '$', default: 22, min: 0, step: 1, info: 'Plan setup fees vary by how you apply. Check irs.gov.' },
  ],
  outputs: [
    { id: 'payment', label: 'Monthly payment', format: 'currency', precision: 2, primary: true, info: 'Level monthly payment that clears the balance and the estimated charges.' },
    { id: 'total', label: 'Total paid', format: 'currency', precision: 2, info: 'Monthly payment × months, before the setup fee.' },
    { id: 'extra', label: 'Interest and penalty', format: 'currency', precision: 2, info: 'Total paid minus the original balance.' },
    { id: 'withFee', label: 'Extra cost with setup fee', format: 'currency', precision: 2, info: 'Interest and penalty plus the setup fee.' },
  ],
  compute: (v) => {
    const balance = num(v.balance);
    const months = num(v.months);
    const interest = num(v.interest);
    const penalty = num(v.penalty);
    const fee = num(v.fee);
    if (balance === null || months === null || interest === null || penalty === null || fee === null) return { payment: null };
    if (balance < 0 || months < 1 || interest < 0 || penalty < 0 || fee < 0) return { payment: null };
    const n = Math.round(months);
    const annual = interest + 12 * penalty;
    const r = annual / 100 / 12;
    const payment = r === 0 ? balance / n : (balance * r) / (1 - Math.pow(1 + r, -n));
    const total = payment * n;
    const extra = total - balance;
    const withFee = extra + fee;
    const share = balance > 0 ? extra / balance : 0;
    return {
      payment,
      total,
      extra,
      withFee,
      tone: share <= 0.05 ? 'good' : share <= 0.15 ? 'ok' : 'warn',
      badge: `${fmt(share * 100, 1)}% on top of the balance`,
      note: `Paying ${money(balance)} over ${n} months at an effective ${fmt(annual, 2)}% a year costs about ${money(payment)} a month and ${money(extra)} in interest and penalty (${money(withFee)} with the setup fee). The IRS compounds interest daily and sets its own rates, so treat this as an estimate. It is not tax advice.`,
      chart: {
        type: 'bar' as const,
        title: 'What you pay',
        categories: ['Balance', 'Interest and penalty', 'Setup fee'],
        series: [{ name: 'Amount', values: [+balance.toFixed(2), +extra.toFixed(2), +fee.toFixed(2)] }],
        format: { format: 'currency' as const },
        highlight: 1,
      },
      steps: [
        `Effective yearly rate = ${fmt(interest)}% + 12 × ${fmt(penalty)}% = ${fmt(annual)}%`,
        `Monthly rate r = ${fmt(annual)}% ÷ 12 = ${fmt(r * 100, 4)}%`,
        `Payment = ${money(balance)} × r ÷ (1 − (1 + r)^−${n}) = ${money(payment)}`,
        `Extra = ${money(payment)} × ${n} − ${money(balance)} = ${money(extra)}`,
      ],
    };
  },
  content: {
    formula: [
      'Effective yearly rate = IRS interest rate + 12 × monthly failure-to-pay rate',
      'Monthly rate r = effective yearly rate ÷ 12',
      'Payment = balance × r ÷ (1 − (1 + r)^−months); if r = 0, balance ÷ months',
      'Interest and penalty = payment × months − balance',
      'Extra cost with fee = interest and penalty + setup fee',
    ],
    body: [
      'If you cannot pay a tax bill in full, the IRS lets many people pay over time. The balance still grows with interest and a reduced monthly failure-to-pay penalty, and there is usually a setup fee. This calculator turns those rates into a level monthly payment and the extra you would pay.',
      'Example: $8,000 over 24 months at 7% interest plus a 0.25% monthly penalty is an effective 10% a year. The payment is about $369.16 a month, you pay $8,859.83 in total, and the interest and penalty come to $859.83. With a $22 setup fee the extra cost is $881.83.',
      'This is an estimate. The IRS compounds interest daily, changes its rate each quarter and may set the penalty differently, so use the rate and penalty inputs to match what irs.gov shows today. Everything runs in your browser and nothing is saved. This is arithmetic, not tax advice.',
    ],
    faq: [
      { q: 'How much does an IRS payment plan cost?', a: 'On $8,000 over 24 months at 7% interest and a 0.25% monthly penalty, the estimate is $369.16 a month and $859.83 of interest and penalty, or $881.83 with a $22 fee.' },
      { q: 'Where do I find the current IRS interest rate?', a: 'The IRS publishes its underpayment rate on irs.gov and updates it every quarter. Type the current figure into the interest rate box.' },
      { q: 'Is this the exact amount the IRS will charge?', a: 'No. It is an estimate using monthly compounding. The IRS compounds daily, and rates and fees depend on your plan type.' },
      { q: 'Can I pay a plan off early?', a: 'Many plans allow it without a prepayment penalty, which cuts the interest you pay. Check the terms of your plan on irs.gov.' },
      { q: 'Does a longer plan cost more?', a: 'Yes. A longer plan lowers the monthly payment but adds months of interest and penalty, so the total extra cost rises.' },
    ],
    sources: [],
  },
  related: ['tax-deadline-countdown', 'debt-payoff-planner', 'tax-set-aside'],
  examples: [
    // r = (7 + 12*0.25)/100/12 = 0.10/12; payment = 8000 r /(1-(1+r)^-24) = 369.1594; total 8859.8259; extra 859.8259; with fee 881.8259
    { values: { balance: 8000, months: 24, interest: 7, penalty: 0.25, fee: 22 }, expect: { payment: 369.1594, total: 8859.8259, extra: 859.8259, withFee: 881.8259 }, tolerance: 0.001 },
    // zero rate: 1200 / 12 = 100
    { values: { balance: 1200, months: 12, interest: 0, penalty: 0, fee: 0 }, expect: { payment: 100, total: 1200, extra: 0, withFee: 0 }, tolerance: 0.001 },
  ],
});
