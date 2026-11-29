import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money, moneyDonut, pct } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'year-end-savings-sprint',
  title: 'Year-End Savings Sprint Calculator',
  category: 'finance',
  description: 'How much to set aside from each remaining paycheck to hit a savings goal by the end of the year, and what share of your take-home pay that takes.',
  keywords: ['year end savings goal', 'savings per paycheck', 'save before december 31', 'how much to save per paycheck', 'end of year savings plan'],
  inputs: [
    { id: 'goal', label: 'Savings goal', type: 'number', prefix: '$', default: 5000, min: 0, step: 100, info: 'The total you want to have saved by the deadline.' },
    { id: 'saved', label: 'Saved so far', type: 'number', prefix: '$', default: 1800, min: 0, step: 100, optional: true, placeholder: '0', info: 'What you already have toward the goal.' },
    { id: 'paychecks', label: 'Paychecks left before the deadline', type: 'number', default: 2, min: 1, max: 60, step: 1, info: 'Count the paydays between now and the deadline, including any that land on it.' },
    { id: 'takeHome', label: 'Take-home pay per paycheck', type: 'number', prefix: '$', default: 2400, min: 0, step: 50, optional: true, info: 'Optional. Your pay after tax per paycheck, to see what share the saving takes. Leave blank to skip.' },
  ],
  outputs: [
    { id: 'perPaycheck', label: 'Set aside per paycheck', format: 'currency', primary: true, info: 'What is still needed divided by the paychecks left.' },
    { id: 'needed', label: 'Still needed', format: 'currency', info: 'Goal minus what you have saved, never below zero.' },
    { id: 'progress', label: 'Progress so far', format: 'percent', precision: 0, info: 'Saved so far as a share of the goal.' },
    { id: 'share', label: 'Share of take-home pay', format: 'percent', precision: 1, info: 'The amount per paycheck as a share of your take-home pay. Shown only when you enter take-home pay.' },
  ],
  compute: (v) => {
    const goal = num(v.goal);
    const saved = num(v.saved) ?? 0;
    const n = num(v.paychecks);
    const take = num(v.takeHome);
    if (goal === null || n === null || goal <= 0 || saved < 0 || n < 1) return { perPaycheck: null };
    const paychecks = Math.round(n);
    const needed = Math.max(0, goal - saved);
    const per = needed / paychecks;
    const share = take !== null && take > 0 ? per / take : null;
    return {
      perPaycheck: per,
      needed,
      progress: Math.min(1, saved / goal),
      ...(share !== null ? { share } : {}),
      chart: moneyDonut('Your goal', [{ label: 'Saved', value: Math.min(saved, goal) }, { label: 'Still needed', value: needed }], pct(Math.min(1, saved / goal), 0), 'saved'),
      steps: [
        `Still needed = ${money(goal)} − ${money(saved)} = ${money(needed)}`,
        `Per paycheck = ${money(needed)} ÷ ${paychecks} = ${money(per)}`,
        ...(share !== null ? [`Share of take-home = ${money(per)} ÷ ${money(take as number)} = ${pct(share, 1)}`] : []),
      ],
      note:
        needed === 0
          ? 'You have already hit your goal.'
          : share !== null && share > 0.5
            ? `That is ${pct(share, 0)} of each paycheck, which is a lot. Consider a later deadline or a smaller goal.`
            : `Set aside ${money(per)} from each of your next ${paychecks} paychecks to reach ${money(goal)}.`,
    };
  },
  content: {
    formula: ['Still needed = goal − saved', 'Per paycheck = still needed ÷ paychecks left', 'Share of take-home = per paycheck ÷ take-home pay'],
    body: [
      'With only a few paychecks left, the sum is simple: divide what you still need by the number of paydays. If you want $5,000 by the end of the year and have $1,800, you need $3,200, which is $1,600 from each of two paychecks.',
      'Add your take-home pay to see the share. $1,600 out of $2,400 is 66.7% of each paycheck, which may not leave enough for bills. If the share is too high, extend the deadline or lower the goal rather than going short on essentials.',
      'Interest is ignored here because it is tiny over a few weeks. For longer plans with a rate, use the savings goal calculator.',
    ],
    faq: [
      { q: 'How much should I save per paycheck to hit my goal?', a: 'Subtract what you have saved from the goal and divide by the paychecks left. $5,000 goal, $1,800 saved and 2 paychecks left is $3,200 ÷ 2 = $1,600 each.' },
      { q: 'What if the share of my paycheck is too high?', a: 'Move the deadline later so more paychecks count, or reduce the goal. The savings goal calculator solves for months, and the emergency fund calculator can help you decide what number matters most.' },
      { q: 'Why does this ignore interest?', a: 'Over a few weeks even a high-yield account earns very little, so including it would add complexity without changing the answer.' },
    ],
  },
  related: ['savings-goal', 'emergency-fund', 'savings-challenge', 'holiday-savings-plan'],
  examples: [
    // 5,000 - 1,800 = 3,200; / 2 = 1,600; progress 0.36; share 1,600 / 2,400 = 0.666667
    { values: { goal: 5000, saved: 1800, paychecks: 2, takeHome: 2400 }, expect: { needed: 3200, perPaycheck: 1600, progress: 0.36, share: 0.666667 }, tolerance: 1e-5 },
    // goal already met
    { values: { goal: 1000, saved: 1500, paychecks: 3, takeHome: null }, expect: { needed: 0, perPaycheck: 0, progress: 1 } },
  ],
});
