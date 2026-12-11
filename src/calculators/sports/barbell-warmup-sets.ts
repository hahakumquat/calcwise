import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number) => String(Math.round(n * 100) / 100);

// Warm-up ladder: percent of working weight and reps. The empty bar is done first for 10.
const LADDER = [
  { pct: 40, reps: 5 },
  { pct: 60, reps: 3 },
  { pct: 80, reps: 2 },
];
const BAR_REPS = 10;

// Round half up, with a small epsilon so values like 202.5 do not fall to the lower step by float error.
const roundStep = (x: number, step: number) => Math.floor(x / step + 0.5 + 1e-9) * step;

export default defineCalculator({
  slug: 'barbell-warmup-sets',
  title: 'Barbell Warm-Up Sets Calculator',
  category: 'sports',
  description: 'Get a simple warm-up ladder for any barbell lift: the empty bar, then 40, 60 and 80 percent of your working weight, rounded to loadable plates, in lb or kg.',
  keywords: ['warm up sets calculator', 'barbell warm up calculator', 'warm-up sets for squat', 'bench press warm up', 'deadlift warm up sets', 'warm up weights'],
  updated: '2026-12-11',
  inputs: [
    { id: 'work', label: 'Working weight', type: 'number', default: 225, min: 0, step: 5, info: 'The total weight on the bar for your first working set, in the unit chosen below.' },
    { id: 'bar', label: 'Empty bar weight', type: 'number', default: 45, min: 0, step: 0.5, info: 'A standard men’s Olympic bar is 45 lb or 20 kg. Warm-up weights are never lower than this.' },
    {
      id: 'unit', label: 'Unit', type: 'select', segmented: true, default: 'lb',
      options: [{ value: 'lb', label: 'lb' }, { value: 'kg', label: 'kg' }],
      info: 'Pounds or kilograms. Use the same unit for the working weight and the bar.',
    },
    {
      id: 'step', label: 'Round to nearest', type: 'select', default: 'auto',
      options: [
        { value: 'auto', label: 'Auto (5 lb / 2.5 kg)' },
        { value: '1', label: '1' },
        { value: '2.5', label: '2.5' },
        { value: '5', label: '5' },
        { value: '10', label: '10' },
      ],
      info: 'The smallest jump you can load across both sides of the bar. Auto uses 5 lb or 2.5 kg.',
    },
  ],
  outputs: [
    { id: 'table', label: 'Warm-up sets', format: 'code', primary: true, info: 'Each line is weight × reps, in order, ending just before your working set.' },
    { id: 'totalReps', label: 'Total warm-up reps', format: 'integer', info: 'All warm-up reps, including the empty bar set.' },
    { id: 'totalSets', label: 'Warm-up sets before the working set', format: 'integer', info: 'Number of lines in the table.' },
  ],
  compute: (v) => {
    const work = num(v.work);
    const bar = num(v.bar);
    if (work === null || bar === null || work <= 0 || bar < 0) return { table: null };
    const unit = v.unit === 'kg' ? 'kg' : 'lb';
    const step = v.step === 'auto' || v.step === undefined || v.step === '' ? (unit === 'kg' ? 2.5 : 5) : num(v.step);
    if (step === null || step <= 0) return { table: null };
    if (work <= bar) {
      return { table: null, error: `Working weight must be above the ${fmt(bar)} ${unit} bar. At or below the bar there is nothing to warm up with.` };
    }

    const skipFirst = work <= 2 * bar; // light weights: the 40% row adds nothing
    const sets: { w: number; reps: number }[] = [{ w: bar, reps: BAR_REPS }];
    const steps: string[] = [`Empty bar: ${fmt(bar)} ${unit} × ${BAR_REPS}`];
    for (const row of LADDER) {
      if (row.pct === 40 && skipFirst) {
        steps.push(`40% skipped: working weight is no more than twice the bar`);
        continue;
      }
      const raw = (work * row.pct) / 100;
      const w = Math.max(bar, roundStep(raw, step));
      const last = sets[sets.length - 1];
      if (w <= last.w) {
        last.reps += row.reps; // too close to the previous set: merge the reps into it
        steps.push(`${row.pct}% = ${fmt(raw)} ${unit}, not above the previous set, so its ${row.reps} reps are added to it`);
      } else {
        sets.push({ w, reps: row.reps });
        steps.push(`${row.pct}% = ${fmt(raw)} ${unit}, rounded to ${fmt(w)} ${unit} × ${row.reps}`);
      }
    }
    const totalReps = sets.reduce((s, r) => s + r.reps, 0);

    return {
      table: sets.map((s) => `${fmt(s.w)} ${unit} × ${s.reps}`).join('\n'),
      totalReps,
      totalSets: sets.length,
      tone: 'good',
      badge: `${sets.length} warm-up sets`,
      steps,
      note: 'Percentages are a common convention, not a rule. Add or drop sets to suit how you feel.',
      chart: {
        type: 'bar',
        title: `Warm-up weights (${unit})`,
        categories: [...sets.map((s, i) => `Set ${i + 1}`), 'Working'],
        series: [{ name: unit, values: [...sets.map((s) => s.w), work] }],
        format: { format: 'number', precision: 1 },
      },
    };
  },
  content: {
    formula: [
      'Warm-up weight = working weight × 40%, 60% or 80%, rounded half up to your step',
      'Never below the empty bar; reps are 10 (bar), 5, 3 and 2',
    ],
    body: [
      'A warm-up ladder raises your heart rate and rehearses the movement with lighter loads, so your first working set is not a cold start. This calculator builds a simple one: the empty bar for 10 reps, then 40 percent for 5, 60 percent for 3 and 80 percent for 2 reps, all of your working weight.',
      'Each weight is rounded half up to the nearest step you can load, and is never lighter than the empty bar. If a rounded set lands on the same weight as the one before it, the reps are added to the earlier set instead of repeating the line.',
      'Light working weights need less. When your working weight is no more than twice the bar, the 40 percent row is skipped because it would be almost the same as the bar. The percentages are a common convention that many lifters use, not a rule, so change them to suit how your body feels that day.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          'For 225 lb on a 45 lb bar: 40 percent is 90, 60 percent is 135 and 80 percent is 180, so the ladder is 45 × 10, 90 × 5, 135 × 3, 180 × 2. That is 20 reps over 4 sets.',
          'For 135 lb: 40 percent is 54, rounded to 55; 60 percent is 81, rounded to 80; 80 percent is 108, rounded to 110. For 100 lb, 40 percent is 40, below the 45 lb bar, so it merges into the bar set as 45 × 15.',
        ],
      },
    ],
    faq: [
      { q: 'Why warm up at all?', a: 'Lighter sets raise your body temperature and let you practise the movement before the heavy work. Many lifters find the first working set feels smoother as a result.' },
      { q: 'How many warm-up sets do I need for light weights?', a: 'Fewer. When your working weight is no more than twice the bar, this calculator skips the 40 percent row. For 90 lb on a 45 lb bar you get 55 × 3 and 70 × 2 after the bar set.' },
      { q: 'Are 40, 60 and 80 percent the right numbers?', a: 'They are a common convention, not a rule. Some lifters use fewer, closer jumps and others add a fifth set. Treat the table as a starting point.' },
      { q: 'What if a warm-up weight is lighter than the bar?', a: 'It is raised to the bar weight and merged with the bar set. For 100 lb on a 45 lb bar the 40 percent weight (40 lb) becomes the bar, so the bar set is 45 × 15.' },
      { q: 'How is the rounding done?', a: 'Half up to your chosen step. For example 202.5 rounds to 205 with a 5 lb step.' },
    ],
    sources: [],
  },
  related: ['plate-calculator', 'one-rep-max', 'progressive-overload'],
  examples: [
    // 225, bar 45, step 5: 90, 135, 180 -> reps 10+5+3+2 = 20, 4 sets.
    { values: { work: 225, bar: 45, unit: 'lb', step: 'auto' }, expect: { table: '45 lb × 10\n90 lb × 5\n135 lb × 3\n180 lb × 2', totalReps: 20, totalSets: 4 } },
    // 135: 54 -> 55, 81 -> 80, 108 -> 110.
    { values: { work: 135, bar: 45, unit: 'lb', step: 'auto' }, expect: { table: '45 lb × 10\n55 lb × 5\n80 lb × 3\n110 lb × 2', totalReps: 20, totalSets: 4 } },
    // 100: 40 -> 45 (bar), merged into bar set (10+5); 60 -> 60; 80 -> 80.
    { values: { work: 100, bar: 45, unit: 'lb', step: 'auto' }, expect: { table: '45 lb × 15\n60 lb × 3\n80 lb × 2', totalReps: 20, totalSets: 3 } },
    // 90 = 2 x bar: 40% skipped; 54 -> 55, 72 -> 70; reps 10+3+2 = 15.
    { values: { work: 90, bar: 45, unit: 'lb', step: 'auto' }, expect: { table: '45 lb × 10\n55 lb × 3\n70 lb × 2', totalReps: 15, totalSets: 3 } },
    // 100 kg, bar 20, step 2.5: 40, 60, 80 exactly.
    { values: { work: 100, bar: 20, unit: 'kg', step: 'auto' }, expect: { table: '20 kg × 10\n40 kg × 5\n60 kg × 3\n80 kg × 2', totalReps: 20, totalSets: 4 } },
  ],
});
