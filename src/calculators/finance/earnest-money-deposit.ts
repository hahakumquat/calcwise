import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'earnest-money-deposit',
  title: 'Earnest Money Deposit Calculator',
  category: 'finance',
  description: 'See how much earnest money to offer, how much cash is still due at closing, and the total cash you need for the down payment and closing costs.',
  keywords: ['earnest money calculator', 'how much earnest money', 'is earnest money part of down payment', 'good faith deposit', 'cash to close calculator'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'price', label: 'Purchase price', type: 'number', prefix: '$', default: 400000, min: 1, step: 5000, info: 'The contract price of the home.' },
    { id: 'earnest', label: 'Earnest money', type: 'number', suffix: '%', default: 2, min: 0, max: 100, step: 0.25, info: 'Deposit as a percent of the price. Often 1 to 3 percent, but local custom varies.' },
    { id: 'down', label: 'Down payment', type: 'number', suffix: '%', default: 10, min: 0, max: 100, step: 0.5, info: 'Percent of the price you put down at closing.' },
    { id: 'closing', label: 'Closing costs', type: 'number', suffix: '%', default: 3, min: 0, max: 100, step: 0.25, info: 'Lender, title and other fees as a percent of the price.' },
  ],
  outputs: [
    { id: 'deposit', label: 'Earnest money deposit', format: 'currency', precision: 2, primary: true, info: 'Purchase price times the earnest money percent. You pay this when your offer is accepted.' },
    { id: 'due', label: 'Cash still due at closing', format: 'currency', precision: 2, info: 'Down payment plus closing costs, minus the deposit that is credited at closing.' },
    { id: 'total', label: 'Total cash needed', format: 'currency', precision: 2, info: 'Down payment plus closing costs. The deposit is part of this, not extra.' },
    { id: 'share', label: 'Deposit as share of down payment', format: 'percent', precision: 1, info: 'Earnest money divided by the down payment.' },
  ],
  compute: (v) => {
    const price = num(v.price);
    const e = num(v.earnest);
    const d = num(v.down);
    const c = num(v.closing);
    if (price === null || e === null || d === null || c === null) return { deposit: null };
    if (price <= 0 || e < 0 || e > 100 || d < 0 || d > 100 || c < 0 || c > 100) return { deposit: null };
    const deposit = price * e / 100;
    const down = price * d / 100;
    const closing = price * c / 100;
    const total = down + closing;
    const due = total - deposit;
    const share = down > 0 ? deposit / down : null;
    const over = deposit > total;
    return {
      deposit,
      due,
      total,
      share,
      tone: over ? 'warn' : 'ok',
      badge: over ? 'Deposit exceeds cash needed' : `${money(due, 2)} due at closing`,
      chart: {
        type: 'bar',
        title: 'Where your cash goes',
        categories: ['Earnest money', 'Down payment', 'Closing costs', 'Total cash needed'],
        series: [{ name: 'Cash', values: [deposit, down, closing, total] }],
        format: { format: 'currency', precision: 0 },
        highlight: 0,
      },
      steps: [
        `Earnest money = ${money(price, 0)} × ${+e.toFixed(3)}% = ${money(deposit, 2)}`,
        `Down payment = ${money(price, 0)} × ${+d.toFixed(3)}% = ${money(down, 2)}`,
        `Closing costs = ${money(price, 0)} × ${+c.toFixed(3)}% = ${money(closing, 2)}`,
        `Still due at closing = ${money(down, 2)} + ${money(closing, 2)} − ${money(deposit, 2)} = ${money(due, 2)}`,
      ],
      note: 'Earnest money is credited toward your purchase when the sale closes, so it is part of your down payment and closing costs, not an extra cost. Whether it is refundable depends on your contract. This is an estimate, not legal advice.',
    };
  },
  content: {
    formula: [
      'Earnest money = purchase price × earnest money %',
      'Down payment = purchase price × down payment %; closing costs = purchase price × closing cost %',
      'Total cash needed = down payment + closing costs',
      'Cash still due at closing = total cash needed − earnest money',
    ],
    body: [
      'Earnest money is a good faith deposit you put down when the seller accepts your offer. It shows you are serious. At closing it is credited toward what you owe, so it is a prepayment, not an additional cost.',
      'On a $400,000 home with 2% earnest money, 10% down and 3% closing costs, the deposit is $8,000, the down payment is $40,000 and closing costs are $12,000. You need $52,000 in total, and $44,000 is still due at closing after the deposit is credited. The deposit equals 20% of the down payment.',
      'Local custom and your contract set the real amount and rules. Use the closing costs estimator to refine the closing cost percent.',
    ],
    faq: [
      { q: 'Is earnest money refundable?', a: 'It depends on your contract and its contingencies, such as inspection, financing and appraisal. If you back out outside those protections you can lose the deposit. Read the contract and ask your agent.' },
      { q: 'Is earnest money part of the down payment?', a: 'Yes. It is credited at closing, so it counts toward your total cash needed. In the example, $8,000 of the $52,000 is already paid and $44,000 is still due at closing.' },
      { q: 'Who holds the earnest money?', a: 'Usually an escrow company, title company or the listing broker in a trust account, not the seller directly.' },
      { q: 'How much earnest money should I offer?', a: 'It is often 1 to 3 percent of the price, but local custom varies and it is not a rule. In a competitive market a larger deposit can strengthen an offer, but it also puts more at risk.' },
      { q: 'Does this include other costs like moving or repairs?', a: 'No. It covers the deposit, down payment and closing costs only, using the percents you enter.' },
    ],
    sources: [],
  },
  related: ['closing-costs-estimator', 'appraisal-gap-cash-needed', 'down-payment-savings'],
  examples: [
    {
      // 400000*0.02 = 8000; down 40000; closing 12000; total 52000; due 52000-8000 = 44000; share 8000/40000 = 0.2
      values: { price: 400000, earnest: 2, down: 10, closing: 3 },
      expect: { deposit: 8000, due: 44000, total: 52000, share: 0.2 },
      tolerance: 1e-6,
    },
    {
      // 250000: earnest 1% = 2500; down 5% = 12500; closing 4% = 10000; total 22500; due 20000; share 0.2
      values: { price: 250000, earnest: 1, down: 5, closing: 4 },
      expect: { deposit: 2500, due: 20000, total: 22500, share: 0.2 },
      tolerance: 1e-6,
    },
  ],
});
