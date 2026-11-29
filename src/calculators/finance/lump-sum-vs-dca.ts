import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'lump-sum-vs-dca',
  title: 'Lump Sum vs Spreading It In Calculator',
  category: 'finance',
  description: 'Invest a bonus all at once or spread it over several months? Compare the two under an assumed steady return and see what waiting costs or saves.',
  keywords: ['lump sum vs dollar cost averaging', 'invest all at once or monthly', 'lump sum investing', 'invest a bonus', 'spread investment over months'],
  inputs: [
    { id: 'amount', label: 'Amount to invest', type: 'number', prefix: '$', default: 12000, min: 0, step: 500, info: 'The lump sum you have available, such as a bonus or inheritance.' },
    { id: 'months', label: 'Months to spread it over', type: 'number', suffix: 'months', default: 12, min: 1, max: 60, step: 1, info: 'You invest an equal slice at the start of each of these months.' },
    { id: 'annual', label: 'Assumed yearly return', type: 'number', suffix: '%', default: 7, min: -50, max: 50, step: 0.5, info: 'An assumption, not a forecast. Real returns are uneven and can be negative in any month.' },
    { id: 'cash', label: 'Yearly return on cash waiting', type: 'number', suffix: '%', default: 0, min: 0, max: 20, step: 0.25, optional: true, info: 'Interest earned on the part not yet invested, such as a savings account. Leave at 0 to ignore it.' },
  ],
  outputs: [
    { id: 'lump', label: 'Value if invested at once', format: 'currency', primary: true, info: 'Amount × (1 + monthly return) ^ months.' },
    { id: 'spread', label: 'Value if spread in', format: 'currency', info: 'Each equal slice grows from the start of its month, and cash waiting earns the cash rate.' },
    { id: 'diff', label: 'Lump sum ahead by', format: 'currency', info: 'Lump sum value minus spread value. Negative means spreading came out ahead.' },
  ],
  compute: (v) => {
    const amount = num(v.amount);
    const nRaw = num(v.months);
    const annual = num(v.annual);
    const cashAnnual = num(v.cash) ?? 0;
    if (amount === null || nRaw === null || annual === null || amount < 0 || nRaw < 1 || annual <= -100 || cashAnnual < 0) return { lump: null };
    const n = Math.round(nRaw);
    const r = (1 + annual / 100) ** (1 / 12) - 1;
    const rc = (1 + cashAnnual / 100) ** (1 / 12) - 1;
    const lumpAt = (m: number) => amount * (1 + r) ** m;
    let cash = amount;
    let invested = 0;
    const slice = amount / n;
    const spreadPath = [amount];
    for (let k = 0; k < n; k++) {
      cash -= slice;
      invested += slice;
      invested *= 1 + r;
      cash *= 1 + rc;
      spreadPath.push(invested + cash);
    }
    const lump = lumpAt(n);
    const spread = spreadPath[n];
    const diff = lump - spread;
    const idx = Array.from({ length: n + 1 }, (_, i) => i);
    return {
      lump,
      spread,
      diff,
      chart: {
        type: 'line',
        title: 'Value over time',
        x: idx,
        xLabel: 'Months',
        xFormat: { format: 'number' },
        yFormat: CURRENCY,
        series: [
          { name: 'All at once', values: idx.map(lumpAt) },
          { name: 'Spread in', values: spreadPath },
        ],
      },
      steps: [
        `Monthly return = (1 + ${annual}%)^(1/12) − 1 = ${(r * 100).toFixed(4)}%`,
        `Lump sum = ${money(amount)} × (1 + ${(r * 100).toFixed(4)}%)^${n} = ${money(lump)}`,
        `Spread: ${money(slice)} invested at the start of each of ${n} months → ${money(spread)}`,
      ],
      note:
        diff >= 0
          ? `With a steady ${annual}% return, investing at once ends ${money(diff)} ahead. That is an assumption: if markets fall during the spread period, spreading in can win.`
          : `With a ${annual}% return, spreading in ends ${money(-diff)} ahead, because the return is negative. A steady positive return favours investing at once.`,
    };
  },
  content: {
    formula: ['Monthly return r = (1 + yearly return)^(1/12) − 1', 'Lump sum value = amount × (1 + r)^n', 'Spread value = sum of (amount ÷ n) × (1 + r)^(n − k) for k = 0 to n − 1, plus interest on cash waiting', 'Difference = lump sum value − spread value'],
    body: [
      'If markets rise on average, money invested sooner has more time to grow, so a lump sum usually ends ahead of the same money drip-fed in. The calculator shows how big that gap is under a steady assumed return.',
      'On $12,000 at a flat 1% a month, investing at once reaches $13,521.90 after 12 months, while investing $1,000 at the start of each month reaches $12,809.33. The lump sum is ahead by $712.57.',
      'Real returns are not steady. Spreading in is a way to reduce the regret of investing just before a fall, and some people accept a lower expected result for that comfort. Change the return to a negative number to see the case where spreading wins.',
      'This is a simple illustration with an assumed return. Past returns do not predict the future, and nothing here is financial advice.',
    ],
    faq: [
      { q: 'Is lump sum or dollar-cost averaging better?', a: 'When returns are positive on average, a lump sum tends to end higher because it is invested for longer. Spreading in lowers the risk of a bad entry point at the cost of expected growth. Neither is right every time.' },
      { q: 'How much does waiting cost in the example?', a: 'At a flat 1% a month, $12,000 invested at once is worth $13,521.90 after 12 months versus $12,809.33 spread over 12 months, a gap of $712.57.' },
      { q: 'When does spreading it in win?', a: 'When prices fall during the spread period. Set the yearly return to a negative number to see it: the later slices buy at lower prices, so the spread plan ends ahead.' },
      { q: 'Should the cash I am waiting to invest earn interest?', a: 'Yes, if it sits in a savings account. Enter that rate in the cash field and the spread plan gets credit for it, which narrows the gap.' },
    ],
  },
  related: ['dollar-cost-averaging', 'investment', 'windfall-split', 'investment-fee-drag'],
  examples: [
    // r = 1% a month (12.682503% a year): lump 12,000 x 1.01^12 = 13,521.90; spread 1,000 x 1.01 x (1.01^12 - 1) / 0.01 = 12,809.33; diff 712.57
    { values: { amount: 12000, months: 12, annual: 12.682503, cash: null }, expect: { lump: 13521.9, spread: 12809.33, diff: 712.57 }, tolerance: 0.01 },
    // zero return: both equal the amount
    { values: { amount: 6000, months: 6, annual: 0, cash: null }, expect: { lump: 6000, spread: 6000, diff: 0 }, tolerance: 1e-9 },
  ],
});
