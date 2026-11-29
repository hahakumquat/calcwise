import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (x: number) => (x < 0 ? '-$' : '$') + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const trim = (x: number, d = 2) => Number(x.toFixed(d)).toLocaleString('en-US');

export default defineCalculator({
  slug: 'pot-odds',
  title: 'Poker Pot Odds Calculator',
  category: 'other',
  description: 'Turn the pot, a bet and your call into pot odds, the win chance you need to break even, and the expected value of calling. Probability maths only.',
  keywords: ['pot odds calculator', 'poker pot odds', 'poker equity needed', 'pot odds to percentage', 'break even equity poker', 'expected value of a call'],
  updated: '2026-11-29',
  inputs: [
    { id: 'pot', label: 'Pot before the bet', type: 'number', prefix: '$', default: 100, min: 0, step: 5, info: 'The chips in the middle before your opponent bets, in any currency or chip units.' },
    { id: 'bet', label: 'Opponent’s bet', type: 'number', prefix: '$', default: 50, min: 0, step: 5, info: 'The amount your opponent has bet into the pot.' },
    { id: 'call', label: 'Your call', type: 'number', prefix: '$', default: 50, min: 0, step: 5, info: 'What it costs you to call. Usually the same as the bet, or less if you have fewer chips.' },
    { id: 'equity', label: 'Your estimated chance to win', type: 'number', suffix: '%', default: 30, min: 0, max: 100, step: 1, optional: true, info: 'Your own estimate of how often you win the hand if you call, from 0 to 100. Leave blank to see only the break-even figure.' },
  ],
  outputs: [
    { id: 'need', label: 'Win chance needed to break even', format: 'percent', precision: 2, primary: true, info: 'call / (pot + bet + call). If you win more often than this, calling makes money on average in this simple model.' },
    { id: 'ratio', label: 'Pot odds', format: 'text', info: 'What you can win compared with what you pay: (pot + bet) to call, shown as a ratio to 1.' },
    { id: 'toWin', label: 'Amount you can win', format: 'currency', precision: 2, info: 'The pot plus the opponent’s bet, which is what you collect if you call and win (not counting your own call).' },
    { id: 'ev', label: 'Expected value of calling', format: 'currency', precision: 2, info: 'Win chance x amount you can win - lose chance x your call. Shown only when you enter a win chance.' },
  ],
  compute: (v) => {
    const pot = num(v.pot), bet = num(v.bet), call = num(v.call);
    if (pot === null || bet === null || call === null) return { need: null };
    if (pot < 0 || bet < 0 || call < 0) return { need: null, error: 'Amounts cannot be negative.' };
    if (call === 0) return { need: null, error: 'Enter a call above 0. A free call has no odds to work out.' };
    if (call > bet) return { need: null, error: 'Your call cannot be more than the bet you are facing.' };
    const eq = num(v.equity);
    if (eq !== null && (eq < 0 || eq > 100)) return { need: null, error: 'Your win chance must be between 0 and 100.' };
    const toWin = pot + bet;
    const need = call / (toWin + call);
    const ratio = toWin / call;
    const out: Record<string, unknown> = {
      need,
      ratio: `${trim(ratio)} to 1`,
      toWin,
    };
    const steps = [
      `You can win ${money(pot)} + ${money(bet)} = ${money(toWin)} for a call of ${money(call)}, so pot odds are ${trim(ratio)} to 1.`,
      `Win chance needed = ${money(call)} / (${money(toWin)} + ${money(call)}) = ${(need * 100).toFixed(2)}%.`,
    ];
    const bars = [{ label: 'Needed to break even', value: need }];
    if (eq !== null) {
      const p = eq / 100;
      const ev = p * toWin - (1 - p) * call;
      out.ev = ev;
      steps.push(`EV = ${trim(p, 4)} x ${money(toWin)} - ${trim(1 - p, 4)} x ${money(call)} = ${money(ev)}.`);
      bars.push({ label: 'Your estimate', value: p });
      out.tone = ev > 0 ? 'good' : ev < 0 ? 'warn' : 'ok';
      out.badge = ev > 0 ? 'Estimate is above break-even' : ev < 0 ? 'Estimate is below break-even' : 'Right at break-even';
    } else {
      out.ev = null;
      out.tone = 'ok';
      out.badge = `${(need * 100).toFixed(1)}% needed`;
    }
    return {
      ...out,
      chart: {
        type: 'bar',
        title: 'Win chance needed against your estimate',
        categories: bars.map((b) => b.label),
        series: [{ name: 'Chance', values: bars.map((b) => b.value) }],
        format: { format: 'percent' },
      },
      steps,
      note: 'This is probability arithmetic, not betting advice. It ignores later betting rounds, folding, and how opponents may act, and your win chance is only an estimate.',
    };
  },
  content: {
    formula: [
      'Pot odds = (pot + bet) : call',
      'Win chance needed = call / (pot + bet + call)',
      'EV of calling = chance x (pot + bet) - (1 - chance) x call',
    ],
    body: [
      'Pot odds compare what it costs to call with what is in the pot. If the pot holds $150 after a bet and the call is $50, the odds are 3 to 1. Turned into a percentage, you need to win at least 50 / 200 = 25% of the time for the call to break even.',
      'Add your own estimate of your win chance and the calculator shows the expected value of calling: the average result per call if the situation repeated many times. A positive number means your estimate is above the break-even point.',
      'This tool is arithmetic about probabilities. It does not tell you what to do: it ignores future betting rounds, bluffing, and how accurate your estimate is, and the cost of being wrong in the estimate can be large.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Pot $100, opponent bets $50, you call $50. You can win $100 + $50 = $150, so the odds are 150 : 50 = 3 to 1 and the break-even win chance is 50 / (150 + 50) = 25%.',
          'If you estimate a 30% chance to win, EV = 0.30 x 150 - 0.70 x 50 = 45 - 35 = +$10. At 20% it would be 0.20 x 150 - 0.80 x 50 = -$10.',
        ],
      },
    ],
    faq: [
      { q: 'How do I turn pot odds into a percentage?', a: 'Divide your call by the pot after the bet plus your call. For a $100 pot, a $50 bet and a $50 call that is 50 / 200 = 25%, the same as 3 to 1.' },
      { q: 'What is the expected value of the example?', a: 'With a 30% win chance, 0.30 x $150 - 0.70 x $50 = +$10 per call on average. With 25% it is exactly $0.' },
      { q: 'Does this tell me whether to call?', a: 'No. It only shows the break-even chance and the expected value of your estimate in a single round. It does not cover later betting, opponents’ behaviour, or whether your estimate is right.' },
      { q: 'Why can my call be less than the bet?', a: 'If you have fewer chips than the bet, you can only call what you have. The calculator allows a call up to the bet size.' },
    ],
    sources: [],
  },
  related: ['expected-value', 'odds-converter', 'lottery-odds'],
  examples: [
    // toWin = 100 + 50 = 150; need = 50/200 = 0.25; ratio 3 to 1; EV = 0.3*150 - 0.7*50 = 45 - 35 = 10.
    { values: { pot: 100, bet: 50, call: 50, equity: 30 }, expect: { need: 0.25, ratio: '3 to 1', toWin: 150, ev: 10 }, tolerance: 0.0001 },
    // Pot 60, bet 40, call 40: toWin 100; need = 40/140 = 0.285714; ratio 2.5 to 1; EV at 20% = 20 - 32 = -12.
    { values: { pot: 60, bet: 40, call: 40, equity: 20 }, expect: { need: 0.285714, ratio: '2.5 to 1', toWin: 100, ev: -12 }, tolerance: 0.0001 },
    // Equity at break-even: EV = 0.25*150 - 0.75*50 = 37.5 - 37.5 = 0.
    { values: { pot: 100, bet: 50, call: 50, equity: 25 }, expect: { ev: 0 }, tolerance: 0.0001 },
    { values: { pot: 100, bet: 50, call: 60, equity: 25 }, expect: { error: 'Your call cannot be more than the bet you are facing.' } },
  ],
});
