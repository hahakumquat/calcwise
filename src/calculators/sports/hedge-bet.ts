import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const f2 = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Price to decimal odds. American: null when between -100 and +100. Decimal: null when 1 or less. */
const toDecimal = (x: number, fmt: string) => {
  if (fmt === 'decimal') return x > 1 ? x : null;
  return Math.abs(x) < 100 ? null : x > 0 ? x / 100 + 1 : 100 / Math.abs(x) + 1;
};

export default defineCalculator({
  slug: 'hedge-bet',
  title: 'Hedge Bet Calculator: Lock In Guaranteed Profit',
  category: 'sports',
  description: 'Work out how much to bet on the other side to lock in the same profit whichever way it goes. Enter your stake, original odds and the hedge odds.',
  keywords: ['hedge bet calculator', 'hedge calculator', 'how to hedge a bet', 'hedging a parlay', 'futures hedge calculator', 'arbitrage bet calculator', 'guaranteed profit bet'],
  updated: '2026-12-10',
  inputs: [
    { id: 'format', label: 'Odds format', type: 'select', default: 'american', segmented: true, options: [{ value: 'american', label: 'American' }, { value: 'decimal', label: 'Decimal' }], info: 'American looks like +300 or -150. Decimal looks like 4.00 or 1.67. Both odds fields use this format.' },
    { id: 'stake', label: 'Original stake', type: 'number', default: 100, min: 0, step: 1, prefix: '$', info: 'The amount you already bet.' },
    { id: 'odds1', label: 'Original odds', type: 'number', default: 300, step: 0.01, info: 'The odds you got on your first bet, such as +300 (American) or 4.00 (decimal). American values between -99 and +99 are not valid prices.' },
    { id: 'odds2', label: 'Hedge odds (opposite outcome)', type: 'number', default: -150, step: 0.01, info: 'The odds you can get now on the opposite outcome, such as -150 (American) or 1.67 (decimal).' },
  ],
  outputs: [
    { id: 'hedge', label: 'Hedge stake', format: 'currency', precision: 2, primary: true, info: 'Original payout divided by the hedge decimal odds. Betting this on the other side gives the same result either way.' },
    { id: 'staked', label: 'Total staked', format: 'currency', precision: 2, info: 'Original stake plus hedge stake.' },
    { id: 'payout', label: 'Guaranteed payout', format: 'currency', precision: 2, info: 'What you get back whichever side wins. It includes your stakes.' },
    { id: 'profit', label: 'Guaranteed profit', format: 'currency', precision: 2, info: 'Payout minus total staked. Negative means a locked-in loss.' },
    { id: 'winNoHedge', label: 'Profit if you skip the hedge and win', format: 'currency', precision: 2, info: 'Stake times (decimal odds minus 1).' },
    { id: 'loseNoHedge', label: 'Result if you skip the hedge and lose', format: 'currency', precision: 2, info: 'Minus your original stake.' },
  ],
  compute: (v) => {
    const stake = num(v.stake);
    const o1 = num(v.odds1);
    const o2 = num(v.odds2);
    if (stake === null || o1 === null || o2 === null) return { hedge: null };
    if (stake < 0) return { hedge: null, error: 'Stake cannot be negative.' };
    const fmt = String(v.format) === 'decimal' ? 'decimal' : 'american';
    const d1 = toDecimal(o1, fmt);
    const d2 = toDecimal(o2, fmt);
    if (d1 === null || d2 === null) {
      return { hedge: null, error: fmt === 'decimal' ? 'Decimal odds must be greater than 1.' : 'American odds must be -100 or lower, or +100 or higher. Check both prices.' };
    }
    const payout = stake * d1;
    const hedge = payout / d2;
    const staked = stake + hedge;
    const profit = payout - staked;
    const winNoHedge = stake * (d1 - 1);
    return {
      hedge,
      staked,
      payout,
      profit,
      winNoHedge,
      loseNoHedge: -stake,
      chart: {
        type: 'bar' as const,
        title: 'Result by outcome',
        categories: ['Original wins, hedged', 'Hedge wins, hedged', 'Original wins, no hedge', 'Original loses, no hedge'],
        series: [{ name: 'Profit', values: [profit, profit, winNoHedge, -stake] }],
        format: { format: 'currency' as const, precision: 2 },
        highlight: 0,
      },
      tone: profit > 0 ? 'good' : profit < 0 ? 'warn' : 'ok',
      badge: profit >= 0 ? `Lock in $${f2(profit)}` : `Locked-in loss $${f2(-profit)}`,
      steps: [
        `Decimal odds: original ${f2(d1)}, hedge ${f2(d2)}.`,
        `Original payout = ${f2(stake)} x ${f2(d1)} = ${f2(payout)}.`,
        `Hedge stake = ${f2(payout)} / ${f2(d2)} = ${f2(hedge)}, so you stake ${f2(staked)} in total.`,
        `Profit either way = ${f2(payout)} - ${f2(staked)} = ${f2(profit)}.`,
      ],
      note: profit < 0
        ? 'These prices lock in a loss: the hedge costs more than it protects. You may be better off skipping the hedge or waiting for better odds. This is arithmetic, not betting advice, and books limit stakes and move odds.'
        : 'This is arithmetic, not betting advice. Sportsbooks limit stakes, odds move quickly and a hedge may not be available at the price you enter.',
    };
  },
  content: {
    formula: [
      'Decimal odds = odds / 100 + 1 (positive American), or 100 / |odds| + 1 (negative)',
      'Payout = original stake x original decimal odds',
      'Hedge stake = payout / hedge decimal odds',
      'Profit = payout - original stake - hedge stake',
    ],
    body: [
      'Hedging means betting the opposite outcome after your first bet has become more valuable, for example a futures ticket whose team has reached the final or a parlay with one leg left. The hedge costs money now but fixes what you get back.',
      'Enter your original stake, your original odds and the odds you can get today on the other side. The calculator finds the hedge stake that pays the same total whichever side wins, then shows your guaranteed profit next to what you would make or lose with no hedge.',
      'If the profit comes out negative, the available hedge price is too poor to lock in a gain, and you are paying to reduce risk. Sportsbooks limit stakes and move odds, so treat the result as a guide, not betting advice.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          'You bet $100 at +300 (decimal 4.00) and can now bet the other side at -150 (decimal 1.6667). The original payout is $400.00, so the hedge is 400 / 1.6667 = $240.00. You stake $340.00 in total, get back $400.00 either way, and lock in $60.00.',
          'You bet $50 at +1000 (decimal 11.00) and can hedge at -400 (decimal 1.25). The payout is $550.00, the hedge is 550 / 1.25 = $440.00, total staked is $490.00, and the guaranteed profit is $60.00.',
        ],
      },
    ],
    faq: [
      { q: 'How do you calculate a hedge bet?', a: 'Convert both prices to decimal odds, multiply your original stake by the original decimal odds to get the payout, then divide that payout by the hedge decimal odds. $100 at +300 hedged at -150 needs a $240.00 hedge.' },
      { q: 'Is the profit really the same on both outcomes?', a: 'Yes, by construction. If the original bet wins you receive the payout, and if the hedge wins you receive the same amount, since the hedge stake times its decimal odds equals the payout. In the first example you get $400.00 back after staking $340.00, so profit is $60.00 either way.' },
      { q: 'Can a hedge lock in a loss?', a: 'Yes. If the hedge odds are short compared with your original odds, the profit is negative. The calculator shows it as a negative number with a note. You are then paying to lower your risk.' },
      { q: 'Is this the same as arbitrage?', a: 'The maths is the same. A hedge is when you already hold one side and bet the other. Two-book arbitrage is placing both sides at once at prices that guarantee profit, and you can use the same inputs by treating the first bet as your original stake.' },
      { q: 'Can I use decimal odds?', a: 'Yes. Switch the odds format to decimal and enter prices such as 4.00 and 1.67. They must be greater than 1.' },
    ],
    sources: [
      { label: 'Standard odds conversion between American and decimal formats, as used in sportsbook guides. The hedge stake is the original payout divided by the hedge decimal odds.' },
    ],
  },
  related: ['parlay-payout', 'odds-converter', 'kelly-criterion'],
  examples: [
    // D1 = 4, D2 = 1.666667; payout 400; hedge 400/1.666667 = 240; staked 340; profit 60; no-hedge win 300
    { values: { format: 'american', stake: 100, odds1: 300, odds2: -150 }, expect: { hedge: 240, staked: 340, payout: 400, profit: 60, winNoHedge: 300, loseNoHedge: -100 }, tolerance: 0.001 },
    // D1 = 11, D2 = 1.25; payout 550; hedge 440; staked 490; profit 60
    { values: { format: 'american', stake: 50, odds1: 1000, odds2: -400 }, expect: { hedge: 440, staked: 490, payout: 550, profit: 60 }, tolerance: 0.001 },
    // decimal mode: same as example A
    { values: { format: 'decimal', stake: 100, odds1: 4, odds2: 1.666667 }, expect: { hedge: 240, profit: 60 }, tolerance: 0.001 },
    // locked-in loss: 100 at +100 (2.0), hedge at -300 (1.3333): payout 200, hedge 150, staked 250, profit -50
    { values: { format: 'american', stake: 100, odds1: 100, odds2: -300 }, expect: { hedge: 150, staked: 250, payout: 200, profit: -50 }, tolerance: 0.001 },
    { values: { format: 'american', stake: 100, odds1: 50, odds2: -150 }, expect: { error: 'American odds must be -100 or lower, or +100 or higher. Check both prices.' } },
  ],
});
