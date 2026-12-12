import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const round9 = (x: number) => Math.round(x * 1e9) / 1e9;

export default defineCalculator({
  slug: 'reverse-diet-plan',
  title: 'Reverse Diet Calculator',
  category: 'health',
  description: 'Plan a reverse diet as a calorie staircase. Enter your current and maintenance calories, the weekly step and hold time to see each step and the total weeks.',
  keywords: ['reverse diet calculator', 'reverse diet plan', 'how to reverse diet', 'reverse dieting calories by week', 'post diet calorie increase'],
  updated: '2026-12-12',
  inputs: [
    { id: 'current', label: 'Current daily calories', type: 'number', suffix: 'kcal', default: 1800, min: 0, step: 50, info: 'What you eat on a typical day now.' },
    { id: 'maint', label: 'Maintenance calories', type: 'number', suffix: 'kcal', default: 2400, min: 0, step: 50, info: 'Your estimated maintenance. The plan stops here. Estimate it with the TDEE calculator.' },
    { id: 'inc', label: 'Increase per step', type: 'number', suffix: 'kcal', default: 100, min: 1, step: 25, info: 'How many daily calories you add at each step. This is your own choice, not a recommendation.' },
    { id: 'hold', label: 'Weeks to hold each step', type: 'number', suffix: 'weeks', default: 1, min: 1, max: 12, step: 1, info: 'How long you stay at each calorie level before the next rise.' },
  ],
  outputs: [
    { id: 'totalWeeks', label: 'Total weeks to maintenance', format: 'integer', suffix: 'weeks', primary: true, info: 'Number of steps × weeks held per step.' },
    { id: 'stepCount', label: 'Number of steps', format: 'integer', info: 'Gap to maintenance ÷ increase per step, rounded up.' },
    { id: 'firstDaily', label: 'Daily calories at the first step', format: 'integer', suffix: 'kcal', info: 'Current calories plus one increase, capped at maintenance.' },
    { id: 'firstWeekly', label: 'Weekly calories at the first step', format: 'integer', suffix: 'kcal', info: '7 × the first step’s daily calories.' },
  ],
  compute: (v) => {
    const current = num(v.current);
    const maint = num(v.maint);
    const inc = num(v.inc);
    const holdRaw = num(v.hold);
    if (current === null || maint === null || inc === null || holdRaw === null) return { totalWeeks: null };
    if (current <= 0 || maint <= 0 || inc <= 0 || holdRaw < 1) return { totalWeeks: null };
    const hold = Math.round(holdRaw);
    if (current >= maint) {
      return {
        totalWeeks: 0,
        stepCount: 0,
        firstDaily: current,
        firstWeekly: current * 7,
        tone: 'ok',
        badge: 'Already at maintenance',
        note: 'Your current calories are at or above your maintenance estimate, so there are no steps to plan.',
      };
    }
    const steps = Math.ceil(round9((maint - current) / inc));
    const totalWeeks = steps * hold;
    const level = (i: number) => Math.min(maint, current + i * inc);
    const firstDaily = level(1);
    const firstWeekly = firstDaily * 7;
    // Staircase: one bar per week, or one per step when the plan is long.
    const byWeek = totalWeeks <= 40;
    const categories: string[] = [];
    const values: number[] = [];
    if (byWeek) {
      for (let w = 1; w <= totalWeeks; w++) {
        categories.push(`Wk ${w}`);
        values.push(level(Math.ceil(w / hold)));
      }
    } else {
      for (let i = 1; i <= steps; i++) {
        categories.push(`Step ${i}`);
        values.push(level(i));
      }
    }
    const last = level(steps);
    return {
      totalWeeks,
      stepCount: steps,
      firstDaily,
      firstWeekly,
      tone: 'ok',
      badge: `${totalWeeks} ${totalWeeks === 1 ? 'week' : 'weeks'} to maintenance`,
      note: `${steps} ${steps === 1 ? 'step' : 'steps'} of up to ${inc} kcal, each held ${hold} ${hold === 1 ? 'week' : 'weeks'}, reaching ${last} kcal a day. The final step is capped at maintenance. Evidence for reverse dieting is mixed, so treat this as a calendar, not a promise. Not medical advice.`,
      chart: {
        type: 'bar',
        title: byWeek ? 'Daily calories by week' : 'Daily calories by step',
        categories,
        series: [{ name: 'Daily calories', values }],
        format: { format: 'integer', suffix: ' kcal' },
      },
      steps: [
        `Steps = (${maint} − ${current}) ÷ ${inc} = ${round9((maint - current) / inc)}, rounded up to ${steps}`,
        `Total weeks = ${steps} × ${hold} = ${totalWeeks}`,
        `First step = ${current} + ${inc} = ${firstDaily} kcal a day, or ${firstWeekly} kcal a week`,
        `Last step = the smaller of ${maint} and ${current} + ${steps} × ${inc}, which is ${last} kcal`,
      ],
    };
  },
  content: {
    formula: [
      'Steps = ceiling of (maintenance − current) ÷ increase',
      'Total weeks = steps × weeks held per step',
      'Calories at step i = the smaller of maintenance and (current + i × increase)',
    ],
    body: [
      'A reverse diet raises calories in small steps after a period of eating less, rather than jumping straight to maintenance. This calculator lays out that staircase: how many steps, how many weeks, and what you eat at each one.',
      'With the defaults, going from 1,800 to 2,400 kcal in steps of 100 takes 6 steps. Held one week each, that is 6 weeks. Hold each step for 2 weeks and it is 12. With steps of 150 you land exactly on 2,400 in 4 steps. With steps of 250 you need 3 steps, and the last one is capped at 2,400 (2,050, 2,300, then 2,400, not 2,550).',
      'Slow rises are common practice, but the evidence for reverse dieting is mixed. This page plans the calendar only and does not say it will help. Weigh yourself regularly and look at the weekly average rather than single days. Ask a clinician or dietitian about your own plan. This is not medical advice.',
    ],
    faq: [
      { q: 'Does reverse dieting work?', a: 'The evidence is mixed. Slow calorie rises are common practice, but this page makes no claim that it helps. It only plans the steps.' },
      { q: 'How many steps will I need?', a: 'The gap to maintenance divided by your increase, rounded up. From 1,800 to 2,400 at 100 kcal a step, that is 600 ÷ 100 = 6 steps.' },
      { q: 'What happens if the last step overshoots?', a: 'It is capped at maintenance. With 250 kcal steps from 1,800 to 2,400 you get 2,050, 2,300, then 2,400, not 2,550.' },
      { q: 'How do I know my maintenance calories?', a: 'Use the TDEE calculator for an estimate, then adjust from what your weight actually does. It stays an estimate.' },
      { q: 'How should I track my weight?', a: 'Weigh yourself regularly and use the weekly average, as single days swing with water and food. The weekly weigh-in average calculator does this for you.' },
      { q: 'Is this medical advice?', a: 'No. It is planning arithmetic on the numbers you enter. Ask a clinician or dietitian about your own situation.' },
    ],
    sources: [],
  },
  related: ['tdee', 'diet-break-planner', 'weekly-weigh-in-average', 'calorie-surplus-bulk'],
  examples: [
    // (2400 − 1800) ÷ 100 = 6 steps; hold 1 → 6 weeks; first step 1900 × 7 = 13300
    { values: { current: 1800, maint: 2400, inc: 100, hold: 1 }, expect: { stepCount: 6, totalWeeks: 6, firstDaily: 1900, firstWeekly: 13300 }, tolerance: 1e-9 },
    // hold 2 → 6 × 2 = 12 weeks
    { values: { current: 1800, maint: 2400, inc: 100, hold: 2 }, expect: { stepCount: 6, totalWeeks: 12 }, tolerance: 1e-9 },
    // 600 ÷ 150 = 4 exactly; 4 weeks
    { values: { current: 1800, maint: 2400, inc: 150, hold: 1 }, expect: { stepCount: 4, totalWeeks: 4, firstDaily: 1950, firstWeekly: 13650 }, tolerance: 1e-9 },
    // 600 ÷ 250 = 2.4 → 3 steps; steps 2050, 2300, 2400 (capped)
    { values: { current: 1800, maint: 2400, inc: 250, hold: 1 }, expect: { stepCount: 3, totalWeeks: 3, firstDaily: 2050, firstWeekly: 14350 }, tolerance: 1e-9 },
    // already at maintenance: 0 steps
    { values: { current: 2400, maint: 2400, inc: 100, hold: 1 }, expect: { stepCount: 0, totalWeeks: 0 }, tolerance: 1e-9 },
  ],
});
