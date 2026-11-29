import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { nums } from '../../lib/helpers/math-extra';
import { CURRENCY, money } from '../../lib/helpers/finance';
import { SOURCES } from '../../lib/helpers/fire';

/** Withdraw at the start of each year (growing by `inc` a year), then apply that year's return. Balance never goes below 0. */
function run(start: number, w0: number, inc: number, returns: number[]) {
  let bal = start;
  let w = w0;
  for (const r of returns) {
    bal = Math.max(0, bal - w) * (1 + r / 100);
    w *= 1 + inc / 100;
  }
  return bal;
}

export default defineCalculator({
  slug: 'sequence-of-returns-order',
  title: 'Sequence of Returns Order Test',
  seoTitle: 'Sequence of Returns Order Calculator',
  metaDescription: 'Replay the same yearly returns in a different order while you withdraw money, and see how a crash early or late changes your ending portfolio.',
  category: 'fire',
  description: 'Replay one set of yearly returns in the order given, reversed, best first and worst first while withdrawing, and see how much the order alone changes your ending balance.',
  updated: '2026-11-29',
  keywords: ['sequence of returns risk calculator', 'sequence of returns', 'early retirement crash', 'bad returns early retirement', 'retirement withdrawal order of returns', 'sequence risk FIRE'],
  popular: false,
  inputs: [
    { id: 'start', label: 'Starting portfolio', type: 'number', prefix: '$', default: 1000000, min: 0, step: 10000, info: 'What you have invested on day one of retirement.' },
    { id: 'withdrawal', label: 'Yearly withdrawal', type: 'number', prefix: '$', default: 40000, min: 0, step: 1000, info: 'Taken out at the start of each year, before that year\'s return is applied.' },
    { id: 'increase', label: 'Yearly withdrawal increase', type: 'number', suffix: '%', default: 0, min: -20, max: 20, step: 0.5, info: 'How much the withdrawal grows each year, for example 3 to follow inflation. 0 keeps it flat.' },
    { id: 'returns', label: 'Yearly returns (%)', type: 'list', default: '-20, 8, 12, 15, 10, -5, 20, 7', placeholder: 'e.g. -20, 8, 12, 15', help: 'Between 2 and 10 numbers, one per year, in the order they happen.', info: 'One return in percent for each year, such as -20 for a 20% fall. These can be history or made up. They are not a forecast.' },
  ],
  outputs: [
    { id: 'gap', label: 'Gap between best and worst order', format: 'currency', precision: 0, primary: true, info: 'Highest ending balance minus lowest ending balance across the four orders. With no withdrawals the gap is zero.' },
    { id: 'given', label: 'Ending balance, order given', format: 'currency', precision: 0, info: 'The returns applied in the order you typed them.' },
    { id: 'reversed', label: 'Ending balance, reversed', format: 'currency', precision: 0, info: 'The same returns, last year first.' },
    { id: 'bestFirst', label: 'Ending balance, best years first', format: 'currency', precision: 0, info: 'The same returns sorted from highest to lowest.' },
    { id: 'worstFirst', label: 'Ending balance, worst years first', format: 'currency', precision: 0, info: 'The same returns sorted from lowest to highest.' },
    { id: 'noWithdraw', label: 'Ending balance with no withdrawals', format: 'currency', precision: 0, info: 'Start × (1 + each return). The same in any order, which shows the order only matters because money is coming out.' },
  ],
  compute: (v) => {
    const start = num(v.start), w = num(v.withdrawal), inc = num(v.increase);
    if (start === null || w === null || inc === null) return { gap: null };
    if (start <= 0 || w < 0) return { gap: null, error: 'Enter a starting portfolio above $0 and a withdrawal of $0 or more.' };
    const rs = nums(v.returns);
    if (rs.length < 2 || rs.length > 10) return { gap: null, error: 'Enter between 2 and 10 yearly returns, separated by commas.' };
    if (rs.some((r) => r <= -100)) return { gap: null, error: 'A yearly return cannot be -100% or lower.' };
    const given = run(start, w, inc, rs);
    const reversed = run(start, w, inc, [...rs].reverse());
    const bestFirst = run(start, w, inc, [...rs].sort((a, b) => b - a));
    const worstFirst = run(start, w, inc, [...rs].sort((a, b) => a - b));
    const noWithdraw = rs.reduce((b, r) => b * (1 + r / 100), start);
    const all = [given, reversed, bestFirst, worstFirst];
    const hi = Math.max(...all), lo = Math.min(...all);
    const gap = hi - lo;
    const share = gap / start;
    const broke = lo <= 0.005;
    const tone = broke ? 'bad' : share >= 0.25 ? 'warn' : share >= 0.05 ? 'ok' : 'good';
    const badge = broke ? 'Runs out in one order' : share >= 0.25 ? 'Order matters a lot' : share >= 0.05 ? 'Order matters' : 'Order barely matters';
    return {
      gap,
      given,
      reversed,
      bestFirst,
      worstFirst,
      noWithdraw,
      tone,
      badge,
      chart: {
        type: 'bar',
        title: 'Ending balance by order of returns',
        categories: ['As given', 'Reversed', 'Best first', 'Worst first'],
        series: [{ name: 'Ending balance', values: all }],
        format: CURRENCY,
      },
      steps: [
        `${rs.length} returns: ${rs.map((r) => `${r}%`).join(', ')}`,
        `Each year: balance = (balance − withdrawal) × (1 + return), withdrawal starting at ${money(w, 0)} and changing ${inc}% a year`,
        `As given ${money(given, 0)}, reversed ${money(reversed, 0)}, best first ${money(bestFirst, 0)}, worst first ${money(worstFirst, 0)}`,
        `With no withdrawals every order ends at ${money(noWithdraw, 0)}`,
      ],
      note: 'Same returns, same withdrawals, different order. This is a what-if on numbers you supply, not a forecast. A balance that hits $0 stays at $0.',
    };
  },
  content: {
    formula: [
      'Each year: balance = max(0, balance − withdrawal) × (1 + return)',
      'Withdrawal in year k = first withdrawal × (1 + increase)^(k − 1)',
      'Best first = returns sorted high to low; worst first = low to high',
    ],
    body: [
      'Sequence of returns risk is the idea that when you are taking money out, the order of good and bad years matters, even if the average return is identical. A crash in year one hits a portfolio that is still full-sized and then keeps shrinking from withdrawals. A crash in year ten hits a portfolio that has already had time to grow.',
      'This test takes the yearly returns you enter and replays them four ways: as typed, reversed, best years first and worst years first. The withdrawals are the same each time, so any difference in the ending balance comes only from the order.',
      'If you set the withdrawal to zero, every order ends at the same balance, because multiplication does not care about order. That is the cleanest way to see that the gap comes from withdrawals.',
      'The returns are yours to choose. Try a real stretch of history, a crash followed by a recovery, or a flat run. Nothing here predicts what markets will do. To see how a spending rule copes, try the safe withdrawal rate or withdrawal guardrails calculators.',
    ],
    faq: [
      { q: 'What is sequence of returns risk?', a: 'It is the risk that poor returns arrive early in retirement while you are withdrawing, which leaves less money to recover when markets rise later. The same average return can give very different ending balances depending on the order.' },
      { q: 'Can you show a simple example?', a: 'Start with $1,000,000 and withdraw $40,000 at the start of each year with no increase. With returns of +20% then -20%, the balance ends at $889,600. In the reverse order, -20% then +20%, it ends at $873,600. The gap is $16,000. With no withdrawals both orders end at $960,000.' },
      { q: 'Why does the order not matter with no withdrawals?', a: 'Each year multiplies the balance by (1 + return), and multiplying numbers gives the same product in any order. Withdrawals break that, because the amount taken out is a fixed dollar figure, not a share of the balance.' },
      { q: 'Is this a forecast?', a: 'No. It only replays the returns you type. It ignores taxes, fees and inflation unless you build them into the returns and the withdrawal increase.' },
      { q: 'When are withdrawals taken?', a: 'At the start of each year, before that year\'s return. Taking them at year end would make every ending balance a little higher.' },
    ],
    sources: [
      SOURCES.bengen,
      SOURCES.trinity,
      SOURCES.ern,
    ],
  },
  related: ['safe-withdrawal-rate', 'withdrawal-guardrails', 'retirement-buckets', 'how-long-will-money-last', 'one-more-year', 'fire-calculator'],
  examples: [
    // (1,000,000 - 40,000) x 1.2 = 1,152,000; (1,152,000 - 40,000) x 0.8 = 889,600
    // reversed: 960,000 x 0.8 = 768,000; (768,000 - 40,000) x 1.2 = 873,600; gap 16,000; no withdrawals 1,000,000 x 1.2 x 0.8 = 960,000
    { values: { start: 1000000, withdrawal: 40000, increase: 0, returns: [20, -20] }, expect: { given: 889600, reversed: 873600, bestFirst: 889600, worstFirst: 873600, gap: 16000, noWithdraw: 960000 }, tolerance: 1e-6 },
    // no withdrawals: both orders 960,000, gap 0
    { values: { start: 1000000, withdrawal: 0, increase: 0, returns: [20, -20] }, expect: { given: 960000, reversed: 960000, gap: 0 }, tolerance: 1e-6 },
    // withdrawal 100,000 rising 10%: given [-50, 100]: (200,000-100,000) x 0.5 = 50,000; (50,000-110,000) -> 0 so 0.
    // reversed [100, -50]: (200,000-100,000) x 2 = 200,000; (200,000-110,000) x 0.5 = 45,000; gap 45,000
    { values: { start: 200000, withdrawal: 100000, increase: 10, returns: [-50, 100] }, expect: { given: 0, reversed: 45000, gap: 45000 }, tolerance: 1e-6 },
  ],
});
