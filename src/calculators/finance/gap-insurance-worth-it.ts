import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { amortizedPayment, CURRENCY, money, monthIdx, pct } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'gap-insurance-worth-it',
  title: 'Gap Insurance Calculator: Months Underwater',
  category: 'finance',
  description: 'See how many months you owe more on your car loan than the car is worth, how big the gap gets, and what gap insurance costs next to that risk.',
  keywords: ['gap insurance calculator', 'do i need gap insurance', 'is gap insurance worth it', 'gap insurance cost vs benefit', 'car loan underwater months', 'upside down car loan calculator'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'price', label: 'Car value today', type: 'number', prefix: '$', default: 32000, min: 1, step: 500, info: 'What the car is worth at purchase, before any taxes and fees.' },
    { id: 'loan', label: 'Loan amount', type: 'number', prefix: '$', default: 34000, min: 1, step: 500, info: 'The amount you borrow, including any taxes and fees rolled in.' },
    { id: 'apr', label: 'Interest rate (APR)', type: 'number', suffix: '%', default: 7, min: 0, step: 0.05, info: 'The APR on the car loan.' },
    { id: 'term', label: 'Loan term', type: 'number', default: 72, min: 1, max: 120, step: 1, suffix: 'months', info: 'Length of the loan in months.' },
    { id: 'dep', label: 'Yearly depreciation', type: 'number', suffix: '%', default: 20, min: 0, max: 99, step: 1, info: 'Your own assumption for how much value the car loses each year. This is an input, not a market figure.' },
    { id: 'premium', label: 'Gap insurance premium', type: 'number', prefix: '$', default: 600, min: 0, step: 50, optional: true, placeholder: '0', info: 'One-off cost of gap cover, for example added to the loan or paid up front.' },
  ],
  outputs: [
    { id: 'months', label: 'Months you owe more than the car is worth', format: 'number', precision: 0, suffix: 'months', primary: true, info: 'Count of months where the loan balance is above the car value.' },
    { id: 'maxGap', label: 'Largest gap', format: 'currency', info: 'The biggest amount by which the balance exceeds the car value.' },
    { id: 'maxMonth', label: 'Month of the largest gap', format: 'number', precision: 0, info: 'The month in which the gap peaks.' },
    { id: 'payment', label: 'Monthly payment', format: 'currency', info: 'Standard amortised payment on the loan.' },
    { id: 'gapStart', label: 'Gap after month 1', format: 'currency', info: 'Balance minus car value after the first payment.' },
    { id: 'gapYear1', label: 'Gap after month 12', format: 'currency', info: 'Balance minus car value after one year.' },
    { id: 'share', label: 'Premium as a share of the largest gap', format: 'percent', precision: 2, info: 'Premium ÷ largest gap.' },
  ],
  compute: (v) => {
    const price = num(v.price);
    const loan = num(v.loan);
    const apr = num(v.apr);
    const n = num(v.term);
    const dep = num(v.dep);
    const premium = num(v.premium) ?? 0;
    if (price === null || loan === null || apr === null || n === null || dep === null) return { months: null };
    if (price <= 0 || loan <= 0 || apr < 0 || n < 1 || dep < 0 || dep >= 100 || premium < 0) return { months: null };
    const term = Math.round(n);
    const r = apr / 100 / 12;
    const payment = amortizedPayment(loan, apr, term);
    const keep = 1 - dep / 100;
    const gaps: number[] = [loan - price];
    let bal = loan;
    let months = 0;
    let maxGap = 0;
    let maxMonth = 0;
    for (let m = 1; m <= term; m++) {
      bal = m === term ? 0 : Math.max(0, bal * (1 + r) - payment);
      const g = bal - price * keep ** (m / 12);
      gaps.push(g);
      if (g > 0) months++;
      if (g > maxGap) {
        maxGap = g;
        maxMonth = m;
      }
    }
    const gapStart = gaps[1];
    const gapYear1 = term >= 12 ? gaps[12] : null;
    const share = maxGap > 0 ? premium / maxGap : 0;
    const idx = monthIdx(term);
    return {
      months,
      maxGap,
      maxMonth,
      payment,
      gapStart,
      gapYear1,
      share,
      tone: maxGap <= 0 ? 'good' : months > 24 ? 'bad' : 'warn',
      badge: maxGap <= 0 ? 'Never underwater' : `Gap peaks at ${money(maxGap, 0)}`,
      chart: {
        type: 'line',
        title: 'Gap between loan balance and car value',
        x: idx,
        xLabel: 'Months',
        yFormat: CURRENCY,
        series: [{ name: 'Balance minus value', values: idx.map((m) => +gaps[m].toFixed(2)) }],
      },
      steps: [
        `Payment = ${money(loan)} × i ÷ (1 − (1 + i)^−${term}), i = ${apr}% ÷ 12 → ${money(payment)}`,
        `Car value in month m = ${money(price)} × (1 − ${dep}%)^(m ÷ 12)`,
        `Gap = loan balance − car value; it is positive in ${months} of ${term} months`,
        maxGap > 0 ? `Largest gap ${money(maxGap)} in month ${maxMonth}; the ${money(premium)} premium is ${pct(share)} of it` : 'The balance is never above the car value, so a gap policy would not pay out on these numbers',
      ],
      note: maxGap > 0
        ? `On these numbers you owe more than the car is worth for ${months} months, and the gap peaks at ${money(maxGap)} in month ${maxMonth}. If the car were totalled then, a gap policy could cover that difference, subject to its terms (many exclude deductibles and some fees). Whether it is worth it depends on the real price, your deposit and how long you keep the loan.`
        : 'With these numbers the balance stays below the car value, so there is no gap to insure. A larger deposit or a slower depreciation assumption usually has this effect.',
    };
  },
  content: {
    formula: [
      'Payment = loan × i ÷ (1 − (1 + i)^−n), i = APR ÷ 12',
      'Balance after month m: B(m) = B(m−1) × (1 + i) − payment',
      'Car value after month m: V(m) = value × (1 − yearly depreciation)^(m ÷ 12)',
      'Gap(m) = B(m) − V(m); months underwater = count of months with Gap > 0',
      'Premium share = premium ÷ largest gap',
    ],
    body: [
      'Gap insurance is optional cover that pays the difference between what your car is worth and what you still owe if it is totalled or stolen. That difference only exists when the loan balance is above the car value, which is common early in a long loan, especially when taxes and fees were rolled in.',
      'This calculator walks the loan month by month. With the defaults, a $34,000 loan at 7% for 72 months has a payment of $579.67. The car is worth $32,000 and loses 20% a year, so after month 1 you owe $2,208.22 more than it is worth, after 12 months $3,674.30, and after 36 months $2,389.34.',
      'You are underwater for months 1 to 47, which is 47 months. The gap peaks at $3,887.51 in month 18. A $600 premium is 15.43% of that largest gap.',
      'Depreciation is your own assumption, not a market claim, and policy terms vary: some pay only up to a cap, and many exclude deductibles. Check your lender and insurer for the exact terms.',
    ],
    faq: [
      { q: 'How long am I underwater with the default numbers?', a: 'For 47 months, from month 1 to month 47. After that the car is worth more than the remaining balance.' },
      { q: 'How big does the gap get?', a: 'With the defaults the largest gap is $3,887.51, in month 18. After month 1 it is $2,208.22 and after month 12 it is $3,674.30.' },
      { q: 'Is a $600 gap premium worth it?', a: 'With the defaults the premium is 15.43% of the largest gap of $3,887.51. That ratio is a way to compare cost with exposure, not a verdict, since it depends on your own risk and policy terms.' },
      { q: 'What makes the gap bigger?', a: 'A larger loan compared with the car value, rolled-in taxes and fees, a small deposit, a long term, a high rate and fast depreciation.' },
      { q: 'What depreciation rate should I use?', a: 'Use your own estimate. The calculator treats it as an assumption and does not claim any market figure. Try several rates to see how the answer changes.' },
      { q: 'When might I not need gap insurance?', a: 'If the balance never goes above the car value, for example with a large deposit or a short loan, the gap is zero and the calculator says so.' },
    ],
    sources: [
      { label: 'Consumer Financial Protection Bureau: Auto loans', url: 'https://www.consumerfinance.gov/consumer-tools/auto-loans/' },
      { label: 'Federal Trade Commission: Vehicle financing add-ons', url: 'https://consumer.ftc.gov/articles/understanding-vehicle-financing' },
    ],
  },
  related: ['car-negative-equity-rollover', 'auto-loan', 'car-affordability', 'car-lease-vs-buy', 'ltv-ratio'],
  examples: [
    // payment 34000 at 7%/12 over 72 = 579.67; gap = balance - 32000 * 0.8^(m/12)
    // m=1 2208.22, m=12 3674.30, m=36 2389.34; positive months 1..47; max 3887.51 at month 18; 600 / 3887.51 = 0.1543
    { values: { price: 32000, loan: 34000, apr: 7, term: 72, dep: 20, premium: 600 }, expect: { payment: 579.67, gapStart: 2208.22, gapYear1: 3674.3, months: 47, maxGap: 3887.51, maxMonth: 18, share: 0.1543 }, tolerance: 0.0005 },
  ],
});
