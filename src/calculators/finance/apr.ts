import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { moneyDonut } from '../../lib/helpers/finance';
import { amortizedPayment, money, MONTH_S, pct, pvAnnuity, toMonths, YEAR_S } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'apr',
  title: 'APR Calculator',
  category: 'finance',
  description: 'Find the true annual percentage rate (APR) of a loan once upfront fees are included.',
  keywords: ['annual percentage rate', 'true cost of loan', 'loan fees', 'origination fee', 'APR vs interest rate'],
  inputs: [
    { id: 'amount', label: 'Loan amount', type: 'number', prefix: '$', default: 20000, min: 0, info: 'The loan amount stated on the offer, before fees are subtracted or added.' },
    { id: 'fees', label: 'Upfront fees', type: 'number', prefix: '$', default: 600, min: 0, help: 'Origination, points, and other required finance charges.', info: 'Required upfront finance charges such as origination fees and discount points, listed on the loan disclosure.' },
    {
      id: 'feeHandling',
      info: 'Fees taken out of the money you receive, or added on top of the loan balance.',
      label: 'Fees are',
      type: 'select',
      segmented: true,
      default: 'deducted',
      options: [
        { value: 'deducted', label: 'Paid at closing' },
        { value: 'financed', label: 'Added to the loan' },
      ],
    },
    { id: 'rate', label: 'Interest rate', type: 'number', suffix: '%', default: 7, min: 0, step: 0.05, info: 'The nominal interest rate used to set your payment.' },
    { id: 'term', label: 'Loan term', type: 'number', unit: 'time', units: ['yr', 'mo'], defaultUnit: 'yr', default: 5, min: 0, info: 'How long you have to repay the loan.' },
  ],
  outputs: [
    { id: 'apr', label: 'APR', format: 'percent', precision: 3, primary: true, info: 'The yearly rate that makes your payments exactly repay the cash you actually received — the true cost including fees.' },
    { id: 'aprGap', label: 'APR above the interest rate', format: 'number', precision: 2, suffix: 'points', info: 'APR minus the stated interest rate, in percentage points: how much the fees add to the yearly cost.' },
    { id: 'feeShare', label: 'Fees as a share of the loan', format: 'percent', precision: 1, info: 'Upfront fees divided by the loan amount.' },
    { id: 'payment', label: 'Monthly payment', format: 'currency', info: 'Your fixed monthly payment at the stated interest rate.' },
    { id: 'interest', label: 'Total interest', format: 'currency', info: 'Interest paid over the life of the loan, not counting fees.' },
    { id: 'financeCharge', label: 'Total finance charge (interest + fees)', format: 'currency', info: 'Everything borrowing costs you: interest plus the upfront fees.' },
  ],
  compute: (v) => {
    const amount = num(v.amount);
    const fees = num(v.fees) ?? 0;
    const rate = num(v.rate);
    const termS = num(v.term);
    if (amount === null || rate === null || termS === null || amount <= 0 || rate < 0 || fees < 0) return { apr: null };
    const n = toMonths(termS);
    if (n <= 0) return { apr: null, error: 'Enter a loan term of at least one month.' };
    const financed = v.feeHandling === 'financed';
    const principal = financed ? amount + fees : amount;
    const received = financed ? amount : amount - fees;
    if (received <= 0) return { apr: null, error: 'Fees are as large as the loan itself.' };
    const payment = amortizedPayment(principal, rate, n);
    // Solve PV(payment, i, n) = cash received for the monthly rate i (PV falls as i rises).
    let lo = 0;
    let hi = 1;
    if (pvAnnuity(payment, lo, n) < received) return { apr: null, error: 'Payments are smaller than the amount received.' };
    for (let k = 0; k < 200; k++) {
      const mid = (lo + hi) / 2;
      if (pvAnnuity(payment, mid, n) > received) lo = mid;
      else hi = mid;
    }
    const apr = ((lo + hi) / 2) * 12;
    const interest = payment * n - principal;
    return {
      apr,
      aprGap: apr * 100 - rate,
      feeShare: fees / amount,
      payment,
      interest,
      financeCharge: payment * n - received,
      chart: [{ type: 'bar', title: 'Stated rate vs APR', categories: ['Interest rate', 'APR'], series: [{ name: 'Rate', values: [rate / 100, apr] }], format: { format: 'percent' }, highlight: 1 }, moneyDonut('Total of all payments', [{ label: 'Cash you receive', value: received }, { label: 'Interest', value: interest }, { label: 'Fees', value: fees }])],
      steps: [
        `Payment on ${money(principal)} at ${rate}% for ${n} months = ${money(payment)}`,
        `You actually receive ${money(received)}`,
        `APR is the rate i × 12 where the ${n} payments are worth exactly ${money(received)} today: ${pct(apr, 3)}`,
      ],
      note: `Fees add ${pct(apr - rate / 100, 3)} to the ${rate}% interest rate.`,
    };
  },
  content: {
    formula: ['Payment = L · r ÷ (1 − (1 + r)^−n)', 'Solve: cash received = Payment × (1 − (1 + i)^−n) ÷ i', 'APR = i × 12'],
    body: [
      'The interest rate tells you what the lender charges on the balance. The APR folds in the required upfront fees as well, so it reflects what borrowing really costs per year. In the U.S., the Truth in Lending Act requires lenders to disclose it, which makes it the best single number for comparing offers.',
      'The calculation asks: given the payments you will make, what interest rate would make them exactly repay the cash you actually get? If a $20,000 loan carries a $600 fee taken at closing, you only receive $19,400 but repay as if you borrowed $20,000 — so the effective rate is higher.',
      'Worked example with the default inputs: $20,000 at 7% for 5 years has a payment of $396.02 and costs $3,761.44 in interest. With $600 of fees (3% of the loan) taken at closing you receive $19,400, so the payments that repay $20,000 are really the cost of borrowing $19,400. That lifts the yearly cost from 7% to an APR of 8.286%, and the total finance charge, interest plus fees, is $4,361.44.',
      'Fees matter more on short loans. A fee spread over 30 years barely moves the APR, while the same fee on a two-year loan can add a full percentage point or more. If you will pay off or refinance early, the real cost of the fees is even higher than the APR suggests.',
      'Next step: if you are weighing two offers, put both through the loan comparison calculator to see the total cost side by side. Use the loan calculator to see how the payment changes with the term, and the refinance calculator if you are replacing an existing loan.',
    ],
    faq: [
      { q: 'Which fees are included in APR?', a: 'Finance charges required to get the loan: origination fees, discount points, mortgage broker fees and some closing costs. Third-party fees like appraisals, title insurance and recording fees are usually excluded on mortgages.' },
      { q: 'Why is the APR higher than the interest rate?', a: 'Because the fees are a cost on top of interest. When fees are taken at closing you receive less cash but still repay the full loan, so the true yearly cost rises. On $20,000 at 7% for 5 years with $600 of fees (3% of the loan), the APR is 8.286%, 1.29 points above the rate. A longer term spreads the same fees over more years, so the gap shrinks. Compare offers with the loan comparison and loan calculators.' },
      { q: 'Does it matter if fees are added to the loan instead of paid at closing?', a: 'A little. On $20,000 at 7% for 5 years with $600 of fees, adding the fees to the loan makes the balance $20,600 and the payment $407.90. You receive the full $20,000, so the APR is 8.248% instead of 8.286%, and the total finance charge is $4,474.28 instead of $4,361.44. Financing the fees costs more in total, even though the APR is slightly lower.' },
      { q: 'How much does the loan term change the APR?', a: 'A lot, because the same fees are spread over fewer or more payments. With $600 of fees on $20,000 at 7%, the APR is 10.027% over 2 years, 8.286% over 5 years and 7.691% over 10 years.' },
      { q: 'Is APR the same as APY?', a: 'No. APR is a simple annual rate (monthly rate × 12) used for loans. APY includes compounding and is used for savings. A 12% APR charged monthly equals about a 12.68% APY.' },
    ],
  },
  related: ['loan-comparison', 'loan', 'mortgage', 'auto-loan', 'credit-card-payoff', 'refinance'],
  examples: [
    { values: { amount: 20000, fees: 0, feeHandling: 'deducted', rate: 7, term: 5 * YEAR_S }, expect: { apr: 0.07 }, tolerance: 1e-9 },
    { values: { amount: 1000, fees: 50, feeHandling: 'deducted', rate: 0, term: 12 * MONTH_S }, expect: { apr: 0.0957705 }, tolerance: 0.00001 },
    { values: { amount: 20000, fees: 600, feeHandling: 'deducted', rate: 7, term: 5 * YEAR_S }, expect: { apr: 0.0828613, payment: 396.024 }, tolerance: 0.00001 },
    // Fees added to the loan: principal 20,600, payment 407.9047, receive 20,000; APR 8.24788%, finance charge 407.9047 x 60 - 20,000 = 4,474.28
    { values: { amount: 20000, fees: 600, feeHandling: 'financed', rate: 7, term: 5 * YEAR_S }, expect: { apr: 0.0824788, payment: 407.905, financeCharge: 4474.28 }, tolerance: 1e-4 },
    // 2-year term: payment 895.4516, APR 10.02680%
    { values: { amount: 20000, fees: 600, feeHandling: 'deducted', rate: 7, term: 2 * YEAR_S }, expect: { apr: 0.1002680, payment: 895.4516 }, tolerance: 1e-4 },
    // 600 / 20,000 = 3%; APR 8.28613% (solved by bisection) so gap = 8.28613 - 7 = 1.28613 points
    { values: { amount: 20000, fees: 600, feeHandling: 'deducted', rate: 7, term: 5 * YEAR_S }, expect: { feeShare: 0.03, aprGap: 1.28613 }, tolerance: 1e-4 },
  ],
});
