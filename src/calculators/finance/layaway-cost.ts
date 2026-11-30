import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'layaway-cost',
  title: 'Layaway Cost and Refund Calculator',
  category: 'finance',
  description: 'Work out the weekly layaway payment, the fee as a share of the price, and how much you would get back if you cancel partway through the plan.',
  keywords: ['layaway calculator', 'layaway payment calculator', 'layaway cancellation refund', 'layaway fee', 'layaway weekly payment', 'pay over time layaway'],
  updated: '2026-11-30',
  inputs: [
    { id: 'price', label: 'Item price', type: 'number', prefix: '$', default: 240, min: 0, step: 1, info: 'The price of the item you are putting on layaway.' },
    { id: 'depositPct', label: 'Deposit', type: 'number', suffix: '%', default: 20, min: 0, max: 100, step: 1, info: 'The share of the price you pay up front. Many stores ask for 10 to 25 percent; check yours.' },
    { id: 'fee', label: 'Service fee', type: 'number', prefix: '$', default: 5, min: 0, step: 1, info: 'A one-off fee to open the plan. Use 0 if there is none.' },
    { id: 'weeks', label: 'Weeks to pay', type: 'number', default: 10, min: 1, max: 104, step: 1, info: 'The number of weekly payments after the deposit.' },
    { id: 'cancelFee', label: 'Cancellation fee', type: 'number', prefix: '$', default: 10, min: 0, step: 1, info: 'What the store keeps if you cancel. Use 0 if there is none.' },
    { id: 'weeksPaid', label: 'Weeks paid before cancelling', type: 'number', default: 5, min: 0, max: 104, step: 1, info: 'How many weekly payments you would have made before cancelling. Used only for the refund figure.' },
  ],
  outputs: [
    { id: 'weekly', label: 'Weekly payment', format: 'currency', primary: true, info: '(Price − deposit + service fee) ÷ weeks.' },
    { id: 'deposit', label: 'Deposit', format: 'currency', info: 'Price × deposit percent.' },
    { id: 'total', label: 'Total you pay', format: 'currency', info: 'Deposit plus all weekly payments. This is the price plus the service fee.' },
    { id: 'feePct', label: 'Fee as % of the price', format: 'percent', precision: 2, info: 'Service fee ÷ price.' },
    { id: 'avgPrepaid', label: 'Average money the store holds', format: 'currency', info: 'Deposit + weekly payment × (weeks − 1) ÷ 2. The average amount you have paid before you get the item.' },
    { id: 'paidSoFar', label: 'Paid by the cancel week', format: 'currency', info: 'Deposit + weekly payment × weeks paid.' },
    { id: 'refund', label: 'Refund if you cancel', format: 'currency', info: 'Paid so far minus the cancellation fee, never below 0. Check the store\'s own terms, because some keep more.' },
  ],
  compute: (v) => {
    const price = num(v.price), pct = num(v.depositPct), fee = num(v.fee) ?? 0, weeks = num(v.weeks), cancelFee = num(v.cancelFee) ?? 0, weeksPaid = num(v.weeksPaid) ?? 0;
    if (price === null || pct === null || weeks === null) return { weekly: null };
    if (price <= 0) return { weekly: null, error: 'The item price must be more than 0.' };
    if (weeks < 1) return { weekly: null, error: 'Weeks to pay must be at least 1.' };
    if (pct < 0 || pct > 100 || fee < 0 || cancelFee < 0 || weeksPaid < 0) return { weekly: null, error: 'Amounts cannot be negative, and the deposit cannot be over 100%.' };
    if (weeksPaid > weeks) return { weekly: null, error: 'Weeks paid before cancelling cannot be more than the weeks to pay.' };
    const deposit = price * (pct / 100);
    const financed = price - deposit + fee;
    const weekly = financed / weeks;
    const total = deposit + financed;
    const feePct = fee / price;
    const avgPrepaid = deposit + (weekly * (weeks - 1)) / 2;
    const paidSoFar = deposit + weekly * weeksPaid;
    const refund = Math.max(0, paidSoFar - cancelFee);
    const w = Math.round(weeks);
    const xs: number[] = [];
    const paid: number[] = [];
    for (let k = 0; k <= w; k++) { xs.push(k); paid.push(deposit + weekly * k); }
    return {
      weekly,
      deposit,
      total,
      feePct,
      avgPrepaid,
      paidSoFar,
      refund,
      tone: feePct <= 0.05 ? 'ok' : 'warn',
      badge: `Fee is ${fmt(feePct * 100, 1)}% of the price`,
      note: `You pay $${fmt(deposit)} now, then $${fmt(weekly)} a week for ${fmt(weeks, 0)} weeks, $${fmt(total)} in all. The store holds about $${fmt(avgPrepaid)} of your money on average before you get the item. Cancelling after ${fmt(weeksPaid, 0)} weeks would return $${fmt(refund)} if the fee above is all they keep.`,
      chart: {
        type: 'line' as const,
        title: 'What you have paid, week by week',
        x: xs,
        xLabel: 'Week',
        yFormat: { format: 'currency' as const },
        series: [{ name: 'Paid so far', values: paid }],
      },
      steps: [
        `Deposit = $${fmt(price)} × ${fmt(pct, 0)}% = $${fmt(deposit)}`,
        `To pay in instalments = $${fmt(price)} − $${fmt(deposit)} + $${fmt(fee)} = $${fmt(financed)}`,
        `Weekly = $${fmt(financed)} ÷ ${fmt(weeks, 0)} = $${fmt(weekly)}`,
        `Paid after ${fmt(weeksPaid, 0)} weeks = $${fmt(deposit)} + $${fmt(weekly)} × ${fmt(weeksPaid, 0)} = $${fmt(paidSoFar)}`,
        `Refund = $${fmt(paidSoFar)} − $${fmt(cancelFee)} = $${fmt(refund)}`,
      ],
    };
  },
  content: {
    formula: [
      'Deposit = price × deposit %',
      'Weekly payment = (price − deposit + service fee) ÷ weeks',
      'Average money held = deposit + weekly payment × (weeks − 1) ÷ 2',
      'Refund = max(0, deposit + weekly × weeks paid − cancellation fee)',
    ],
    body: [
      'Layaway is a pay-first plan. You put down a deposit, pay a set amount each week and take the item home only after the last payment. Because you get nothing until the end, the store is holding your money in the meantime, and there is no interest to compare with a loan.',
      'This calculator turns the deposit, service fee and number of weeks into a weekly payment, and shows the fee as a share of the price so you can see what the plan costs. It also shows the average amount the store holds before you get the item, and what you would get back if you cancelled after a number of weeks you choose.',
      'Stores set their own deposits, fees and cancellation rules, and some keep more than a flat fee. Read the plan terms before you pay. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How is the weekly layaway payment worked out?', a: 'Take the price, subtract the deposit and add the service fee, then divide by the weeks. For a $240 item with a 20% deposit ($48), a $5 fee and 10 weeks, that is $197 ÷ 10 = $19.70 a week.' },
      { q: 'How much does layaway cost in total?', a: 'The price plus the service fee. In the example you pay $48 + $197 = $245, and the $5 fee is 2.08% of the price.' },
      { q: 'How much do I get back if I cancel?', a: 'What you have paid minus the cancellation fee. After 5 weeks in the example you have paid $48 + $19.70 × 5 = $146.50, so with a $10 fee the refund is $136.50. Check the store\'s terms, because some do not refund in cash.' },
      { q: 'When do I get the item?', a: 'Layaway is a pay-first plan, so the item is yours only after the last payment. The store holds it until then.' },
    ],
  },
  related: ['bnpl-true-cost', 'lump-sum-vs-payments', 'black-friday-deal-check', 'holiday-savings-plan'],
  examples: [
    // deposit 240 × 0.20 = 48; financed 240 − 48 + 5 = 197; weekly 19.70; total 245; feePct 5/240 = 0.020833
    // avg prepaid 48 + 19.70 × 9 / 2 = 136.65; paid so far 48 + 19.70 × 5 = 146.50; refund 146.50 − 10 = 136.50
    { values: { price: 240, depositPct: 20, fee: 5, weeks: 10, cancelFee: 10, weeksPaid: 5 }, expect: { deposit: 48, weekly: 19.7, total: 245, avgPrepaid: 136.65, paidSoFar: 146.5, refund: 136.5 }, tolerance: 0.01 },
    { values: { price: 240, depositPct: 20, fee: 5, weeks: 10, cancelFee: 10, weeksPaid: 5 }, expect: { feePct: 0.020833 }, tolerance: 1e-5 },
  ],
});
