import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const defaults = [20, 20, 10, 10, 0, 0];

export default defineCalculator({
  slug: 'office-lottery-pool-share',
  title: 'Office Lottery Pool Share Calculator',
  category: 'everyday',
  description: 'Split a lottery pool win fairly. Enter what each person put in and the prize to see every share as a percent and a dollar payout.',
  keywords: ['office lottery pool calculator', 'how to split lottery pool winnings', 'lottery pool share', 'split lottery winnings', 'lottery syndicate payout', 'work lottery pool split'],
  updated: '2026-12-01',
  inputs: [
    ...defaults.map((d, i) => ({ id: `c${i + 1}`, label: `Person ${i + 1} put in`, type: 'number' as const, default: d, min: 0, max: 1000000, step: 1, prefix: '$', info: `What person ${i + 1} paid toward the tickets. Leave at 0 if there is no person ${i + 1}.` })),
    { id: 'prize', label: 'Prize to split', type: 'number', default: 1000, min: 0, max: 100000000000, step: 100, prefix: '$', info: 'The total winnings you are dividing, before any tax or fees.' },
  ],
  outputs: [
    { id: 'total', label: 'Pool total (tickets bought)', format: 'currency', precision: 2, primary: true, info: 'The sum of everyone\'s contributions.' },
    ...defaults.map((_, i) => ({ id: `p${i + 1}`, label: `Person ${i + 1} gets`, format: 'currency' as const, precision: 2, info: `Prize times person ${i + 1}'s share of the pool, rounded to the cent.` })),
    { id: 'leftover', label: 'Leftover from rounding', format: 'currency', precision: 2, info: 'Prize minus the sum of the rounded payouts. Usually 0.00, sometimes a cent.' },
  ],
  compute: (v) => {
    const cs = defaults.map((_, i) => num(v[`c${i + 1}`]) ?? 0);
    const prize = num(v.prize);
    if (prize === null) return { total: null, note: 'Enter the prize.' };
    if (cs.some((c) => c < 0) || prize < 0) return { total: null, error: 'Amounts cannot be negative.' };
    const total = cs.reduce((a, b) => a + b, 0);
    if (total <= 0) return { total: null, error: 'Enter what at least one person put in.' };
    const prizeC = Math.round(prize * 100);
    const payC = cs.map((c) => Math.round((prizeC * c) / total));
    const leftoverC = prizeC - payC.reduce((a, b) => a + b, 0);
    const out: Record<string, number> = {};
    payC.forEach((c, i) => (out[`p${i + 1}`] = c / 100));
    const idx = cs.map((c, i) => i).filter((i) => cs[i] > 0);
    return {
      total, ...out, leftover: leftoverC / 100,
      tone: 'ok',
      badge: `${money(prize)} split ${idx.length} way${idx.length === 1 ? '' : 's'}`,
      note: 'Agree the rules in writing before buying tickets. Taxes and pooled-win rules vary, and none are modelled here.',
      chart: { type: 'donut', title: 'Share of the prize', slices: idx.map((i) => ({ label: `Person ${i + 1}`, value: payC[i] / 100 })), format: { format: 'currency' }, centerLabel: 'Prize', centerValue: money(prize) },
      steps: [
        `Pool total = ${cs.map((c) => money(c)).join(' + ')} = ${money(total)}`,
        ...idx.map((i) => `Person ${i + 1}: ${money(cs[i])} ÷ ${money(total)} = ${+((cs[i] / total) * 100).toFixed(2)}%, so ${money(prize)} × ${+((cs[i] / total) * 100).toFixed(2)}% = ${money(payC[i] / 100)}`),
        `Payouts add up to ${money((prizeC - leftoverC) / 100)}; leftover ${money(leftoverC / 100)}`,
      ],
    };
  },
  content: {
    formula: ['Pool total = sum of contributions', 'Share = contribution ÷ pool total', 'Payout = prize × share'],
    body: [
      'Big jackpot weeks bring out the office pool and the question of who gets what if you win. The fair answer is to split the prize in proportion to what each person paid in.',
      'With contributions of $20, $20, $10 and $10 the pool is $60. A $20 contributor owns 20 ÷ 60 = 33.33%, so a $1,000 prize pays them $333.33. The $10 contributors each get $166.67. The four payouts add up to $1,000.00. Each payout is rounded to the cent, and any leftover cent is shown.',
      'Agree the rules in writing before anyone buys a ticket, including who holds the tickets and what happens if someone drops out. Taxes and the rules for pooled wins vary and are not modelled. For the chances of winning, see the lottery odds calculator.',
    ],
    faq: [
      { q: 'How do you split a lottery pool?', a: 'In proportion to each person\'s contribution. Payout = prize × contribution ÷ pool total.' },
      { q: 'What does a $20 contributor get from a $1,000 prize in a $60 pool?', a: '$333.33, which is 33.33% of the prize.' },
      { q: 'What if the shares do not divide evenly?', a: 'Payouts are rounded to the cent. Any leftover cent is shown so you can decide who gets it.' },
      { q: 'Does this cover taxes?', a: 'No. Taxes and the rules for pooled wins vary, so check locally.' },
    ],
    sources: [],
  },
  related: ['lottery-odds', 'raffle-odds', 'bill-splitter', 'pool-shock-dose'],
  examples: [
    // total 60; 1000*20/60 = 333.33; 1000*10/60 = 166.67; 333.33*2 + 166.67*2 = 1000.00
    { values: { c1: 20, c2: 20, c3: 10, c4: 10, c5: 0, c6: 0, prize: 1000 }, expect: { total: 60, p1: 333.33, p2: 333.33, p3: 166.67, p4: 166.67, p5: 0, leftover: 0 }, tolerance: 1e-9 },
    // total 30, three equal; 100/3 = 33.33 each = 99.99; leftover 0.01
    { values: { c1: 10, c2: 10, c3: 10, c4: 0, c5: 0, c6: 0, prize: 100 }, expect: { total: 30, p1: 33.33, leftover: 0.01 }, tolerance: 1e-9 },
  ],
});
