import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const m = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'interval-workout-time',
  title: 'Interval Workout Time Calculator',
  seoTitle: 'Interval Workout Time Calculator',
  metaDescription: 'Total your HIIT or Tabata session: enter work and rest seconds, rounds, warm-up and cool-down to get total minutes and the work-to-rest ratio.',
  category: 'health',
  description: 'Add up the total time of an interval workout from work and rest seconds, rounds, warm-up and cool-down, and see the work-to-rest ratio.',
  updated: '2026-11-30',
  keywords: ['interval workout time', 'hiit timer calculator', 'tabata total time', 'work to rest ratio', 'interval training calculator', 'hiit workout length'],
  inputs: [
    { id: 'work', label: 'Work interval', type: 'number', suffix: 'sec', default: 40, min: 0, step: 5, info: 'Seconds of hard effort in each round.' },
    { id: 'rest', label: 'Rest interval', type: 'number', suffix: 'sec', default: 20, min: 0, step: 5, info: 'Seconds of rest after each work interval. Use 0 for no rest.' },
    { id: 'rounds', label: 'Rounds', type: 'number', default: 8, min: 1, step: 1, info: 'How many work-plus-rest rounds you repeat.' },
    { id: 'warmup', label: 'Warm-up', type: 'number', suffix: 'min', default: 5, min: 0, step: 1, info: 'Minutes before the intervals start.' },
    { id: 'cooldown', label: 'Cool-down', type: 'number', suffix: 'min', default: 5, min: 0, step: 1, info: 'Minutes after the last round.' },
  ],
  outputs: [
    { id: 'total', label: 'Total session time', precision: 2, suffix: 'min', primary: true, info: 'Interval block + warm-up + cool-down.' },
    { id: 'block', label: 'Interval block', precision: 2, suffix: 'min', info: '(Work + rest) × rounds ÷ 60.' },
    { id: 'hard', label: 'Time spent working', precision: 2, suffix: 'min', info: 'Work seconds × rounds ÷ 60.' },
    { id: 'ratio', label: 'Work-to-rest ratio', precision: 2, info: 'Work seconds ÷ rest seconds. 2 means work is twice as long as rest.' },
    { id: 'ratioText', label: 'Ratio', format: 'text', info: 'The same ratio written as work : rest.' },
  ],
  compute: (v) => {
    const work = num(v.work), rest = num(v.rest), rounds = num(v.rounds), wu = num(v.warmup), cd = num(v.cooldown);
    if (work === null || rest === null || rounds === null || wu === null || cd === null) return { total: null };
    if (work < 0 || rest < 0 || rounds < 1 || wu < 0 || cd < 0 || work + rest <= 0) return { total: null };
    const block = ((work + rest) * rounds) / 60;
    const hard = (work * rounds) / 60;
    const restMin = (rest * rounds) / 60;
    const total = block + wu + cd;
    const noRest = rest === 0;
    const ratio = noRest ? null : work / rest;
    const r2 = (n: number) => (Math.round(n * 100) / 100).toString();
    const ratioText = noRest ? 'No rest' : `${r2(work / rest)} : 1`;
    return {
      total, block, hard, ratio, ratioText,
      badge: `${m(total)} min in total`,
      chart: {
        type: 'donut',
        title: 'Where the session time goes',
        slices: [
          { label: 'Work', value: hard },
          { label: 'Rest', value: restMin },
          { label: 'Warm-up', value: wu },
          { label: 'Cool-down', value: cd },
        ].filter((s) => s.value > 0),
        format: { format: 'number', suffix: 'min' },
        centerLabel: 'Total',
        centerValue: `${m(total)} min`,
      },
      steps: [
        `Interval block: (${work} + ${rest}) × ${rounds} ÷ 60 = ${m(block)} min`,
        `Time working: ${work} × ${rounds} ÷ 60 = ${m(hard)} min`,
        `Total: ${m(block)} + ${wu} + ${cd} = ${m(total)} min`,
        noRest ? 'Ratio: no rest between work intervals' : `Ratio: ${work} ÷ ${rest} = ${m(work / rest)}, written ${ratioText}`,
      ],
      note: 'This totals time only. How hard to work and whether a session suits you is your call, and not medical advice.',
    };
  },
  content: {
    formula: [
      'Interval block (min) = (work + rest) × rounds ÷ 60',
      'Time working (min) = work × rounds ÷ 60',
      'Total (min) = interval block + warm-up + cool-down',
      'Work-to-rest ratio = work ÷ rest',
    ],
    body: [
      'Interval sessions are short, but the warm-up and cool-down can nearly double the clock time. This calculator adds it all up so you know how long to set aside.',
      'Enter the seconds of work and rest in one round, how many rounds you plan, and your warm-up and cool-down minutes. Classic Tabata is 20 seconds of work, 10 of rest and 8 rounds, which is a 4 minute block.',
      'The work-to-rest ratio shows how work compares with rest. A ratio of 2 : 1 means you work twice as long as you rest. With no rest the calculator says so instead of dividing by zero.',
      'To estimate energy used, try the calories burned calculator. This page only does the time arithmetic.',
    ],
    faq: [
      { q: 'How long is a 40/20 workout with 8 rounds?', a: '(40 + 20) × 8 ÷ 60 = 8.00 minutes for the block. With a 5 minute warm-up and 5 minute cool-down the total is 18.00 minutes, of which 5.33 minutes is hard work.' },
      { q: 'What is a work-to-rest ratio?', a: 'Work seconds divided by rest seconds. 40 seconds on and 20 off is 2 : 1, and 30 on and 30 off is 1 : 1.' },
      { q: 'What if I take no rest?', a: 'The ratio shows "No rest" because dividing by zero has no meaning. The block time is still work × rounds ÷ 60.' },
      { q: 'Is this a workout plan?', a: 'No. It only adds up time. Choose effort and intervals to suit you, and speak to a health professional if you are unsure about exercise.' },
    ],
    sources: [
      { label: 'CDC: adult physical activity guidelines', url: 'https://www.cdc.gov/physical-activity-basics/guidelines/adults.html' },
    ],
  },
  related: ['calories-burned', 'heart-rate-zones', 'workout-volume', 'weekly-activity-minutes', 'workout-session-length'],
  examples: [
    // block (40+20) x 8 / 60 = 8; hard 40 x 8 / 60 = 5.3333; total 8 + 5 + 5 = 18; ratio 40/20 = 2
    { values: { work: 40, rest: 20, rounds: 8, warmup: 5, cooldown: 5 }, expect: { block: 8, hard: 5.3333333, total: 18, ratio: 2, ratioText: '2 : 1' }, tolerance: 1e-6 },
    // block 60 x 10 / 60 = 10; hard 30 x 10 / 60 = 5; total 10 + 10 + 5 = 25; ratio 1
    { values: { work: 30, rest: 30, rounds: 10, warmup: 10, cooldown: 5 }, expect: { block: 10, hard: 5, total: 25, ratio: 1 }, tolerance: 1e-6 },
    // block 60 x 12 / 60 = 12; hard 45 x 12 / 60 = 9; total 12 + 5 + 5 = 22; ratio 3
    { values: { work: 45, rest: 15, rounds: 12, warmup: 5, cooldown: 5 }, expect: { block: 12, hard: 9, total: 22, ratio: 3 }, tolerance: 1e-6 },
  ],
});
