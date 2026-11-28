import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'spending-pace-check',
  title: 'Spending Pace Check: Stay in Budget This Month',
  category: 'finance',
  description: 'Will you stay in budget this month? Enter budget, spent so far and the day of the month to see projected spending and the daily cap to finish on budget.',
  keywords: ['spending pace calculator', 'month to date spending projection', 'will i stay under budget', 'projected monthly spending', 'budget tracker mid month', 'am i overspending this month'],
  updated: '2026-11-28',
  inputs: [
    { id: 'budget', label: 'Monthly budget', type: 'number', prefix: '$', default: 2000, min: 0, step: 50, info: 'The amount you planned to spend this month.' },
    { id: 'spent', label: 'Spent so far', type: 'number', prefix: '$', default: 1100, min: 0, step: 10, info: 'Total spending from the 1st up to and including today.' },
    { id: 'day', label: 'Day of the month', type: 'number', default: 12, min: 1, step: 1, info: 'Today\'s date number, counting today as spent.' },
    { id: 'days', label: 'Days in the month', type: 'number', default: 31, min: 28, max: 31, step: 1, info: 'How many days this month has, from 28 to 31.' },
  ],
  outputs: [
    { id: 'projected', label: 'Projected month-end spending', format: 'currency', primary: true, info: 'Spent so far ÷ day × days in the month.' },
    { id: 'diff', label: 'Over (+) or under (−) budget', format: 'currency', info: 'Projected minus budget.' },
    { id: 'pace', label: 'Your daily pace', format: 'currency', info: 'Spent so far ÷ day of the month.' },
    { id: 'onBudget', label: 'On-budget spending by today', format: 'currency', info: 'Budget ÷ days in the month × day.' },
    { id: 'ahead', label: 'Ahead of (+) or behind (−) budget pace', format: 'currency', info: 'Spent so far minus on-budget spending by today.' },
    { id: 'cap', label: 'Daily cap for the rest of the month', format: 'currency', info: '(Budget − spent) ÷ days left. Hidden on the last day.' },
  ],
  compute: (v) => {
    const budget = num(v.budget);
    const spent = num(v.spent);
    const day = num(v.day);
    const days = num(v.days);
    if (budget === null || spent === null || day === null || days === null) return { projected: null };
    if (budget < 0 || spent < 0) return { projected: null, error: 'Budget and spending cannot be negative.' };
    if (days < 28 || days > 31) return { projected: null, error: 'Days in the month must be between 28 and 31.' };
    if (day < 1 || day > days) return { projected: null, error: `Day of the month must be between 1 and ${days}.` };

    const pace = spent / day;
    const projected = pace * days;
    const diff = projected - budget;
    const onBudget = (budget / days) * day;
    const ahead = spent - onBudget;
    const left = days - day;
    const out: Record<string, unknown> = { projected, diff, pace, onBudget, ahead };
    let capText = '';
    if (left > 0) {
      const cap = (budget - spent) / left;
      out.cap = cap;
      capText = cap < 0
        ? ` You have already passed the budget by $${fmt(-cap * left)}.`
        : ` To finish on budget you can spend $${fmt(cap)} a day for the last ${left} days.`;
    }
    const over = diff > 0.005;
    const tone = diff <= 0 ? ('good' as const) : diff <= budget * 0.1 ? ('warn' as const) : ('bad' as const);
    return {
      ...out,
      tone,
      badge: over ? `On pace to be $${fmt(diff)} over` : `On pace to be $${fmt(-diff)} under`,
      note: `At $${fmt(pace)} a day you are on pace for $${fmt(projected)}.${capText} This assumes the rest of the month looks like the start. Rent or bills due later can break that, so check what is still to come.`,
      chart: {
        type: 'bar',
        title: 'Budget vs projected month-end',
        categories: ['Budget', 'Projected'],
        series: [{ name: 'Dollars', values: [budget, projected] }],
        format: { format: 'currency' },
        highlight: 1,
      },
      steps: [
        `Pace = $${fmt(spent)} ÷ ${day} = $${fmt(pace)} a day`,
        `Projected = $${fmt(pace)} × ${days} = $${fmt(projected)}`,
        `Over or under = $${fmt(projected)} − $${fmt(budget)} = $${fmt(diff)}`,
        `On-budget by day ${day} = $${fmt(budget)} ÷ ${days} × ${day} = $${fmt(onBudget)}`,
        left > 0 ? `Daily cap = ($${fmt(budget)} − $${fmt(spent)}) ÷ ${left} = $${fmt((budget - spent) / left)}` : 'Last day of the month: this is the final result.',
      ],
    };
  },
  content: {
    formula: [
      'Daily pace = spent so far ÷ day of the month',
      'Projected = daily pace × days in the month',
      'On-budget spending by today = budget ÷ days in the month × day',
      'Daily cap = (budget − spent) ÷ (days in the month − day)',
    ],
    body: [
      'Halfway through the month it is hard to tell whether you are fine or heading for trouble. This calculator takes your budget, what you have spent and the date, and projects where the month will end if you keep spending at the same daily pace.',
      'It also shows what an on-budget month would look like by today, so you can see how far ahead or behind you are, and the daily cap that gets you back on track for the days that remain.',
      'The projection is a straight line: it assumes the rest of the month looks like the start. Rent, insurance or a big bill due later in the month can break that, and so can a large purchase early on. If your spending so far includes a one-off, the true pace may be lower. Everything runs in your browser and nothing is stored.',
    ],
    faq: [
      { q: 'How is projected spending worked out?', a: 'Spent so far divided by the day gives a daily pace, times the days in the month. With $1,100 spent by day 12 of 31, the pace is $91.67 and the projection is $2,841.67.' },
      { q: 'How much am I over budget in that example?', a: 'With a $2,000 budget the projection is $841.67 over. An on-budget month would have $774.19 spent by day 12, so you are $325.81 ahead of it.' },
      { q: 'What daily cap do I need to stay on budget?', a: 'Remaining budget divided by remaining days. $900 left over 19 days is $47.37 a day.' },
      { q: 'What happens on the last day of the month?', a: 'The projection equals what you spent, and the daily cap is not shown because no days remain.' },
      { q: 'How reliable is the projection?', a: 'It is only as good as the assumption that the rest of the month resembles the start. Bills due later, or one-off early purchases, will change it.' },
    ],
    sources: [],
  },
  related: ['daily-spending-allowance', 'zero-based-budget', 'no-spend-challenge'],
  examples: [
    // pace 1100/12 = 91.6667; projected x31 = 2841.6667; diff 841.6667; on-budget 2000/31x12 = 774.1935; ahead 325.8065; cap 900/19 = 47.3684
    { values: { budget: 2000, spent: 1100, day: 12, days: 31 }, expect: { pace: 1100 / 12, projected: 1100 / 12 * 31, diff: 1100 / 12 * 31 - 2000, onBudget: 2000 / 31 * 12, ahead: 1100 - 2000 / 31 * 12, cap: 900 / 19 }, tolerance: 1e-6 },
    // day 15 of 30: pace 600/15 = 40; projected 1200; diff -300; on-budget 1500/30x15 = 750; ahead -150; cap 900/15 = 60
    { values: { budget: 1500, spent: 600, day: 15, days: 30 }, expect: { pace: 40, projected: 1200, diff: -300, onBudget: 750, ahead: -150, cap: 60 }, tolerance: 1e-9 },
    // last day (30 of 30): projected = spent = 1800; diff 300; on-budget 1500; ahead 300; no cap
    { values: { budget: 1500, spent: 1800, day: 30, days: 30 }, expect: { pace: 60, projected: 1800, diff: 300, onBudget: 1500, ahead: 300 }, tolerance: 1e-9 },
  ],
});
