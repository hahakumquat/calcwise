import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, moneyDonut, monthIdx } from '../../lib/helpers/finance';
import { amortizedPayment, money, MONTH_S, toMonths } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'auto-loan',
  title: 'Auto Loan Calculator',
  category: 'finance',
  description: 'Estimate your monthly car payment including sales tax, fees, down payment and trade-in value.',
  keywords: ['car loan', 'car payment', 'auto financing', 'vehicle loan', 'trade-in', 'car finance'],
  popular: true,
  inputs: [
    { id: 'price', label: 'Vehicle price', type: 'number', prefix: '$', default: 35000, min: 0, step: 500, info: 'The negotiated price of the vehicle before taxes, fees and any trade-in.' },
    { id: 'down', label: 'Down payment (cash)', type: 'number', prefix: '$', default: 5000, min: 0, optional: true, info: 'Cash you pay up front. Around 10%–20% of the price keeps the loan below the car\'s value.' },
    { id: 'tradeIn', label: 'Trade-in value', type: 'number', prefix: '$', min: 0, optional: true, placeholder: '0', info: 'What the dealer is giving you for your current car. Check online valuation tools to see if the offer is fair.' },
    { id: 'tradeOwed', label: 'Still owed on trade-in', type: 'number', prefix: '$', min: 0, optional: true, placeholder: '0', info: 'The payoff amount still owed on the car you are trading in. Your lender can give you an exact payoff quote.' },
    { id: 'taxRate', label: 'Sales tax rate', type: 'number', suffix: '%', default: 7, min: 0, step: 0.05, optional: true, info: 'Your combined state and local sales tax rate for vehicles, based on where you register the car.' },
    {
      id: 'taxTrade',
      info: 'Most states charge tax only on the price minus your trade-in; a few tax the full price.',
      label: 'Sales tax applies to',
      type: 'select',
      default: 'net',
      options: [
        { value: 'net', label: 'Price minus trade-in (most states)' },
        { value: 'full', label: 'Full price' },
      ],
    },
    { id: 'fees', label: 'Title, registration & dealer fees', type: 'number', prefix: '$', default: 800, min: 0, optional: true, help: 'Assumed to be financed.', info: 'Title, registration, documentation and other dealer fees. They are usually a few hundred to a couple of thousand dollars.' },
    { id: 'rate', label: 'Interest rate (APR)', type: 'number', suffix: '%', default: 6.9, min: 0, step: 0.05, info: 'The APR on the auto loan. Get pre-approved by a bank or credit union to compare with the dealer\'s offer.' },
    { id: 'term', label: 'Loan term', type: 'number', unit: 'time', units: ['mo', 'yr'], defaultUnit: 'mo', default: 60, min: 0, info: 'How long you have to repay. 36–72 months is common; longer terms lower the payment but cost more interest.' },
  ],
  outputs: [
    { id: 'payment', label: 'Monthly payment', format: 'currency', primary: true, info: 'Your fixed monthly loan payment for the amount financed.' },
    { id: 'loanAmount', label: 'Amount financed', format: 'currency', info: 'The amount you borrow after adding tax and fees and subtracting your down payment and trade-in equity.' },
    { id: 'termCompare', label: 'Same loan at 48, 60, 72 and 84 months', format: 'text', info: 'Monthly payment and total interest for the same amount financed and rate over four common terms.' },
    { id: 'salesTax', label: 'Sales tax', format: 'currency', info: 'Sales tax on the purchase, which is added to what you finance.' },
    { id: 'totalInterest', label: 'Total interest', format: 'currency', info: 'Interest paid over the whole loan on top of the amount financed.' },
    { id: 'totalCost', label: 'Total cost of the car', format: 'currency', help: 'Payments + down payment + trade-in equity used.', info: 'Everything the car costs you: all loan payments plus your down payment and the trade-in equity you used.' },
  ],
  compute: (v) => {
    const price = num(v.price);
    const rate = num(v.rate);
    const termS = num(v.term);
    if (price === null || rate === null || termS === null || price <= 0 || rate < 0) return { payment: null };
    const n = toMonths(termS);
    if (n <= 0) return { payment: null, error: 'Enter a loan term of at least one month.' };
    const down = num(v.down) ?? 0;
    const tradeIn = num(v.tradeIn) ?? 0;
    const owed = num(v.tradeOwed) ?? 0;
    const fees = num(v.fees) ?? 0;
    const taxRate = (num(v.taxRate) ?? 0) / 100;
    const taxable = v.taxTrade === 'full' ? price : Math.max(0, price - tradeIn);
    const salesTax = taxable * taxRate;
    const equity = tradeIn - owed; // negative = rolled-over negative equity
    const loanAmount = price + salesTax + fees - down - equity;
    if (loanAmount <= 0) return { chart: moneyDonut('Total cost breakdown', [{ label: 'Vehicle price', value: price }, { label: 'Sales tax', value: salesTax }, { label: 'Fees', value: fees }]), payment: 0, loanAmount: 0, salesTax, totalInterest: 0, totalCost: price + salesTax + fees, note: 'Your down payment and trade-in cover the whole purchase — no loan needed.' };
    const payment = amortizedPayment(loanAmount, rate, n);
    const totalInterest = payment * n - loanAmount;
    const r = rate / 100 / 12;
    const idx = monthIdx(n);
    const bal = idx.map((m) => Math.max(0, r === 0 ? loanAmount - payment * m : loanAmount * (1 + r) ** m - (payment * ((1 + r) ** m - 1)) / r));
    const termCompare = [48, 60, 72, 84]
      .map((t) => {
        const pay = amortizedPayment(loanAmount, rate, t);
        return `${t} mo: ${money(pay)}/mo, ${money(pay * t - loanAmount)} interest`;
      })
      .join(' · ');
    return {
      payment,
      termCompare,
      loanAmount,
      salesTax,
      totalInterest,
      totalCost: payment * n + down + equity,
      chart: [moneyDonut('Total cost breakdown', [{ label: 'Vehicle price', value: price }, { label: 'Sales tax', value: salesTax }, { label: 'Fees', value: fees }, { label: 'Interest', value: totalInterest }]), { type: 'line', title: 'Loan balance', x: idx, xLabel: 'Months', yFormat: CURRENCY, series: [{ name: 'Balance', values: bal }] }],
      steps: [
        `Sales tax = ${money(taxable)} × ${+(taxRate * 100).toFixed(4)}% = ${money(salesTax)}`,
        `Financed = ${money(price)} + ${money(salesTax)} tax + ${money(fees)} fees − ${money(down)} down − ${money(equity)} trade-in equity = ${money(loanAmount)}`,
        `Payment = L·r ÷ (1 − (1 + r)^−n) with r = ${rate}% ÷ 12, n = ${n} → ${money(payment)}`,
      ],
      note:
        equity < 0
          ? `${money(-equity)} of negative equity from your trade-in is being rolled into this loan.`
          : `Over ${n} months you pay ${money(totalInterest)} in interest.`,
    };
  },
  content: {
    formula: [
      'Amount financed = price + sales tax + fees − down payment − (trade-in − amount owed)',
      'Payment = L · r ÷ (1 − (1 + r)^−n), r = APR ÷ 12',
    ],
    sections: [
      {
        heading: 'Worked example: a $30,000 car with a trade-in',
        paragraphs: [
          'Say the car costs $30,000, you put $3,000 down, and the dealer gives you $8,000 for a trade-in on which you still owe $2,000. Sales tax is 6% on the price minus the trade-in, fees are $600, and the loan is 7.5% APR over 60 months.',
          'Tax is ($30,000 − $8,000) × 6% = $1,320. Your trade-in equity is $8,000 − $2,000 = $6,000. The amount financed is $30,000 + $1,320 + $600 − $3,000 − $6,000 = $22,920. The payment is $459.27 a month, total interest is $4,636.19, and the whole car costs $36,556.19 including your down payment and trade-in equity.',
        ],
      },
    ],
    body: [
      'A car payment depends on how much you finance, not just on the sticker price. Sales tax, title and registration fees and dealer documentation fees are usually added to the loan, while your cash down payment and any trade-in equity are subtracted.',
      'Most U.S. states charge sales tax only on the difference between the new car\'s price and your trade-in, which makes trading in at the dealer worth more than its face value. A few states — including California, Michigan and Virginia — tax the full price; choose "Full price" if that applies to you.',
      'If you owe more on your current car than it is worth, the shortfall (negative equity) is typically rolled into the new loan. That raises the payment and means you start the new loan underwater, so it is worth paying down or waiting if you can.',
      'Longer terms like 72 or 84 months lower the payment but raise total interest and keep you owing more than the car is worth for longer. Compare the total cost line, not just the monthly figure.',
      'Next step: get a pre-approved rate from a bank or credit union so you can compare it with the dealer\'s offer, then check that the payment fits your budget in the car affordability calculator. If you are weighing your current car against a new one, the keep-vs-replace calculator covers that. Both are linked under Related calculators below.',
    ],
    faq: [
      { q: 'How much should I put down on a car?', a: 'Around 20% on a new car (10% on used) is a common target. It keeps the loan below the car\'s value as it depreciates and lowers both the payment and total interest.' },
      { q: 'Is the dealer\'s rate the same as APR?', a: 'Usually the quoted auto rate is the APR. If the lender adds separate loan fees, the true APR is higher; use the APR calculator to check.' },
      { q: 'Why does a longer loan cost more interest?', a: 'You borrow the money for more months, so interest has longer to build on the balance you still owe. On a $33,250 loan at 6.9% APR, 48 months costs $4,894 in interest and 84 months costs $8,767, even though the 84-month payment is about $294 a month lower. Compare the term table above, and see the car affordability and keep-vs-replace calculators before you stretch a term to fit a payment.' },
      { q: 'What credit score do I need for the best rate?', a: 'Lenders typically reserve their lowest rates for scores above about 720. Getting pre-approved by a bank or credit union before visiting the dealer gives you a rate to compare against.' },
      { q: 'How much does negative equity add to my payment?', a: 'It is added straight to the amount financed. In the $30,000 example above, if you owed $12,000 on a trade-in worth $8,000 instead of $2,000, equity would be −$4,000 instead of +$6,000. The loan would grow from $22,920 to $32,920 and the payment from $459.27 to $659.65 a month, about $200 more, at 7.5% over 60 months.' },
      { q: 'How much does the loan term change the payment and interest?', a: 'On the $22,920 loan at 7.5%, 48 months is $554.18 a month with $3,680.66 of interest, 60 months is $459.27 with $4,636.19, and 72 months is $396.29 with $5,612.83. Going from 48 to 72 months lowers the payment by about $158 but adds about $1,932 of interest.' },
      { q: 'Does the trade-in lower my sales tax?', a: 'Only if you choose "Price minus trade-in". In the $30,000 example the $8,000 trade-in cuts the taxable amount to $22,000, so tax at 6% is $1,320 instead of $1,800 on the full price, a difference of $480. In a state that taxes the full price, choose "Full price" and that saving disappears.' },
    ],
  },
  related: ['loan', 'apr', 'sales-tax', 'take-home-pay', 'car-affordability', 'keep-vs-replace-car'],
  examples: [
    {
      values: { price: 35000, down: 5000, tradeIn: null, tradeOwed: null, taxRate: 7, taxTrade: 'net', fees: 800, rate: 6.9, term: 60 * MONTH_S },
      expect: { salesTax: 2450, loanAmount: 33250, payment: 656.8222, termCompare: '48 mo: $794.67/mo, $4,894.20 interest · 60 mo: $656.82/mo, $6,159.33 interest · 72 mo: $565.28/mo, $7,450.46 interest · 84 mo: $500.21/mo, $8,767.45 interest' },
      tolerance: 0.00001,
    },
    {
      values: { price: 30000, down: 0, tradeIn: 10000, tradeOwed: 4000, taxRate: 5, taxTrade: 'net', fees: 0, rate: 0, term: 48 * MONTH_S },
      expect: { salesTax: 1000, loanAmount: 25000, payment: 520.8333333 },
      tolerance: 0.00001,
    },
    // Worked example: tax (30000-8000)*6% = 1320; equity 8000-2000 = 6000; L = 30000+1320+600-3000-6000 = 22920;
    // payment at 7.5%/60 = 459.27, interest 459.27*60-22920 = 4636.19, total cost = payments + 3000 + 6000 = 36556.19. Checked with Python.
    {
      values: { price: 30000, down: 3000, tradeIn: 8000, tradeOwed: 2000, taxRate: 6, taxTrade: 'net', fees: 600, rate: 7.5, term: 60 * MONTH_S },
      expect: { salesTax: 1320, loanAmount: 22920, payment: 459.27, totalInterest: 4636.19, totalCost: 36556.19 },
      tolerance: 0.01,
    },
  ],
});
