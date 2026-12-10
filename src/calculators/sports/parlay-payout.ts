import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const f2 = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

/** American odds to decimal odds. Returns null when the price is not valid (between -100 and +100). */
const toDecimal = (a: number) => (Math.abs(a) < 100 ? null : a > 0 ? a / 100 + 1 : 100 / Math.abs(a) + 1);

export default defineCalculator({
  slug: 'parlay-payout',
  title: 'Parlay Calculator: Payout and Combined Odds',
  category: 'sports',
  description: 'Enter American odds for each leg of a parlay and your stake to get the combined odds, total payout, profit and implied win probability.',
  keywords: ['parlay calculator', 'parlay payout calculator', 'parlay odds calculator', 'how to calculate a parlay', 'multi leg bet calculator', 'accumulator calculator american odds'],
  updated: '2026-12-10',
  inputs: [
    { id: 'stake', label: 'Stake', type: 'number', default: 100, min: 0, step: 1, prefix: '$', info: 'The amount you bet on the whole parlay.' },
    { id: 'leg1', label: 'Leg 1 odds', type: 'number', default: -110, step: 1, info: 'American odds such as -110 or +150. Values between -99 and +99 are not valid prices.' },
    { id: 'leg2', label: 'Leg 2 odds', type: 'number', default: -110, step: 1, info: 'American odds for the second leg.' },
    { id: 'leg3', label: 'Leg 3 odds (optional)', type: 'number', step: 1, info: 'Leave blank to skip this leg.' },
    { id: 'leg4', label: 'Leg 4 odds (optional)', type: 'number', step: 1, info: 'Leave blank to skip this leg.' },
    { id: 'leg5', label: 'Leg 5 odds (optional)', type: 'number', step: 1, info: 'Leave blank to skip this leg.' },
    { id: 'leg6', label: 'Leg 6 odds (optional)', type: 'number', step: 1, info: 'Leave blank to skip this leg.' },
  ],
  outputs: [
    { id: 'payout', label: 'Total payout', format: 'currency', precision: 2, primary: true, info: 'Stake times the combined decimal odds. This includes your stake back.' },
    { id: 'profit', label: 'Profit if every leg wins', format: 'currency', precision: 2, info: 'Total payout minus your stake.' },
    { id: 'american', label: 'Combined American odds', format: 'integer', info: 'The parlay price in American format, positive when the combined decimal odds are 2.0 or more.' },
    { id: 'decimal', label: 'Combined decimal odds', format: 'number', precision: 4, info: 'The decimal odds of every leg multiplied together.' },
    { id: 'prob', label: 'Implied win probability', format: 'percent', precision: 2, info: '1 divided by the combined decimal odds. It includes the sportsbook margin.' },
    { id: 'legs', label: 'Legs counted', format: 'integer', info: 'How many legs you filled in.' },
  ],
  compute: (v) => {
    const stake = num(v.stake);
    if (stake === null) return { payout: null };
    if (stake < 0) return { payout: null, error: 'Stake cannot be negative.' };
    const ids = ['leg1', 'leg2', 'leg3', 'leg4', 'leg5', 'leg6'];
    const odds: number[] = [];
    for (const id of ids) {
      const x = num(v[id]);
      if (x !== null) odds.push(x);
    }
    if (odds.length < 2) return { payout: null };
    const decs: number[] = [];
    for (const a of odds) {
      const d = toDecimal(a);
      if (d === null) return { payout: null, error: 'American odds must be -100 or lower, or +100 or higher. Check each leg.' };
      decs.push(d);
    }
    const decimal = decs.reduce((p, d) => p * d, 1);
    const payout = stake * decimal;
    const profit = payout - stake;
    const american = decimal >= 2 ? Math.round((decimal - 1) * 100) : -Math.round(100 / (decimal - 1));
    const prob = 1 / decimal;
    return {
      payout,
      profit,
      american,
      decimal,
      prob,
      legs: odds.length,
      chart: {
        type: 'bar' as const,
        title: 'Decimal odds per leg and combined',
        categories: [...decs.map((_, i) => `Leg ${i + 1}`), 'Combined'],
        series: [{ name: 'Decimal odds', values: [...decs, decimal] }],
        format: { format: 'number' as const, precision: 2 },
        highlight: decs.length,
      },
      tone: 'ok',
      badge: `${american > 0 ? '+' : ''}${american} combined`,
      steps: [
        `Convert each leg to decimal odds: ${decs.map((d) => f2(d)).join(', ')}.`,
        `Multiply them: combined decimal odds = ${f2(decimal)}.`,
        `Payout = ${f2(stake)} x ${f2(decimal)} = ${f2(payout)}, so profit = ${f2(profit)}.`,
      ],
      note: 'Sportsbooks round odds and price same-game parlays differently, so the real payout can differ slightly. This is arithmetic, not betting advice.',
    };
  },
  content: {
    formula: [
      'Decimal odds = odds / 100 + 1 (positive American odds), or 100 / |odds| + 1 (negative)',
      'Combined decimal odds = leg 1 x leg 2 x ... x leg n',
      'Payout = stake x combined decimal odds',
    ],
    body: [
      'A parlay ties several bets into one. Every leg has to win to be paid, and in return the odds multiply together, so the payout grows much faster than the risk of adding one more leg.',
      'Enter the American odds for each leg (two to six) and your stake. The calculator converts each price to decimal odds, multiplies them, and shows the total payout, profit, the combined American price and the win probability those odds imply.',
      'The implied probability includes the sportsbook margin, so the true chance of hitting is usually a little lower. If any leg is a push, books normally drop it and reprice the rest, which this tool does not model.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          'A $100 two-leg parlay at -110 and -110: each leg is 1.9091 in decimal, so combined odds are 3.6446, payout $364.46 and profit $264.46 (about +264). The implied chance is 27.44%.',
          'A $10 three-leg parlay at +150, -200 and +300: 2.5 x 1.5 x 4 = 15.0, so the payout is $150.00, profit $140.00 (+1400), and the implied chance is 6.67%.',
        ],
      },
    ],
    faq: [
      { q: 'How do you calculate a parlay payout?', a: 'Convert every leg to decimal odds, multiply them together, then multiply by your stake. Two legs at -110 pay 1.9091 x 1.9091 = 3.6446 times the stake, so $100 pays $364.46.' },
      { q: 'How do you convert American odds to decimal?', a: 'For positive odds divide by 100 and add 1, so +150 is 2.5. For negative odds divide 100 by the odds without the minus sign and add 1, so -200 is 1.5.' },
      { q: 'What happens if one leg loses?', a: 'The whole parlay loses. All legs must win for the bet to pay out.' },
      { q: 'Does the payout include my stake?', a: 'Yes. Total payout is stake plus profit. A $100 bet with a +264 parlay price returns $364.46 in total, of which $264.46 is profit.' },
    ],
    sources: [
      { label: 'Standard odds conversion between American and decimal formats, as used in sportsbook guides. Multi-leg odds are the product of the leg decimal odds.' },
    ],
  },
  related: ['odds-converter', 'expected-value', 'probability'],
  examples: [
    // 1.909091^2 = 3.644628; x100 = 364.4628; american +264; prob 27.44%
    { values: { stake: 100, leg1: -110, leg2: -110 }, expect: { decimal: 3.644628, payout: 364.4628, profit: 264.4628, american: 264, prob: 0.274375, legs: 2 }, tolerance: 0.001 },
    // 2.5 x 1.5 x 4 = 15; x10 = 150; +1400; 1/15
    { values: { stake: 10, leg1: 150, leg2: -200, leg3: 300 }, expect: { decimal: 15, payout: 150, profit: 140, american: 1400, prob: 0.066667, legs: 3 }, tolerance: 0.001 },
    { values: { stake: 10, leg1: 50, leg2: -200 }, expect: { error: 'American odds must be -100 or lower, or +100 or higher. Check each leg.' } },
  ],
});
