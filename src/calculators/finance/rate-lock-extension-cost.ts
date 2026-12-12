import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money, amortizedPayment } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'rate-lock-extension-cost',
  title: 'Rate Lock Extension Cost Calculator',
  category: 'finance',
  description: 'Is a mortgage rate lock extension fee worth it? Compare the fee with the monthly payment saved versus floating, and see the break-even months.',
  keywords: ['rate lock extension fee', 'rate lock extension worth it', 'mortgage rate lock extension cost', 'extend rate lock or float', 'rate lock break even'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'loan', label: 'Loan amount', type: 'number', prefix: '$', default: 400000, min: 1, step: 1000, info: 'The mortgage amount you are borrowing.' },
    { id: 'feePct', label: 'Extension fee (% of loan)', type: 'number', suffix: '%', default: 0.25, min: 0, max: 5, step: 0.05, info: 'Take this from your lender\'s written quote. Fees and lock rules differ by lender.' },
    { id: 'lockedRate', label: 'Locked rate', type: 'number', suffix: '%', default: 6.5, min: 0, max: 30, step: 0.125, info: 'The interest rate you have locked.' },
    { id: 'floatRate', label: 'Rate if you float instead', type: 'number', suffix: '%', default: 6.75, min: 0, max: 30, step: 0.125, info: 'Your what-if guess for the rate you would get if the lock expires. Rates can rise or fall.' },
    { id: 'years', label: 'Loan term', type: 'number', suffix: 'years', default: 30, min: 1, max: 50, step: 1, info: 'Length of the mortgage in years.' },
  ],
  outputs: [
    { id: 'fee', label: 'Extension fee', format: 'currency', precision: 2, primary: true, info: 'Loan amount × fee percentage.' },
    { id: 'saved', label: 'Monthly payment saved by extending', format: 'currency', precision: 2, info: 'Payment at the floated rate minus payment at the locked rate.' },
    { id: 'breakEven', label: 'Break-even', suffix: 'months', precision: 1, info: 'Extension fee divided by the monthly payment saved.' },
    { id: 'net5', label: 'Net saving after 5 years', format: 'currency', precision: 2, info: '60 months of payment saved minus the extension fee.' },
  ],
  compute: (v) => {
    const loan = num(v.loan);
    const feePct = num(v.feePct);
    const locked = num(v.lockedRate);
    const float = num(v.floatRate);
    const years = num(v.years);
    if (loan === null || feePct === null || locked === null || float === null || years === null) return { fee: null };
    if (loan <= 0 || feePct < 0 || locked < 0 || float < 0 || years < 1) return { fee: null };
    const n = Math.round(years * 12);
    const fee = (loan * feePct) / 100;
    const payLocked = amortizedPayment(loan, locked, n);
    const payFloat = amortizedPayment(loan, float, n);
    const saved = payFloat - payLocked;
    const pays = saved > 1e-9;
    const breakEven = pays ? fee / saved : null;
    const net5 = 60 * saved - fee;
    const good = pays && net5 > 0;
    return {
      fee,
      saved,
      breakEven,
      net5,
      tone: good ? 'good' : 'warn',
      badge: good ? 'Extending pays back within 5 years' : pays ? 'Extending takes over 5 years to pay back' : 'Extending never pays back on these rates',
      chart: {
        type: 'bar',
        title: 'Monthly payment by rate',
        categories: ['Locked rate', 'Floated rate'],
        series: [{ name: 'Monthly payment', values: [payLocked, payFloat] }],
        format: { format: 'currency', precision: 2 },
        highlight: 0,
      },
      steps: [
        `Fee = ${money(loan, 0)} × ${+feePct.toFixed(4)}% = ${money(fee, 2)}`,
        `Payment at ${+locked.toFixed(4)}% = ${money(payLocked, 2)}`,
        `Payment at ${+float.toFixed(4)}% = ${money(payFloat, 2)}`,
        `Saved per month = ${money(saved, 2)}`,
        breakEven === null ? 'Break-even: none, because the floated payment is not higher' : `Break-even = ${money(fee, 2)} ÷ ${money(saved, 2)} = ${+breakEven.toFixed(1)} months`,
      ],
      note: breakEven === null
        ? 'On these rates, floating costs no more per month than your lock, so the fee never pays back. Rates can move either way. Ask about a float-down option. This is an estimate, not financial advice.'
        : `Extending beats floating only if the rate really would be ${+float.toFixed(3)}% instead of ${+locked.toFixed(3)}%. That floated rate is your guess, and rates can fall. Check the fee on your lender's quote. This is an estimate, not financial advice.`,
    };
  },
  content: {
    formula: [
      'Extension fee = loan amount × fee %',
      'Monthly payment = loan × r ÷ (1 − (1 + r)^−n), with r the monthly rate and n the number of payments',
      'Monthly saving = payment at floated rate − payment at locked rate',
      'Break-even months = extension fee ÷ monthly saving',
      'Net saving after 5 years = 60 × monthly saving − extension fee',
    ],
    body: [
      'When closing slips past your rate lock date, the lender may charge a fee to hold your rate longer. The choice is between paying that fee and letting the lock expire, which means taking whatever rate applies on the day. The floated rate here is your own what-if, not a forecast.',
      'With the example numbers, a $400,000 loan with a 0.25% fee costs $1,000 to extend. A 30-year payment at 6.50% is $2,528.27 and at 6.75% is $2,594.39, so extending saves $66.12 a month. The fee pays back in about 15.1 months, and after 5 years the net saving is $2,967.22.',
      'If rates stay put or fall, the extension saves nothing and the fee is a cost. Ask your lender for the fee in writing and whether a float-down option exists. This is general arithmetic, not financial advice.',
    ],
    faq: [
      { q: 'Do rates only go up?', a: 'No. Rates can fall as well as rise. The floated rate here is a what-if you set, and if it is not higher than your locked rate the calculator shows that the fee never pays back.' },
      { q: 'Why does an extension cost money?', a: 'The lender is holding your rate for longer and takes on the risk that market rates move against it in the meantime. The fee compensates for that.' },
      { q: 'Can the lender lower my rate if the market drops?', a: 'Only if your lock includes a float-down option, which usually has its own terms and cost. Ask your lender before you extend.' },
      { q: 'What does the example work out to?', a: 'A $400,000 30-year loan with a 0.25% fee costs $1,000. Payments are $2,528.27 at 6.50% and $2,594.39 at 6.75%, a saving of $66.12 a month, with break-even at about 15.1 months and a net $2,967.22 after 5 years.' },
      { q: 'Does this include closing costs or taxes?', a: 'No. It compares only the extension fee with the principal and interest payment difference, and does not include taxes, insurance or other closing costs.' },
    ],
    sources: [],
  },
  related: ['mortgage', 'mortgage-points', 'temporary-rate-buydown', 'closing-costs-estimator'],
  examples: [
    {
      // python: fee 400000*0.25% = 1000; pay 2528.272094 vs 2594.392386; saved 66.120292; break-even 15.123950; net5 60*66.120292-1000 = 2967.217538
      values: { loan: 400000, feePct: 0.25, lockedRate: 6.5, floatRate: 6.75, years: 30 },
      expect: { fee: 1000, saved: 66.12029230100143, breakEven: 15.12395007946531, net5: 2967.2175380600856 },
      tolerance: 1e-6,
    },
    {
      // floated rate equal to locked: saved 0, never pays back; net5 = -fee = -500 (200000*0.25%)
      values: { loan: 200000, feePct: 0.25, lockedRate: 6, floatRate: 6, years: 30 },
      expect: { fee: 500, saved: 0, net5: -500 },
      tolerance: 1e-6,
    },
  ],
});
