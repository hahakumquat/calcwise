import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { ceilSafe } from '../../lib/helpers/everyday';

const fmt = (n: number, d = 0) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'plank-hold-progression',
  title: 'Plank Hold Progression Calculator',
  category: 'health',
  description: 'Build a week-by-week plank ladder from your current best hold to a goal hold, with weeks needed, the hold each week and total seconds per session.',
  keywords: ['plank challenge', 'how long should i plank', 'plank progression', 'plank hold plan', 'plank time goal', 'increase plank time weekly'],
  updated: '2026-12-01',
  inputs: [
    { id: 'current', label: 'Current best hold', type: 'number', default: 30, min: 1, step: 5, suffix: 's', info: 'The longest plank you can hold with good form, in seconds.' },
    { id: 'goal', label: 'Goal hold', type: 'number', default: 120, min: 1, step: 5, suffix: 's', info: 'The hold time you are aiming for, in seconds.' },
    { id: 'inc', label: 'Weekly increase', type: 'number', default: 10, min: 1, step: 1, suffix: 's', info: 'How many seconds you add to your hold each week.' },
    { id: 'sets', label: 'Sets per session', type: 'number', default: 3, min: 1, step: 1, info: 'How many holds you do in one session.' },
  ],
  outputs: [
    { id: 'weeks', label: 'Weeks to reach goal', format: 'integer', primary: true, info: 'Goal minus current, divided by the weekly increase, rounded up.' },
    { id: 'last', label: 'Hold in the final week', format: 'number', precision: 0, suffix: 's', info: 'Your target hold in the last week, capped at the goal.' },
    { id: 'lastTotal', label: 'Total plank time in the final week', format: 'number', precision: 0, suffix: 's', info: 'Final hold × sets per session.' },
  ],
  compute: (v) => {
    const cur = num(v.current), goal = num(v.goal), inc = num(v.inc), sets = num(v.sets);
    if (cur === null || goal === null || inc === null || sets === null || cur <= 0 || goal <= 0 || inc <= 0 || sets < 1) return { weeks: null };
    if (goal <= cur) return { weeks: 0, last: cur, lastTotal: cur * sets, tone: 'good', badge: 'Already there', note: 'Your current hold already meets the goal. Raise the goal to build a plan.' };
    const weeks = ceilSafe((goal - cur) / inc);
    if (weeks > 520) return { weeks: null };
    const x: number[] = [], vals: number[] = [];
    for (let n = 0; n <= weeks; n++) { x.push(n); vals.push(Math.min(goal, cur + n * inc)); }
    const last = vals[weeks];
    return {
      weeks, last, lastTotal: last * sets,
      tone: 'good',
      badge: `${weeks} ${weeks === 1 ? 'week' : 'weeks'}`,
      note: 'A planning aid, not medical advice. Stop if you feel pain, keep your form, and ask a clinician if you have health concerns.',
      chart: { type: 'line', title: 'Plank hold by week (seconds)', x, xLabel: 'Week', series: [{ name: 'Hold (s)', values: vals }], yFormat: { format: 'number', suffix: 's' } },
      steps: [
        `Weeks = (${fmt(goal)} − ${fmt(cur)}) ÷ ${fmt(inc)} = ${fmt((goal - cur) / inc, 2)}, rounded up to ${weeks}`,
        `Final hold = min(${fmt(goal)}, ${fmt(cur)} + ${weeks} × ${fmt(inc)}) = ${fmt(last)} s`,
        `Final week total = ${fmt(last)} × ${fmt(sets)} = ${fmt(last * sets)} s`,
      ],
    };
  },
  content: {
    formula: ['Weeks = ceiling of (goal − current) ÷ weekly increase', 'Hold in week n = min(goal, current + n × increase)', 'Seconds per session = hold × sets'],
    body: [
      'A plank ladder adds a small, fixed amount of time each week until you reach your goal. Going from 30 to 120 seconds at 10 seconds a week takes (120 − 30) ÷ 10 = 9 weeks.',
      'In week 4 your hold target is 30 + 4 × 10 = 70 seconds, so 3 sets add up to 210 seconds in a session. Going from 45 to 90 seconds at 5 seconds a week also takes 9 weeks.',
      'This is a planning aid and not medical advice. For other progressions, see the rep challenge and step goal ramp calculators.',
    ],
    faq: [
      { q: 'How long to go from a 30 second plank to 2 minutes?', a: 'At 10 seconds more each week it takes 9 weeks, since (120 − 30) ÷ 10 = 9.' },
      { q: 'What is the hold in week 4?', a: '30 + 4 × 10 = 70 seconds, which is 210 seconds across 3 sets.' },
      { q: 'Is this medical advice?', a: 'No. Keep good form, stop if something hurts, and ask a clinician if you have health concerns.' },
    ],
  },
  related: ['rep-challenge', 'step-goal-ramp', 'calories-burned'],
  examples: [
    // (120 - 30) / 10 = 9 weeks; final hold 120; x 3 sets = 360
    { values: { current: 30, goal: 120, inc: 10, sets: 3 }, expect: { weeks: 9, last: 120, lastTotal: 360 } },
    // (90 - 45) / 5 = 9 weeks
    { values: { current: 45, goal: 90, inc: 5, sets: 3 }, expect: { weeks: 9, last: 90 } },
    // (100 - 30) / 20 = 3.5 -> 4 weeks; final hold capped at 100
    { values: { current: 30, goal: 100, inc: 20, sets: 2 }, expect: { weeks: 4, last: 100, lastTotal: 200 } },
  ],
});
