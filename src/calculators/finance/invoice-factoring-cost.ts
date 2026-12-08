import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'invoice-factoring-cost',
  title: 'Invoice Factoring Cost Calculator: Fee and APR',
  category: 'finance',
  description: 'Work out the fee, cash advance and annualised rate of invoice factoring from the advance percent, fee per 30 days and days to payment. Runs in your browser.',
  keywords: ['invoice factoring cost calculator', 'factoring fee calculator', 'invoice factoring apr', 'factoring rate per 30 days', 'accounts receivable financing cost'],
  updated: '2026-12-08',
  inputs: [
    { id: 'invoice', label: 'Invoice amount', type: 'number', prefix: '$', default: 10000, min: 1, step: 100, info: 'The face value of the invoice you are selling to the factor.' },
    { id: 'advance', label: 'Advance rate', type: 'number', suffix: '%', default: 85, min: 1, max: 100, step: 1, info: 'The share of the invoice the factor pays you upfront.' },
    { id: 'fee', label: 'Fee per 30 days', type: 'number', suffix: '%', default: 3, min: 0, step: 0.1, info: 'The factor’s fee as a percent of the invoice for each 30 days it is outstanding. Check your contract: some factors charge a flat fee instead.' },
    { id: 'days', label: 'Days until customer pays', type: 'number', suffix: 'days', default: 45, min: 1, step: 1, info: 'How long the invoice stays open before your customer pays the factor.' },
  ],
  outputs: [
    { id: 'apr', label: 'Annualised rate', format: 'number', precision: 2, suffix: '%', primary: true, info: 'Fee ÷ advance × 365 ÷ days.' },
    { id: 'advanceAmt', label: 'Cash advance', format: 'currency', info: 'Invoice × advance rate.' },
    { id: 'feeAmt', label: 'Factoring fee', format: 'currency', info: 'Invoice × fee per 30 days × days ÷ 30.' },
    { id: 'periodRate', label: 'Cost for this invoice', format: 'number', precision: 2, suffix: '%', info: 'Fee ÷ advance, the cost of the money you actually received.' },
    { id: 'reserve', label: 'Reserve returned', format: 'currency', info: 'What is left after the advance and fee, paid to you when your customer pays.' },
  ],
  compute: (x) => {
    const inv = num(x.invoice);
    const adv = num(x.advance);
    const fee = num(x.fee);
    const days = num(x.days);
    if (inv === null || adv === null || fee === null || days === null) return { apr: null };
    if (inv <= 0) return { apr: null, error: 'Invoice amount must be greater than zero.' };
    if (adv <= 0 || adv > 100) return { apr: null, error: 'Advance rate must be between 0 and 100 percent.' };
    if (fee < 0) return { apr: null, error: 'Fee cannot be negative.' };
    if (days <= 0) return { apr: null, error: 'Days must be greater than zero.' };
    const advanceAmt = (inv * adv) / 100;
    const feeAmt = (inv * fee * days) / 3000;
    const periodRate = (feeAmt / advanceAmt) * 100;
    const apr = periodRate * (365 / days);
    const reserve = inv - advanceAmt - feeAmt;
    return {
      apr,
      advanceAmt,
      feeAmt,
      periodRate,
      reserve,
      tone: apr < 20 ? 'good' : 'ok',
      badge: `${apr.toFixed(1)}% a year`,
      chart: {
        type: 'bar',
        title: 'Where the invoice goes',
        categories: ['Advance', 'Fee', 'Reserve returned'],
        series: [{ name: 'dollars', values: [advanceAmt, feeAmt, Math.max(reserve, 0)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Advance = ${inv} × ${adv}% = ${advanceAmt.toFixed(2)}`,
        `Fee = ${inv} × ${fee}% × ${days} ÷ 30 = ${feeAmt.toFixed(2)}`,
        `Annualised = ${feeAmt.toFixed(2)} ÷ ${advanceAmt.toFixed(2)} × 365 ÷ ${days} = ${apr.toFixed(2)}%`,
      ],
      note: 'Fee schedules vary by factor. This pro-rates one fee per 30 days, which is a simplification: read your contract for flat fees, minimums and extra charges.',
    };
  },
  content: {
    formula: [
      'Advance = invoice × advance rate',
      'Fee = invoice × fee per 30 days × days ÷ 30',
      'Annualised rate = fee ÷ advance × 365 ÷ days',
    ],
    body: [
      'Invoice factoring lets you sell an unpaid invoice for cash now. The factor advances part of the invoice, collects from your customer, then pays back the reserve minus its fee. Fees are quoted as a small percent per 30 days, which hides how expensive the money is on a yearly basis.',
      'The annualised rate measures the fee against the cash you actually received, not the full invoice, and scales it to a year. Slow-paying customers raise the fee, because most factors charge for every extra 30 days.',
      'Real contracts can add application, processing or minimum fees, and some factor quote a flat rate. Use this as a quick comparison with other options such as a line of credit, and always check the contract.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A 10,000 invoice with an 85 percent advance and a 3 percent fee per 30 days, paid after 45 days. The advance is 8,500. The fee is 10,000 × 3% × 1.5 = 450. That is 450 ÷ 8,500 = 5.29 percent for 45 days, or 5.29 × 365 ÷ 45 = 42.94 percent a year. The reserve returned is 10,000 − 8,500 − 450 = 1,050.',
        ],
      },
    ],
    faq: [
      { q: 'How is the cost of invoice factoring calculated?', a: 'Fee = invoice × fee per 30 days × days ÷ 30. The annualised rate is the fee divided by the cash advanced, scaled to 365 days.' },
      { q: 'Why is the annual rate so much higher than the fee?', a: 'The fee covers only a few weeks, so it is scaled up to a year, and it is measured against the advance rather than the whole invoice.' },
      { q: 'What is the reserve?', a: 'The part of the invoice the factor holds back (100 percent minus the advance rate). It is paid to you, minus the fee, when your customer pays.' },
      { q: 'Does the cost change if my customer pays late?', a: 'Yes. With a per-30-day fee, each extra period adds to the fee, but the annualised rate stays about the same.' },
      { q: 'Are other charges included?', a: 'No. Application, wire, minimum-volume and termination fees are not included, so the real cost may be higher.' },
    ],
    sources: [
      { label: 'Standard definition of annualised financing cost: fee ÷ funds advanced × 365 ÷ days outstanding' },
    ],
  },
  related: ['early-payment-discount-cost', 'late-fee-true-cost', 'freelance-rate'],
  examples: [
    // advance 8500; fee 10000*3*45/3000 = 450; 450/8500 = 5.2941%; x 365/45 = 42.9412%; reserve 1050
    { values: { invoice: 10000, advance: 85, fee: 3, days: 45 }, expect: { apr: 42.9412, advanceAmt: 8500, feeAmt: 450, periodRate: 5.2941, reserve: 1050 }, tolerance: 0.001 },
    // advance 4000; fee 5000*2*30/3000 = 100; 100/4000 = 2.5%; x 365/30 = 30.4167%; reserve 900
    { values: { invoice: 5000, advance: 80, fee: 2, days: 30 }, expect: { apr: 30.4167, feeAmt: 100, reserve: 900 }, tolerance: 0.001 },
  ],
});
