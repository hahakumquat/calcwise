import { defineCalculator, type ChartSpec } from '../../lib/types';
import { num } from '../../lib/math';
import { amortizedPayment, money } from '../../lib/helpers/finance';

const SHIFTS = [-1, -0.5, 0, 0.5, 1];
const IDS = ['pm1', 'pm05', 'p0', 'pp05', 'pp1'];

export default defineCalculator({
  slug: 'rate-change-payment-shift',
  title: 'Payment Change If the Rate Moves 0.5 or 1 Point',
  seoTitle: 'Rate Change Payment Shift Calculator',
  metaDescription: 'See how your monthly loan or mortgage payment and total interest change if the interest rate moves half a point or a full point up or down.',
  updated: '2026-11-30',
  category: 'finance',
  description: 'Enter a loan amount, rate and term to compare the monthly payment and total interest at the rate minus 1, minus 0.5, plus 0.5 and plus 1 percentage point.',
  keywords: ['rate change payment calculator', 'mortgage payment if rates rise', 'interest rate sensitivity calculator', 'how much does 1 percent change mortgage payment', 'half point rate change payment', 'refinance rate payment difference'],
  popular: false,
  inputs: [
    { id: 'loan', label: 'Loan amount', type: 'number', prefix: '$', default: 300000, min: 1, step: 5000, info: 'The amount you borrow.' },
    { id: 'rate', label: 'Interest rate', type: 'number', suffix: '%', default: 6.5, min: 0, max: 30, step: 0.125, info: 'Your own rate or the rate you are quoted. The calculator compares it with rates 0.5 and 1 point either side.' },
    { id: 'years', label: 'Loan term', type: 'number', suffix: 'years', default: 30, min: 1, max: 50, step: 1, info: 'Total length of the loan.' },
  ],
  outputs: [
    { id: 'pm1', label: 'Payment at 1 point lower', format: 'currency', info: 'Monthly principal and interest at your rate minus 1 percentage point. Blank if that rate would be below zero.' },
    { id: 'pm05', label: 'Payment at 0.5 point lower', format: 'currency', info: 'Monthly principal and interest at your rate minus 0.5 percentage point. Blank if that rate would be below zero.' },
    { id: 'p0', label: 'Payment at your rate', format: 'currency', primary: true, info: 'Monthly principal and interest at the rate you entered.' },
    { id: 'pp05', label: 'Payment at 0.5 point higher', format: 'currency', info: 'Monthly principal and interest at your rate plus 0.5 percentage point.' },
    { id: 'pp1', label: 'Payment at 1 point higher', format: 'currency', info: 'Monthly principal and interest at your rate plus 1 percentage point.' },
    { id: 'up', label: 'Monthly change for +1 point', format: 'currency', info: 'Payment at 1 point higher minus payment at your rate.' },
    { id: 'int0', label: 'Total interest at your rate', format: 'currency', info: 'Payment × number of months − loan amount.' },
    { id: 'int1', label: 'Total interest at 1 point higher', format: 'currency', info: 'The same sum at your rate plus 1 percentage point.' },
  ],
  compute: (v) => {
    const l = num(v.loan), r = num(v.rate), y = num(v.years);
    if (l === null || r === null || y === null) return { p0: null };
    if (l <= 0 || y <= 0) return { p0: null, error: 'Enter a loan amount and term above zero.' };
    if (r < 0) return { p0: null, error: 'Enter a rate of zero or more.' };
    const n = Math.round(y * 12);
    if (n < 1) return { p0: null, error: 'The term must be at least one month.' };
    const rates = SHIFTS.map((d) => +(r + d).toFixed(6));
    const pay = rates.map((x) => (x < 0 ? null : amortizedPayment(l, x, n)));
    const intr = pay.map((p) => (p === null ? null : p * n - l));
    const base = pay[2] as number, up = pay[4] as number;
    const change = up - base;
    const out: Record<string, number | null> = {};
    IDS.forEach((id, k) => { out[id] = pay[k]; });
    const labels = rates.map((x, k) => (x < 0 ? null : `${+x.toFixed(3)}%${SHIFTS[k] === 0 ? ' (yours)' : ''}`));
    const keep = labels.map((x, k) => (x === null ? -1 : k)).filter((k) => k >= 0);
    const chart: ChartSpec = {
      type: 'bar',
      title: 'Monthly payment by rate ($)',
      categories: keep.map((k) => labels[k] as string),
      series: [{ name: 'Payment', values: keep.map((k) => pay[k] as number) }],
      format: { format: 'currency' },
      highlight: keep.indexOf(2),
    };
    return {
      ...out,
      up: change,
      int0: intr[2],
      int1: intr[4],
      tone: change > 0 ? 'warn' : 'ok',
      badge: `+1 point adds ${money(change, 2)} a month`,
      chart,
      steps: [
        `Payment = loan × i ÷ (1 − (1 + i)^−n), with n = ${n} months`,
        `At ${+r.toFixed(3)}%: ${money(base)} a month, interest ${money(intr[2] as number)}`,
        `At ${+(r + 1).toFixed(3)}%: ${money(up)} a month, interest ${money(intr[4] as number)}`,
        `Change = ${money(up)} − ${money(base)} = ${money(change)} a month`,
      ],
      note: 'Principal and interest only; taxes, insurance and fees are not included. The rate is whatever you enter, and the calculator does not predict where rates will go.',
    };
  },
  content: {
    formula: [
      'Payment = loan × i ÷ (1 − (1 + i)^−n), with i = rate ÷ 12 ÷ 100 and n = months',
      'Total interest = payment × n − loan',
      'Change = payment at the new rate − payment at your rate',
    ],
    body: [
      'A small move in the interest rate changes your payment every month for the life of the loan. This calculator shows the payment at your rate and at rates 0.5 and 1 percentage point either side, so you can see what a rate headline or a lender quote is worth to you.',
      'Enter the loan amount, the rate and the term. You get five payments side by side, the monthly change for a one-point rise, and the total interest at your rate and at one point higher. If lowering the rate by a point or half a point would take it below zero, that payment is left blank.',
      'The results are principal and interest only. Taxes, insurance and fees are extra, and the rate is simply the one you type in. Nothing here is financial advice.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A $300,000 30-year loan at 6.5% has a payment of $1,896.20 and total interest of $382,633.47. At 7.5% the payment is $2,097.64, which is $201.44 more a month, and total interest is $455,151.67.',
        ],
      },
    ],
    faq: [
      { q: 'How much does a 1 point rate rise change a mortgage payment?', a: 'On a $300,000 30-year loan, going from 6.5% to 7.5% raises the payment from $1,896.20 to $2,097.64, an increase of $201.44 a month.' },
      { q: 'How much does half a point change the payment?', a: 'On the same loan, 6.0% gives $1,798.65 and 7.0% gives $1,995.91, so half a point down saves $97.55 a month and half a point up costs $99.71.' },
      { q: 'Does a higher rate change total interest by much?', a: 'Yes. Over 30 years the example goes from $382,633.47 of interest at 6.5% to $455,151.67 at 7.5%, about $72,518 more.' },
      { q: 'Does this include taxes and insurance?', a: 'No. It shows principal and interest only, using the rate you enter.' },
    ],
    sources: [],
  },
  related: ['mortgage', 'loan', 'arm-payment-reset'],
  examples: [
    // i = r/1200, n = 360: 5.5% 1703.37, 6% 1798.65, 6.5% 1896.20, 7% 1995.91, 7.5% 2097.64; +1pt adds 201.44; interest 382633.47 / 455151.67
    { values: { loan: 300000, rate: 6.5, years: 30 }, expect: { pm1: 1703.37, pm05: 1798.65, p0: 1896.2, pp05: 1995.91, pp1: 2097.64, up: 201.44, int0: 382633.47, int1: 455151.67 }, tolerance: 0.01 },
    // n = 60: 7% 495.03, 7.5% 500.95, 8% 506.91, 8.5% 512.91, 9% 518.96; +1pt adds 12.05; interest 5414.59 / 6137.53
    { values: { loan: 25000, rate: 8, years: 5 }, expect: { pm1: 495.03, pm05: 500.95, p0: 506.91, pp05: 512.91, pp1: 518.96, up: 12.05, int0: 5414.59, int1: 6137.53 }, tolerance: 0.01 },
  ],
});
