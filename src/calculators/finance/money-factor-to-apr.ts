import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money, moneyDonut } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'money-factor-to-apr',
  title: 'Money Factor to APR Calculator (Car Lease)',
  category: 'finance',
  description: 'Convert a car lease money factor to APR (multiply by 2,400) and see the monthly payment split into depreciation and finance charge before tax.',
  keywords: ['money factor to apr', 'lease money factor calculator', 'what is a good money factor', 'money factor times 2400', 'car lease apr', 'lease payment calculator', 'convert money factor'],
  updated: '2026-12-11',
  popular: false,
  inputs: [
    { id: 'mf', label: 'Money factor', type: 'number', default: 0.00125, min: 0, step: 0.00005, info: 'The lease interest rate as a small decimal, such as 0.00125. Some dealers quote it as 1.25 (per 1,000); divide that by 1,000 first.' },
    { id: 'cap', label: 'Capitalized cost', type: 'number', prefix: '$', default: 36000, min: 0, step: 500, info: 'The price the lease is based on: the negotiated vehicle price plus fees, minus any cap cost reduction (down payment or trade-in).' },
    { id: 'residual', label: 'Residual value', type: 'number', prefix: '$', default: 21000, min: 0, step: 500, info: 'What the car is expected to be worth at lease end, set by the lessor.' },
    { id: 'term', label: 'Lease term', type: 'number', default: 36, min: 1, step: 1, suffix: 'months', info: 'Length of the lease in months.' },
  ],
  outputs: [
    { id: 'apr', label: 'Equivalent APR', format: 'percent', precision: 2, primary: true, info: 'Money factor × 2,400. A close approximation of the interest rate you are paying on the lease.' },
    { id: 'payment', label: 'Monthly payment (before tax)', format: 'currency', info: 'Depreciation charge plus finance charge. Sales tax and fees are not included.' },
    { id: 'depreciation', label: 'Depreciation per month', format: 'currency', info: '(Capitalized cost − residual value) ÷ term.' },
    { id: 'financeCharge', label: 'Finance charge per month', format: 'currency', info: '(Capitalized cost + residual value) × money factor.' },
  ],
  compute: (v) => {
    const mf = num(v.mf);
    const cap = num(v.cap);
    const res = num(v.residual);
    const term = num(v.term);
    if (mf === null || cap === null || res === null || term === null) return { apr: null };
    if (mf < 0 || cap <= 0 || res < 0 || term < 1) return { apr: null };
    if (res > cap) return { apr: null, error: 'The residual value cannot be higher than the capitalized cost.' };
    const apr = mf * 2400;
    const depreciation = (cap - res) / term;
    const financeCharge = (cap + res) * mf;
    const payment = depreciation + financeCharge;
    return {
      apr: apr / 100,
      payment,
      depreciation,
      financeCharge,
      tone: apr <= 4 ? 'good' : apr <= 8 ? 'ok' : 'warn',
      badge: `${+apr.toFixed(2)}% APR`,
      chart: moneyDonut('Monthly payment', [{ label: 'Depreciation', value: depreciation }, { label: 'Finance charge', value: financeCharge }], money(payment), 'per month'),
      steps: [
        `APR = ${mf} × 2,400 = ${+apr.toFixed(4)}%`,
        `Depreciation = (${money(cap)} − ${money(res)}) ÷ ${term} = ${money(depreciation)}`,
        `Finance charge = (${money(cap)} + ${money(res)}) × ${mf} = ${money(financeCharge)}`,
        `Payment before tax = ${money(depreciation)} + ${money(financeCharge)} = ${money(payment)}`,
      ],
      note: 'The APR is the standard approximation (money factor × 2,400), not a legal disclosure. Whether a rate is good depends on current loan rates and any manufacturer subsidy; compare it with a loan APR for the same car.',
    };
  },
  content: {
    formula: [
      'APR = money factor × 2,400 (money factor = APR ÷ 2,400)',
      'Depreciation per month = (capitalized cost − residual value) ÷ term in months',
      'Finance charge per month = (capitalized cost + residual value) × money factor',
      'Payment before tax = depreciation + finance charge',
    ],
    body: [
      'A car lease quotes its interest as a money factor, a tiny decimal like 0.00125. Multiply it by 2,400 to get an approximate APR, so 0.00125 × 2,400 = 3.0%. To go the other way, divide an APR by 2,400.',
      'The lease payment has two parts. Depreciation is the value the car loses over the term: the capitalized cost minus the residual value, spread over the months. The finance charge is the money factor applied to the average of the cap cost and residual (their sum, times the factor), which is the same as interest on the average balance for the whole term.',
      'Use the converted APR to compare a lease offer with a loan. A money factor that looks tiny can still be an expensive rate, and dealers sometimes mark it up above what the lender approved, so ask what the base money factor is.',
      'This calculator shows the payment before sales tax, which many states charge on the monthly payment, plus any acquisition, registration or documentation fees.',
    ],
    faq: [
      { q: 'How do I convert a money factor to APR?', a: 'Multiply it by 2,400. A money factor of 0.00125 is 0.00125 × 2,400 = 3.0% APR.' },
      { q: 'How do I convert APR to a money factor?', a: 'Divide the APR (in percent) by 2,400. A 3.0% APR is 3 ÷ 2,400 = 0.00125.' },
      { q: 'What is a good money factor?', a: 'It depends on market rates, but a money factor under about 0.00200 (4.8% APR) is usually considered competitive and one near 0.00400 (9.6% APR) is high. Compare it with the APR on a loan for the same car.' },
      { q: 'What is the monthly payment with the default numbers?', a: 'With a $36,000 capitalized cost, a $21,000 residual, 36 months and a 0.00125 money factor, depreciation is $416.67 and the finance charge is $71.25, for $487.92 a month before tax.' },
      { q: 'Why is the finance charge based on cap cost plus residual?', a: 'Over the lease the balance falls from the cap cost to the residual, so the average balance is half their sum. The factor 2,400 comes from 12 months × 2 (for the average) × 100 (to get a percent).' },
      { q: 'Does the payment include tax and fees?', a: 'No. Sales tax, acquisition fees and any due-at-signing amounts are extra and vary by state and lessor.' },
    ],
    sources: [
      { label: 'Consumer Financial Protection Bureau: Auto loans', url: 'https://www.consumerfinance.gov/consumer-tools/auto-loans/' },
      { label: 'Federal Trade Commission: Vehicle Leasing', url: 'https://consumer.ftc.gov/articles/vehicle-leasing' },
    ],
  },
  related: ['car-lease-vs-buy', 'lease-break-cost', 'lease-mileage-overage', 'auto-loan', 'apr'],
  examples: [
    // APR = 0.00125 × 2400 = 3.0%; (36000 − 21000) / 36 = 416.6667; (36000 + 21000) × 0.00125 = 71.25; total 487.9167
    { values: { mf: 0.00125, cap: 36000, residual: 21000, term: 36 }, expect: { apr: 0.03, depreciation: 416.6667, financeCharge: 71.25, payment: 487.9167 }, tolerance: 0.0001 },
    // 0.0025 × 2400 = 6%; (30000 − 18000) / 24 = 500; (30000 + 18000) × 0.0025 = 120; 620
    { values: { mf: 0.0025, cap: 30000, residual: 18000, term: 24 }, expect: { apr: 0.06, depreciation: 500, financeCharge: 120, payment: 620 } },
  ],
});
