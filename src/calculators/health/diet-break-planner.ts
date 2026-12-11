import { defineCalculator } from '../../lib/types';
import { formatDate, num, parseDate } from '../../lib/math';
import { addDays } from '../../lib/helpers/health';
import { ceilSafe } from '../../lib/helpers/everyday';

const MASS = ['kg', 'lb'];
const round9 = (x: number) => Math.round(x * 1e9) / 1e9;

export default defineCalculator({
  slug: 'diet-break-planner',
  title: 'Diet Break Planner Calculator',
  category: 'health',
  description: 'Plan a weight loss calendar with scheduled diet breaks. See the dieting weeks, number of breaks, total weeks and finish date from your goal and pace.',
  keywords: ['diet break calculator', 'how long to lose weight with diet breaks', 'diet break planner', 'maintenance break weight loss', 'weight loss timeline with breaks'],
  updated: '2026-12-11',
  inputs: [
    { id: 'lose', label: 'Weight to lose', type: 'number', unit: 'mass', units: MASS, defaultUnit: 'kg', default: 10, info: 'How much weight you want to lose in total.' },
    { id: 'rate', label: 'Loss per week while dieting', type: 'number', unit: 'mass', units: MASS, defaultUnit: 'kg', default: 0.5, info: 'The weekly loss you plan for. This is your own input, not a recommendation. Ask a clinician what suits you.' },
    { id: 'block', label: 'Weeks of dieting per block', type: 'number', default: 8, min: 1, max: 52, step: 1, info: 'How many weeks you diet before each break.' },
    { id: 'breakLen', label: 'Break length', type: 'number', suffix: 'weeks', default: 2, min: 1, max: 8, step: 1, info: 'Weeks at maintenance between blocks. The plan assumes no loss during a break.' },
    { id: 'start', label: 'Start date', type: 'date', default: '2027-01-04', info: 'The first day of your first dieting week.' },
  ],
  outputs: [
    { id: 'dietWeeks', label: 'Dieting weeks needed', format: 'integer', suffix: 'weeks', primary: true, info: 'Weight to lose ÷ loss per week, rounded up.' },
    { id: 'breaks', label: 'Number of breaks', format: 'integer', info: 'One between each pair of dieting blocks, so blocks minus 1.' },
    { id: 'totalWeeks', label: 'Total weeks with breaks', format: 'integer', suffix: 'weeks', info: 'Dieting weeks plus breaks × break length.' },
    { id: 'extraWeeks', label: 'Extra weeks from breaks', format: 'integer', suffix: 'weeks', info: 'Breaks × break length.' },
    { id: 'finish', label: 'Finish date', format: 'text', info: 'Start date plus total weeks × 7 days.' },
  ],
  compute: (v) => {
    const lose = num(v.lose);
    const rate = num(v.rate);
    const block = num(v.block);
    const breakLen = num(v.breakLen);
    const start = parseDate(v.start);
    if (lose === null || rate === null || block === null || breakLen === null || !start) return { dietWeeks: null };
    if (lose <= 0 || rate <= 0 || block < 1 || breakLen < 1) return { dietWeeks: null };
    const b = Math.round(block);
    const bl = Math.round(breakLen);
    const dietWeeks = ceilSafe(round9(lose / rate));
    const blocks = Math.ceil(dietWeeks / b);
    const breaks = blocks - 1;
    const extraWeeks = breaks * bl;
    const totalWeeks = dietWeeks + extraWeeks;
    const finish = formatDate(addDays(start, totalWeeks * 7));
    // Week-by-week plan: share of the goal reached after each week (0 to 1), with and without breaks.
    const cats: string[] = [];
    const withBreaks: number[] = [];
    const without: number[] = [];
    let dieted = 0;
    const stride = Math.max(1, Math.ceil(totalWeeks / 40));
    for (let w = 0; w <= totalWeeks; w++) {
      if (w > 0) {
        const pos = (w - 1) % (b + bl);
        if (pos < b && dieted < dietWeeks) dieted++;
      }
      if (w % stride === 0 || w === totalWeeks) {
        cats.push(String(w));
        withBreaks.push(Math.min(1, (dieted * rate) / lose) * 100);
        without.push(Math.min(1, (w * rate) / lose) * 100);
      }
    }
    return {
      dietWeeks,
      breaks,
      totalWeeks,
      extraWeeks,
      finish,
      tone: 'ok',
      badge: `${totalWeeks} weeks in all`,
      note: `${dietWeeks} dieting weeks in ${blocks} ${blocks === 1 ? 'block' : 'blocks'} with ${breaks} ${breaks === 1 ? 'break' : 'breaks'} of ${bl} ${bl === 1 ? 'week' : 'weeks'} finishes on ${finish}. This plans the calendar only. It makes no claim that breaks help, and it is not medical advice.`,
      chart: {
        type: 'line',
        title: 'Share of goal reached (%)',
        x: cats.map(Number),
        xLabel: 'Week',
        yFormat: { format: 'number', suffix: '%' },
        series: [
          { name: 'With breaks', values: withBreaks },
          { name: 'No breaks', values: without },
        ],
      },
      steps: [
        `Dieting weeks = ${lose} ÷ ${rate} = ${round9(lose / rate)}, rounded up to ${dietWeeks}`,
        `Blocks = ${dietWeeks} ÷ ${b} = ${blocks} (rounded up), so ${breaks} ${breaks === 1 ? 'break' : 'breaks'}`,
        `Total = ${dietWeeks} + ${breaks} × ${bl} = ${totalWeeks} weeks`,
        `Finish = start + ${totalWeeks} × 7 days = ${finish}`,
      ],
    };
  },
  content: {
    formula: [
      'Dieting weeks = ceiling of (weight to lose ÷ loss per week)',
      'Breaks = ceiling of (dieting weeks ÷ weeks per block) − 1',
      'Total weeks = dieting weeks + breaks × break length',
    ],
    body: [
      'Some people plan a short break at maintenance calories between blocks of dieting. This calculator only lays out the calendar. It adds the break weeks to the dieting weeks and gives you a finish date.',
      'With the defaults, losing 10 kg at 0.5 kg a week takes 20 dieting weeks. In 8-week blocks that is 3 blocks and 2 breaks. Two 2-week breaks add 4 weeks, so the plan takes 24 weeks and finishes on 21 June 2027 from a 4 January start.',
      'The calculator assumes no weight change during a break. It does not say whether breaks help, or what loss rate is right for you. Ask a clinician about both. This is not medical advice.',
    ],
    faq: [
      { q: 'Do diet breaks work better?', a: 'This page makes no claim either way. It only plans the calendar, so you can see how breaks change the finish date.' },
      { q: 'What is a safe loss rate?', a: 'Ask a clinician. The weekly loss is your own input, and the page does not judge it.' },
      { q: 'Why does a break add no loss?', a: 'That is the assumption, as breaks are at maintenance. If you expect some change, lower the weekly loss rate to average it out.' },
      { q: 'How is the number of breaks counted?', a: 'A break goes between two dieting blocks, so there is no break after the last one. With 20 dieting weeks in 8-week blocks, there are 3 blocks and 2 breaks.' },
      { q: 'Is this medical advice?', a: 'No. It is planning arithmetic on the numbers you enter.' },
    ],
    sources: [],
  },
  related: ['weight-loss-goal', 'weight-change-rate', 'tdee', 'weekly-calorie-budget'],
  examples: [
    // 10 ÷ 0.5 = 20 dieting weeks; blocks ceil(20 ÷ 8) = 3; breaks 2; extra 2 × 2 = 4; total 24;
    // 2027-01-04 + 168 days = Mon 2027-06-21.
    { values: { lose: 10, rate: 0.5, block: 8, breakLen: 2, start: '2027-01-04' }, expect: { dietWeeks: 20, breaks: 2, totalWeeks: 24, extraWeeks: 4, finish: 'Mon, June 21, 2027' }, tolerance: 1e-9 },
    // 6 ÷ 0.4 = 15 weeks; block 15 so 1 block, 0 breaks; total 15; 2027-01-04 + 105 days = 2027-04-19 (Mon).
    { values: { lose: 6, rate: 0.4, block: 15, breakLen: 2, start: '2027-01-04' }, expect: { dietWeeks: 15, breaks: 0, totalWeeks: 15, extraWeeks: 0, finish: 'Mon, April 19, 2027' }, tolerance: 1e-9 },
  ],
});
