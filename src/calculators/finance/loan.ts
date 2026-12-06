import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'loan',
  title: 'Loan Calculator',
  category: 'finance',
  description: 'Work out the monthly payment, total interest and total cost of a fixed-rate loan.',
  keywords: ['monthly payment', 'amortization', 'personal loan', 'car loan'],
  popular: true,
  inputs: [
    { id: 'principal', label: 'Loan amount', type: 'number', prefix: '$', default: 25000, min: 0, info: 'The amount you borrow, before interest. Leave out any down payment or trade-in.' },
    { id: 'rate', label: 'Annual interest rate', type: 'number', suffix: '%', default: 7.5, min: 0, step: 0.05, info: 'The yearly interest rate on the loan (not the APR). It is divided by 12 to get the monthly rate.' },
    { id: 'term', label: 'Loan term', type: 'number', unit: 'time', units: ['mo', 'yr'], defaultUnit: 'yr', default: 5, info: 'How long you have to repay the loan. Car loans are typically 3–7 years; personal loans 1–5.' },
    { id: 'extra', label: 'Extra per month', type: 'number', prefix: '$', default: 0, min: 0, info: 'Optional. An extra amount you add to every monthly payment, all of it going to principal. Leave at 0 to see the plain schedule.' },
  ],
  outputs: [
    { id: 'payment', label: 'Monthly payment', format: 'currency', primary: true, info: 'The fixed amount you pay every month. Each payment covers that month’s interest plus some principal.' },
    { id: 'interest', label: 'Total interest', format: 'currency', info: 'Everything you pay on top of the amount borrowed over the whole term — the true cost of the loan.' },
    { id: 'total', label: 'Total of all payments', format: 'currency', info: 'Loan amount plus total interest: the sum of every monthly payment.' },
    { id: 'interestShare', label: 'Interest share of total paid', format: 'percent', precision: 2, info: 'Total interest ÷ total of all payments, from the plain schedule with no extra payments. Blank when the loan amount is 0.' },
    { id: 'costPerDollar', label: 'Cost per $1 borrowed', format: 'currency', precision: 4, info: 'Total of all payments ÷ amount borrowed, from the plain schedule. 1.20 means every $1 borrowed costs $1.20. Blank when the loan amount is 0.' },
    { id: 'months', label: 'Number of payments', format: 'integer', info: 'The loan term expressed in monthly payments.' },
    { id: 'payoffMonths', label: 'Payments with extra', format: 'integer', info: 'How many monthly payments it takes to clear the loan when you add the extra amount. The last payment is smaller. Equals the term when extra is 0.' },
    { id: 'interestSaved', label: 'Interest saved', format: 'currency', info: 'Approximate interest you avoid by paying extra, to within about one payment. 0 when extra is 0.' },
    { id: 'monthsSaved', label: 'Months saved', format: 'integer', info: 'Whole payments removed from the schedule by paying extra. 0 when extra is 0.' },
  ],
  compute: (v) => {
    const P = num(v.principal);
    const rate = num(v.rate);
    const termS = num(v.term);
    if (P === null || rate === null || !termS) return { payment: null };
    const n = Math.round(termS / 2629746); // seconds → months
    if (n <= 0) return { payment: null };
    const r = rate / 100 / 12;
    const payment = r === 0 ? P / n : (P * r) / (1 - (1 + r) ** -n);
    const total = payment * n;
    // Extra payments: payment M' = M + extra, payoff time n' = -ln(1 - r·P/M') / ln(1 + r)
    // (or P / M' when r = 0). Interest uses the exact n', so it is approximate to within a payment.
    const extra = Math.max(0, num(v.extra) ?? 0);
    let payoffMonths = n;
    let interestSaved = 0;
    if (extra > 0 && P > 0) {
      const pay2 = payment + extra;
      const n2 = r === 0 ? P / pay2 : -Math.log(1 - (r * P) / pay2) / Math.log(1 + r);
      payoffMonths = Math.min(n, Math.ceil(n2 - 1e-9));
      interestSaved = total - P - (pay2 * n2 - P);
    }
    const monthsSaved = n - payoffMonths;
    // Year-by-year balance and cumulative split for the chart.
    const years: number[] = [0];
    const balance: number[] = [P];
    const paidPrincipal: number[] = [0];
    const paidInterest: number[] = [0];
    let bal = P;
    let pi = 0;
    let ii = 0;
    for (let m = 1; m <= n; m++) {
      const int = bal * r;
      const prin = Math.min(bal, payment - int);
      bal -= prin;
      pi += prin;
      ii += int;
      if (m % 12 === 0 || m === n) {
        years.push(+(m / 12).toFixed(2));
        balance.push(Math.max(0, bal));
        paidPrincipal.push(pi);
        paidInterest.push(ii);
      }
    }
    return {
      chart: [
        { type: 'donut', title: 'Where your money goes', format: { format: 'currency' }, slices: [{ label: 'Principal', value: P }, { label: 'Interest', value: total - P }], centerValue: `${Math.round(((total - P) / total) * 100)}%`, centerLabel: 'is interest' },
        { type: 'area', title: 'Paid off over time', x: years, xLabel: 'Years', yFormat: { format: 'currency' }, stacked: true, series: [{ name: 'Principal paid', values: paidPrincipal }, { name: 'Interest paid', values: paidInterest }] },
        { type: 'line', title: 'Remaining balance', x: years, xLabel: 'Years', yFormat: { format: 'currency' }, series: [{ name: 'Balance', values: balance }] },
      ],
      payment,
      total,
      interest: total - P,
      interestShare: P > 0 ? (total - P) / total : undefined,
      costPerDollar: P > 0 ? total / P : undefined,
      months: n,
      payoffMonths,
      interestSaved,
      monthsSaved,
      steps: [`Monthly rate r = ${rate}% ÷ 12 = ${(r * 100).toFixed(4)}%`, `Payment = P·r ÷ (1 − (1 + r)^−n) with n = ${n}`],
    };
  },
  content: {
    formula: ['M = P · r ÷ (1 − (1 + r)^−n)', 'r = annual rate ÷ 12, n = number of monthly payments'],
    body: [
      'Most consumer loans — car loans, personal loans and mortgages — are amortizing: every monthly payment is the same, but early payments are mostly interest and later ones are mostly principal.',
      'Shortening the term raises the monthly payment but can cut total interest dramatically, because you owe interest on a smaller balance for less time.',
      'Short versus long terms: on $20,000 at 8%, a 60-month loan costs about $405.53 a month and $4,331.67 in interest. Stretching it to 84 months lowers the payment but adds interest, because the balance stays high for longer. Use the extra-per-month box to see how much a small top-up saves: $100 more a month on the 60-month loan clears it in 47 payments and saves roughly $1,036 in interest. The saving is approximate, to within about one payment, because the last payment is smaller.',
      'Worked example with the default inputs: $25,000 at 7.5% for 5 years. The monthly rate is 0.075 ÷ 12 = 0.625% and n = 60, so the payment is $500.95. In the first month, interest is $25,000 × 0.625% = $156.25 and only $344.70 reduces the balance. After 12 payments you still owe $20,718.42, having repaid $4,281.58 of principal. Over the whole loan you pay $30,056.92, of which $5,056.92 is interest.',
      'Next step: to see which of two offers costs less, use the loan comparison calculator. To check an offer\'s true cost with fees included, use the APR calculator, and to find what loan a given payment buys, use the loan amount from payment calculator.',
    ],
    faq: [
      { q: 'Why is so much of my early payment interest?', a: 'Interest is charged on the outstanding balance, which is largest at the start. As the balance shrinks, the interest part of each payment shrinks and more goes to principal.' },
      { q: 'What does interest share and cost per $1 mean?', a: 'Interest share is the part of everything you pay that is interest, and cost per $1 is total paid ÷ amount borrowed. A $25,000 loan at 7.5% over 5 years costs $30,056.92 in total, so 16.82% of it is interest and every $1 borrowed costs about $1.20. Both come from the plain schedule, without extra payments.' },
      { q: 'What do the default inputs give?', a: 'A $25,000 loan at 7.5% over 5 years has a payment of $500.95 a month. The first payment is $156.25 interest and $344.70 principal, and after one year you still owe $20,718.42.' },
      { q: 'How much does a shorter term save on $25,000 at 7.5%?', a: 'A 36-month loan costs $777.66 a month and $2,995.60 in interest. The 60-month loan costs $500.95 a month and $5,056.92 in interest. Shortening the term by two years raises the payment by $276.71 but saves $2,061.32 in interest.' },
      { q: 'Does this include fees or insurance?', a: 'No. Origination fees, insurance and taxes are extra. Compare loans using the APR, which folds required fees into the rate.' },
      { q: 'What is the difference between the interest rate and the APR?', a: 'The interest rate is the yearly cost of borrowing the money, and it is the number this calculator uses. The APR adds required fees to that rate, so it is usually a little higher. Compare offers by APR, then enter the plain rate here to see the payment. The APR calculator can work the APR out for you.' },
      { q: 'Should I pay extra on a loan?', a: 'Usually it saves interest, as long as the loan has no prepayment penalty and you are not carrying higher-rate debt. On $20,000 at 8% over 60 months, adding $100 a month finishes the loan in 47 payments (13 fewer) and saves about $1,036 in interest. Check how your lender applies extra money, and see the Rule of 78 payoff calculator if your loan uses that method.' },
      { q: 'Why does a longer term cost more interest?', a: 'Interest is charged on the balance you still owe, so a longer term leaves more principal outstanding for more months. The monthly payment falls, but total interest rises. At 8% on $20,000, 60 months costs $4,331.67 in interest, while 84 months costs about $6,185.' },
    ],
  },
  related: ['loan-comparison', 'apr', 'loan-amount-from-payment', 'mortgage', 'compound-interest', 'student-loan-payoff', 'student-loan-accrual', 'rule-of-78-payoff'],
  examples: [{ values: { principal: 10000, rate: 6, term: 60 * 2629746 }, expect: { payment: 193.328 }, tolerance: 0.01 },
    // 25,000 at 7.5% over 60 months: payment 500.95, total 30,056.92, interest 5,056.92; share 5,056.92 / 30,056.92 = 16.82%; per dollar 1.2023.
    { values: { principal: 25000, rate: 7.5, term: 60 * 2629746 }, expect: { payment: 500.95, interest: 5056.92, total: 30056.92, interestShare: 0.1682, costPerDollar: 1.2023 }, tolerance: 0.01 },
    // 10,000 at 6% over 36 months: payment 304.22, interest 951.90, share 8.69%, per dollar 1.0952.
    { values: { principal: 10000, rate: 6, term: 36 * 2629746 }, expect: { payment: 304.22, interest: 951.9, interestShare: 0.0869, costPerDollar: 1.0952 }, tolerance: 0.01 },
    // 20,000 at 8% over 60 months: M = 405.5279, interest = 405.5279*60 - 20,000 = 4,331.67.
    // Extra 100: M' = 505.5279, n' = 46.0809 (47 payments), interest = M'*n' - P = 3,295.18,
    // saved = 4,331.67 - 3,295.18 = 1,036.49; months saved = 60 - 47 = 13 (checked with a month-by-month loop: 47 payments, 1,036.37 saved with the smaller last payment).
    { values: { principal: 20000, rate: 8, term: 60 * 2629746, extra: 100 }, expect: { payment: 405.5278857682771, payoffMonths: 47, interestSaved: 1036.4943268115821, monthsSaved: 13 } },
    // 25,000 at 7.5% over 36 months: r = 0.00625; 25,000 x r / (1 - 1.00625^-36) = 777.66; interest 777.6555 x 36 - 25,000 = 2,995.60
    { values: { principal: 25000, rate: 7.5, term: 36 * 2629746 }, expect: { payment: 777.66, interest: 2995.6 }, tolerance: 0.01 },
    // Defaults plus 100 extra: M' = 600.9487; n' = -ln(1 - 0.00625 x 25,000 / 600.9487) / ln(1.00625) = 48.328 -> 49 payments; saved = 5,056.92 - (600.9487 x 48.3284 - 25,000) = 1,014.02; months saved 60 - 49 = 11
    { values: { principal: 25000, rate: 7.5, term: 60 * 2629746, extra: 100 }, expect: { payoffMonths: 49, interestSaved: 1014.02, monthsSaved: 11 }, tolerance: 0.01 },
    { values: { principal: 10000, rate: 6, term: 60 * 2629746, extra: 0 }, expect: { payoffMonths: 60, interestSaved: 0, monthsSaved: 0 } },
  ],
});
