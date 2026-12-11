import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

// Percent of the training max for sets 1 to 3 in each week of a 5/3/1 style cycle.
const WEEKS = [
  { name: 'Week 1', pcts: [65, 75, 85], reps: '5 / 5 / 5+' },
  { name: 'Week 2', pcts: [70, 80, 90], reps: '3 / 3 / 3+' },
  { name: 'Week 3', pcts: [75, 85, 95], reps: '5 / 3 / 1+' },
  { name: 'Week 4 (deload)', pcts: [40, 50, 60], reps: '5 / 5 / 5' },
];

// Round half up, with a small epsilon so 270 x 75% = 202.5 becomes 205 and not 200 by float error.
const roundStep = (x: number, step: number) => Math.floor(x / step + 0.5 + 1e-9) * step;
const fmt = (n: number) => String(Math.round(n * 100) / 100);

export default defineCalculator({
  slug: 'wendler-531-weights',
  title: '5/3/1 Calculator: Weights From Your 1RM',
  category: 'sports',
  description: 'Enter your one-rep max and get a 5/3/1 style four-week table of working weights from a training max, rounded to your plates, in lb or kg.',
  keywords: ['5/3/1 calculator', '531 calculator', 'wendler 531 calculator', '5/3/1 training max', '531 weights', 'training max calculator', 'wendler percentages'],
  updated: '2026-12-11',
  inputs: [
    { id: 'orm', label: 'One-rep max', type: 'number', default: 300, min: 1, step: 5, info: 'Your true or estimated one-rep max for the lift, in the unit chosen below. The one-rep max calculator can estimate it from a set of reps.' },
    { id: 'tmPct', label: 'Training max % of 1RM', type: 'number', default: 90, min: 80, max: 95, step: 1, suffix: '%', info: 'The training max is a deliberately conservative number so reps stay clean. 90% is the usual choice and 85% suits a slower start. Range 80 to 95.' },
    {
      id: 'unit', label: 'Unit', type: 'select', segmented: true, default: 'lb',
      options: [{ value: 'lb', label: 'lb' }, { value: 'kg', label: 'kg' }],
      info: 'Only used for labels. Pick the unit your one-rep max is in.',
    },
    {
      id: 'step', label: 'Round to nearest', type: 'select', default: '5',
      options: [{ value: '5', label: '5 (lb plates)' }, { value: '2.5', label: '2.5 (kg plates)' }, { value: '1', label: '1' }, { value: '10', label: '10' }],
      info: 'Weights are rounded half up to a multiple of this number, so they can be loaded with your smallest plates.',
    },
  ],
  outputs: [
    { id: 'tm', label: 'Training max', format: 'text', primary: true, info: 'One-rep max times the training max percent, shown rounded to your step. The percentages below use the unrounded value.' },
    { id: 'w1', label: 'Week 1 (5/5/5+)', format: 'text', info: '65%, 75% and 85% of the training max for sets of 5, 5 and 5 or more.' },
    { id: 'w2', label: 'Week 2 (3/3/3+)', format: 'text', info: '70%, 80% and 90% of the training max for sets of 3, 3 and 3 or more.' },
    { id: 'w3', label: 'Week 3 (5/3/1+)', format: 'text', info: '75%, 85% and 95% of the training max for sets of 5, 3 and 1 or more.' },
    { id: 'w4', label: 'Week 4 deload (5/5/5)', format: 'text', info: '40%, 50% and 60% of the training max for three easy sets of 5.' },
  ],
  compute: (v) => {
    const orm = num(v.orm), pct = num(v.tmPct), step = Number(v.step);
    const unit = v.unit === 'kg' ? 'kg' : 'lb';
    if (orm === null || pct === null || orm <= 0 || pct < 80 || pct > 95 || !(step > 0)) return { tm: null };
    const tm = (orm * pct) / 100;
    const rows = WEEKS.map((w) => w.pcts.map((p) => roundStep((tm * p) / 100, step)));
    const out: Record<string, string> = {};
    rows.forEach((r, i) => (out[`w${i + 1}`] = r.map(fmt).join(' / ') + ` ${unit}`));
    return {
      tm: `${fmt(roundStep(tm, step))} ${unit}`,
      ...out,
      tone: 'good',
      badge: `Top set ${fmt(rows[2][2])} ${unit} in week 3`,
      note: `Training max = ${fmt(orm)} × ${fmt(pct)}% = ${fmt(tm)} ${unit}. Last sets are "or more" reps, so stop one or two reps short of failure.`,
      chart: {
        type: 'bar',
        title: `Working weights by week (${unit})`,
        categories: WEEKS.map((w) => w.name.replace(' (deload)', '')),
        series: [0, 1, 2].map((s) => ({ name: `Set ${s + 1}`, values: rows.map((r) => r[s]) })),
        format: { format: 'number', precision: 1 },
      },
      steps: [
        `Training max = ${fmt(orm)} × ${fmt(pct)}% = ${fmt(tm)} ${unit}`,
        ...WEEKS.map((w, i) => `${w.name}: ${w.pcts.map((p) => p + '%').join(' / ')} → ${rows[i].map(fmt).join(' / ')} ${unit} for ${w.reps}`),
      ],
    };
  },
  content: {
    formula: ['Training max = one-rep max × training max %', 'Set weight = training max × set %, rounded half up to your step', 'Weeks: 65/75/85, 70/80/90, 75/85/95 and 40/50/60 %'],
    body: [
      'This is a 5/3/1 style table. Strength programs in this family run on a training max rather than a true max, and then lift a set percentage of it in a four-week cycle: a week of fives, a week of threes, a week of 5, 3 and 1, and an easy deload week.',
      'The training max is set below your real max, 90% by default, so the heavy sets stay fast and clean. The percentages are applied to the unrounded training max and only the final set weights are rounded, so a 202.5 lb target becomes 205 lb, not 200.',
      'The last set of each of the first three weeks is written with a plus, such as 5+. That means as many good reps as you can, beyond the minimum, leaving a rep or two in reserve. The deload week uses three easy sets of 5.',
      'This calculator only builds the table. It does not model when to raise your training max between cycles, and it does not cover the accessory work or the other templates in the book. It also skips warm-ups, so pair it with the warm-up sets calculator.',
    ],
    faq: [
      { q: 'What is a training max?', a: 'A deliberately conservative number, usually 90% of your one-rep max, that the percentages are based on. With a 300 lb max and 90% it is 270 lb.' },
      { q: 'What does 5+ mean?', a: 'Do at least 5 reps on that set and keep going while your form stays good, leaving a rep or two in reserve. The same idea applies to 3+ and 1+.' },
      { q: 'What are the week 1 weights for a 300 lb max?', a: 'With a 90% training max (270 lb) and 5 lb rounding: 175, 205 and 230 lb. The middle set is 270 × 75% = 202.5, which rounds half up to 205.' },
      { q: 'When do I add weight?', a: 'This calculator does not model progression. Many lifters raise the training max a small amount after each four-week cycle, then enter the new one-rep max here.' },
    ],
    sources: [{ label: 'Jim Wendler, 5/3/1: The Simplest and Most Effective Training System for Raw Strength (2009)' }],
  },
  related: ['one-rep-max', 'plate-calculator', 'barbell-warmup-sets', 'wilks-score', 'progressive-overload'],
  examples: [
    // TM = 300 x 0.9 = 270. Wk1: 175.5->175 (rounds 35.1 to 35), 202.5->205, 229.5->230 (45.9->46).
    { values: { orm: 300, tmPct: 90, unit: 'lb', step: '5' }, expect: { tm: '270 lb', w1: '175 / 205 / 230 lb', w2: '190 / 215 / 245 lb', w3: '205 / 230 / 255 lb', w4: '110 / 135 / 160 lb' } },
    // TM = 225 x 0.85 = 191.25 (shows 190).
    { values: { orm: 225, tmPct: 85, unit: 'lb', step: '5' }, expect: { tm: '190 lb', w1: '125 / 145 / 165 lb', w2: '135 / 155 / 170 lb', w3: '145 / 165 / 180 lb', w4: '75 / 95 / 115 lb' } },
    // TM = 405 x 0.9 = 364.5 (shows 365 by round half up).
    { values: { orm: 405, tmPct: 90, unit: 'lb', step: '5' }, expect: { tm: '365 lb', w1: '235 / 275 / 310 lb', w2: '255 / 290 / 330 lb', w3: '275 / 310 / 345 lb', w4: '145 / 180 / 220 lb' } },
  ],
});
