import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const f0 = (n: number) => Math.round(n).toLocaleString('en-US');
const f2 = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'watch-hours-goal-pace',
  title: 'Watch Hours Goal Pace Calculator',
  category: 'other',
  description: 'Estimate how many days it takes to reach a watch hours goal from your hours so far, average view duration and views per day.',
  keywords: ['watch hours calculator', 'how long to reach 4000 watch hours', 'watch time goal', 'youtube watch hours pace', 'average view duration'],
  updated: '2026-12-02',
  inputs: [
    { id: 'target', label: 'Target watch hours', type: 'number', default: 4000, min: 1, max: 100000000, step: 100, suffix: 'h', info: 'Your own goal. We make no claim about any platform rule; enter the number you are aiming for.' },
    { id: 'sofar', label: 'Hours so far', type: 'number', default: 1150, min: 0, max: 100000000, step: 10, suffix: 'h', info: 'Watch hours you have already earned toward the goal.' },
    { id: 'avgMin', label: 'Average view duration', type: 'number', default: 3.5, min: 0, max: 100000, step: 0.1, suffix: 'min', info: 'Average minutes watched per view.' },
    { id: 'views', label: 'Views per day', type: 'number', default: 220, min: 0, max: 1000000000, step: 10, info: 'Average views you get per day, assumed steady.' },
  ],
  outputs: [
    { id: 'days', label: 'Days to reach goal', format: 'number', precision: 0, suffix: 'days', primary: true, info: 'Hours still needed divided by hours per day, rounded up.' },
    { id: 'perDay', label: 'Watch hours per day', format: 'number', precision: 2, suffix: 'h', info: 'Views per day × average minutes ÷ 60.' },
    { id: 'left', label: 'Hours still needed', format: 'number', precision: 0, suffix: 'h', info: 'Target minus hours so far.' },
  ],
  compute: (v) => {
    const t = num(v.target), so = num(v.sofar), m = num(v.avgMin), vw = num(v.views);
    if (t === null || so === null || m === null || vw === null) return { days: null, note: 'Fill in every field.' };
    if (t <= 0) return { days: null, error: 'Target must be above 0.' };
    if (so < 0 || m < 0 || vw < 0) return { days: null, error: 'Values cannot be negative.' };
    const perDay = (vw * m) / 60;
    const left = Math.max(0, t - so);
    if (left === 0) return { days: 0, perDay, left: 0, tone: 'good', badge: 'Goal reached', note: 'Your hours so far already meet the target.' };
    if (perDay <= 0) return { days: 'Never', perDay, left, tone: 'bad', badge: 'No progress', note: 'With no views or no watch time per view, the goal is never reached. Enter views and a view duration above 0.' };
    const exact = left / perDay;
    const days = Math.ceil(exact);
    return {
      days, perDay, left,
      tone: 'ok',
      badge: `About ${f0(days)} days`,
      note: `At ${f2(perDay)} watch hours a day, the remaining ${f0(left)} hours take about ${f2(exact)} days, rounded up to ${f0(days)}. This assumes steady views, so real growth will change it.`,
      chart: {
        type: 'bar', title: 'Watch hours', categories: ['So far', 'Still needed', 'Target'],
        series: [{ name: 'Hours', values: [so, left, t] }], format: { format: 'integer' }, highlight: 1,
      },
      steps: [
        `Hours per day = ${f0(vw)} × ${f2(m)} ÷ 60 = ${f2(perDay)}`,
        `Hours left = ${f0(t)} − ${f0(so)} = ${f0(left)}`,
        `Days = ${f0(left)} ÷ ${f2(perDay)} = ${f2(exact)}, rounded up = ${f0(days)}`,
      ],
    };
  },
  content: {
    formula: ['Watch hours per day = views per day × average view duration (min) ÷ 60', 'Days to goal = (target − hours so far) ÷ watch hours per day, rounded up'],
    body: [
      'If you are chasing a watch time goal, the question is how long at your current pace. Enter your target, the hours you have so far, your average view duration and your daily views to get a days estimate.',
      '220 views a day at 3.5 minutes each is 12.83 watch hours a day. With 1,150 of 4,000 hours done, 2,850 remain, and 2,850 ÷ 12.83 is 222.08, so about 223 days.',
      'The target is whatever you set; this tool makes no claim about any platform rule. It assumes views and view duration stay steady, so growth or a slump will move the date. Nothing you enter leaves your browser.',
    ],
    faq: [
      { q: 'How long to reach 4,000 watch hours?', a: 'With 1,150 hours so far, 220 views a day and a 3.5 minute average view, you gain 12.83 hours a day and need 223 days for the remaining 2,850 hours.' },
      { q: 'How are watch hours per day calculated?', a: 'Views per day times average minutes per view, divided by 60. 220 × 3.5 ÷ 60 = 12.83.' },
      { q: 'Is the 4,000 hour target a platform rule?', a: 'It is only the default number in the box. Enter any target you like; we do not state platform requirements.' },
    ],
    sources: [],
  },
  related: ['social-engagement-rate', 'clicks-per-second'],
  examples: [
    // perDay = 220*3.5/60 = 12.8333; left = 2850; 2850/12.8333 = 222.08 -> 223
    { values: { target: 4000, sofar: 1150, avgMin: 3.5, views: 220 }, expect: { days: 223, left: 2850, perDay: 770 / 60 }, tolerance: 1e-9 },
    // perDay = 1000*6/60 = 100; left 100; 1 day
    { values: { target: 4000, sofar: 3900, avgMin: 6, views: 1000 }, expect: { days: 1, perDay: 100, left: 100 }, tolerance: 1e-9 },
  ],
});
