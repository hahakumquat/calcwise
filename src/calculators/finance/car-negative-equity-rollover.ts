import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { amortizedPayment, money, moneyDonut, pct } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'car-negative-equity-rollover',
  title: 'Negative Equity Car Trade-In Calculator',
  category: 'finance',
  description: 'Owe more than your car is worth? See what rolling negative equity into a new car loan does to the amount financed, loan-to-value and monthly payment.',
  keywords: ['negative equity car loan', 'upside down car loan trade in', 'roll negative equity into new loan', 'underwater car trade in', 'owe more than car is worth', 'car loan to value rollover'],
  updated: '2026-12-11',
  popular: false,
  inputs: [
    { id: 'payoff', label: 'Loan payoff on current car', type: 'number', prefix: '$', default: 22000, min: 0, step: 500, info: 'The 10-day payoff amount from your lender, not just the balance on your statement.' },
    { id: 'trade', label: 'Trade-in value', type: 'number', prefix: '$', default: 17500, min: 0, step: 500, info: 'What the dealer will credit for your car.' },
    { id: 'price', label: 'New car price', type: 'number', prefix: '$', default: 30000, min: 0, step: 500, info: 'The price of the new car, including any tax and fees you are financing.' },
    { id: 'down', label: 'Cash down payment', type: 'number', prefix: '$', default: 2000, min: 0, step: 500, optional: true, placeholder: '0', info: 'Cash you pay up front on the new car.' },
    { id: 'apr', label: 'Interest rate (APR)', type: 'number', suffix: '%', default: 7, min: 0, step: 0.05, info: 'The APR on the new loan.' },
    { id: 'term', label: 'Loan term', type: 'number', default: 60, min: 1, step: 1, suffix: 'months', info: 'Length of the new loan in months.' },
  ],
  outputs: [
    { id: 'financed', label: 'Amount financed', format: 'currency', primary: true, info: 'New car price − down payment + negative equity.' },
    { id: 'negEquity', label: 'Negative equity rolled in', format: 'currency', info: 'Payoff minus trade-in value, or $0 if the car is worth more than the loan.' },
    { id: 'ltv', label: 'Loan-to-value', format: 'percent', precision: 2, info: 'Amount financed ÷ new car price. Above 100% means you owe more than the car costs.' },
    { id: 'payment', label: 'Monthly payment', format: 'currency', info: 'Payment on the amount financed, including the rolled-in debt.' },
    { id: 'paymentWithout', label: 'Payment without the rollover', format: 'currency', info: 'Payment if the negative equity were paid off separately.' },
    { id: 'extra', label: 'Extra per month from rollover', format: 'currency', info: 'The difference between the two payments.' },
    { id: 'interest', label: 'Total interest on new loan', format: 'currency', info: 'Payment × months − amount financed.' },
  ],
  compute: (v) => {
    const payoff = num(v.payoff);
    const trade = num(v.trade);
    const price = num(v.price);
    const down = num(v.down) ?? 0;
    const apr = num(v.apr);
    const n = num(v.term);
    if (payoff === null || trade === null || price === null || apr === null || n === null) return { financed: null };
    if (payoff < 0 || trade < 0 || price <= 0 || down < 0 || apr < 0 || n < 1) return { financed: null };
    if (down > price) return { financed: null, error: 'The down payment cannot be more than the new car price.' };
    const negEquity = Math.max(0, payoff - trade);
    const financed = price - down + negEquity;
    const base = price - down;
    const ltv = financed / price;
    const payment = amortizedPayment(financed, apr, n);
    const paymentWithout = amortizedPayment(base, apr, n);
    const extra = payment - paymentWithout;
    const interest = payment * n - financed;
    return {
      financed,
      negEquity,
      ltv,
      payment,
      paymentWithout,
      extra,
      interest,
      tone: ltv > 1.25 ? 'bad' : ltv > 1 ? 'warn' : 'good',
      badge: `${pct(ltv)} loan-to-value`,
      chart: moneyDonut('Amount financed', [{ label: 'New car (after down payment)', value: base }, { label: 'Negative equity', value: negEquity }], money(financed, 0), 'financed'),
      steps: [
        `Negative equity = ${money(payoff)} − ${money(trade)} = ${money(negEquity)}`,
        `Financed = ${money(price)} − ${money(down)} + ${money(negEquity)} = ${money(financed)}`,
        `Loan-to-value = ${money(financed)} ÷ ${money(price)} = ${pct(ltv)}`,
        `Payment = ${money(financed)} × i ÷ (1 − (1 + i)^−${n}), i = ${apr}% ÷ 12 → ${money(payment)}`,
        `Without the rollover the payment would be ${money(paymentWithout)}, so the rollover adds ${money(extra)} a month`,
      ],
      note: negEquity > 0
        ? `You start the new loan owing ${money(financed)} on a ${money(price)} car, so the debt is more than the car is worth and you are likely to be upside down for a while. Paying the ${money(negEquity)} gap in cash, or choosing a cheaper car, avoids carrying it. Some lenders cap loan-to-value, so approval is not guaranteed.`
        : 'Your trade-in covers the payoff, so there is no negative equity to roll over. Any extra equity is not credited here; enter it as a larger down payment.',
    };
  },
  content: {
    formula: [
      'Negative equity = max(0, loan payoff − trade-in value)',
      'Amount financed = new car price − down payment + negative equity',
      'Loan-to-value = amount financed ÷ new car price',
      'Payment = financed × i ÷ (1 − (1 + i)^−n), i = APR ÷ 12',
    ],
    body: [
      'You have negative equity, or are upside down, when you owe more on your car loan than the car is worth. If you trade it in, the dealer pays off your loan with the trade-in value, and the shortfall has to come from somewhere. Often it is added to the new loan, which is called rolling it over.',
      'The rolled-in amount is borrowed again with interest, over the new term, on a car that already loses value quickly. With the defaults, you owe $22,000 and the trade is worth $17,500, so $4,500 is rolled in. Financing $30,000 − $2,000 + $4,500 = $32,500 is 108.33% of the car price.',
      'The payment on $32,500 at 7% over 60 months is $643.54, against $554.43 on $28,000 with no rollover, which is $89.11 more every month.',
      'Ways to reduce it include paying the gap in cash, waiting to trade until you owe less, picking a cheaper car, or a shorter term. Ask for the exact payoff figure from your lender, and note that this calculator does not include tax, fees or a lender LTV limit.',
    ],
    faq: [
      { q: 'What does it mean to roll negative equity into a new loan?', a: 'The shortfall between what you owe and what the trade-in is worth is added to the new loan. With a $22,000 payoff and a $17,500 trade, $4,500 is added.' },
      { q: 'How much does rolling over negative equity cost per month?', a: 'With the defaults ($30,000 car, $2,000 down, 7% APR, 60 months) the payment is $643.54 instead of $554.43, which is $89.11 more each month.' },
      { q: 'What is loan-to-value and why does it matter?', a: 'It is the amount financed divided by the car price. With the defaults it is $32,500 ÷ $30,000 = 108.33%. Lenders often limit it, and above 100% you owe more than the new car costs.' },
      { q: 'How much interest do I pay in total?', a: 'On the default loan the total interest is about $6,112 over 60 months.' },
      { q: 'Is it better to pay the negative equity in cash?', a: 'Usually, if you can. It lowers the loan and the interest, and keeps you from starting upside down. Put it in the down payment field to see the effect.' },
      { q: 'What if my car is worth more than I owe?', a: 'Then there is no negative equity and the calculator rolls in $0. Add your positive equity to the down payment to see its effect.' },
    ],
    sources: [
      { label: 'Consumer Financial Protection Bureau: Auto loans', url: 'https://www.consumerfinance.gov/consumer-tools/auto-loans/' },
      { label: 'Federal Trade Commission: Vehicle leasing', url: 'https://consumer.ftc.gov/articles/vehicle-leasing' },
    ],
  },
  related: ['auto-loan', 'car-affordability', 'car-lease-vs-buy', 'trade-in-vs-private-sale', 'ltv-ratio'],
  examples: [
    // negEquity 22000 − 17500 = 4500; financed 30000 − 2000 + 4500 = 32500; LTV 32500/30000 = 1.083333
    // i = 0.07/12; payment(32500) = 643.54; payment(28000) = 554.43; extra 89.11
    { values: { payoff: 22000, trade: 17500, price: 30000, down: 2000, apr: 7, term: 60 }, expect: { negEquity: 4500, financed: 32500, ltv: 1.0833, payment: 643.54, paymentWithout: 554.43, extra: 89.11 }, tolerance: 0.0005 },
  ],
});
