import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'body-fat-goal-weight',
  title: 'Goal Weight at a Target Body Fat',
  seoTitle: 'Goal Weight at a Target Body Fat Calculator',
  metaDescription: 'Find the weight you would be at a lower body fat percentage if you keep your lean mass, how much fat to lose and how many weeks it takes at your pace.',
  updated: '2026-11-29',
  category: 'health',
  description: 'Enter your weight, current body fat and target body fat to get your goal weight, the fat to lose and the weeks it takes, assuming you keep your lean mass.',
  keywords: ['goal weight body fat', 'target body fat weight', 'weight at 15% body fat', 'body fat goal calculator', 'cutting calculator', 'how much weight to lose for body fat'],
  inputs: [
    { id: 'weight', label: 'Current weight', type: 'number', unit: 'mass', units: ['kg', 'lb', 'st'], defaultUnit: 'lb', default: 200, min: 0, info: 'Your body weight today.' },
    { id: 'bodyFat', label: 'Current body fat', type: 'number', suffix: '%', default: 25, min: 2, max: 70, step: 0.5, info: 'Your body fat percentage from a scan, calipers or the body fat calculator. Any method has an error of a few points.' },
    { id: 'target', label: 'Target body fat', type: 'number', suffix: '%', default: 15, min: 2, max: 70, step: 0.5, info: 'The body fat percentage you want to reach. It must be lower than your current figure.' },
    { id: 'rate', label: 'Weekly loss rate (optional)', type: 'number', unit: 'mass', units: ['kg', 'lb'], defaultUnit: 'lb', default: 1, min: 0, optional: true, help: 'Leave blank to skip the timeline.', info: 'How much weight you plan to lose each week. This is your own pace, not a recommendation; the weeks shown are a straight division.' },
  ],
  outputs: [
    { id: 'goal', label: 'Goal weight', primary: true, unit: 'mass', units: ['kg', 'lb'], defaultUnit: 'lb', precision: 1, info: 'Lean mass divided by (1 minus target body fat), assuming your lean mass stays the same.' },
    { id: 'toLose', label: 'Weight to lose', unit: 'mass', units: ['kg', 'lb'], defaultUnit: 'lb', precision: 1, info: 'Current weight minus goal weight, all of it fat if lean mass is kept.' },
    { id: 'lean', label: 'Lean mass (kept)', unit: 'mass', units: ['kg', 'lb'], defaultUnit: 'lb', precision: 1, info: 'Weight x (1 minus current body fat): muscle, bone, organs and water.' },
    { id: 'fatNow', label: 'Fat mass now', unit: 'mass', units: ['kg', 'lb'], defaultUnit: 'lb', precision: 1, info: 'Weight x current body fat.' },
    { id: 'weeks', label: 'Weeks at your pace', precision: 1, suffix: 'weeks', info: 'Weight to lose divided by your weekly rate. Shown when a rate is entered.' },
  ],
  compute: (v) => {
    const kg = num(v.weight);
    const bf = num(v.bodyFat);
    const tg = num(v.target);
    const rate = num(v.rate);
    if (kg === null || bf === null || tg === null || kg <= 0) return { goal: null };
    if (bf <= 0 || bf >= 100 || tg <= 0 || tg >= 100) return { goal: null, error: 'Body fat percentages must be between 0 and 100.' };
    if (tg >= bf) return { goal: null, error: 'Your target body fat must be lower than your current body fat.' };
    const fat = kg * (bf / 100);
    const lean = kg - fat;
    const goal = lean / (1 - tg / 100);
    const toLose = kg - goal;
    const weeks = rate !== null && rate > 0 ? toLose / rate : null;
    return {
      goal,
      toLose,
      lean,
      fatNow: fat,
      weeks,
      tone: 'ok',
      badge: `${(toLose / kg * 100).toFixed(1)}% of body weight to lose`,
      note: 'An estimate that assumes you keep all your lean mass. In practice some muscle is usually lost too, so the real goal weight is a little higher. Not medical advice.',
      chart: {
        type: 'bar',
        title: 'Body composition now and at goal',
        categories: ['Now', 'Goal'],
        series: [
          { name: 'Lean mass', values: [lean, lean] },
          { name: 'Fat mass', values: [fat, goal - lean] },
        ],
        stacked: true,
        format: { unit: 'mass' },
      },
      steps: [
        `Fat now = ${kg.toFixed(1)} kg x ${bf}% = ${fat.toFixed(1)} kg, so lean mass = ${lean.toFixed(1)} kg`,
        `Goal weight = ${lean.toFixed(1)} / (1 - ${tg}%) = ${goal.toFixed(1)} kg`,
        `Weight to lose = ${kg.toFixed(1)} - ${goal.toFixed(1)} = ${toLose.toFixed(1)} kg`,
        weeks === null ? 'Enter a weekly rate to see the timeline.' : `Weeks = ${toLose.toFixed(1)} / ${rate!.toFixed(2)} kg a week = ${weeks.toFixed(1)}`,
      ],
    };
  },
  content: {
    formula: ['Lean mass = weight x (1 - body fat %)', 'Goal weight = lean mass / (1 - target body fat %)', 'Weight to lose = weight - goal weight', 'Weeks = weight to lose / weekly rate'],
    body: [
      'Body fat percentage is fat mass divided by total weight, so it changes as you lose weight. To find the weight at which you would reach a target percentage, hold your lean mass fixed and ask what total weight makes that lean mass the right share. That is lean mass divided by one minus the target.',
      'For example, someone at 200 lb and 25% body fat carries 50 lb of fat and 150 lb of lean mass. At 15% body fat the 150 lb of lean mass is 85% of the total, so the goal weight is 150 / 0.85 = 176.5 lb, about 23.5 lb lighter. At 1 lb a week that is about 23.5 weeks.',
      'The result depends on the starting body fat figure, and consumer methods can be off by several points. The no-muscle-loss assumption is also optimistic, so treat the answer as a planning estimate. Use the body fat and lean body mass calculators to check your starting numbers.',
      'This is an estimate for fitness tracking, not medical advice. Talk to a doctor before a big change in diet or exercise.',
    ],
    faq: [
      { q: 'How do I find my weight at a target body fat?', a: 'Multiply your weight by your body fat to get fat mass, subtract it for lean mass, then divide lean mass by (1 minus the target body fat). At 200 lb, 25% now and 15% target, that is 150 / 0.85 = 176.5 lb.' },
      { q: 'Why is my goal weight not just weight minus the fat I want to lose?', a: 'Because the percentage is measured against your new, lower weight. Losing fat shrinks the total, so you need to lose more than the difference in percentage points suggests.' },
      { q: 'Does this account for losing muscle?', a: 'No. It assumes all lean mass is kept. If you lose some muscle, you will be lighter at the same body fat, so your real goal weight would be lower.' },
      { q: 'What weekly loss rate should I enter?', a: 'That is your choice. The calculator just divides the weight to lose by it, so 1 lb a week for 23.5 lb gives 23.5 weeks. Ask a professional what pace suits you.' },
    ],
    sources: [{ label: 'National Institute of Diabetes and Digestive and Kidney Diseases: Healthy eating and physical activity for life' }],
  },
  related: ['body-fat', 'lean-body-mass', 'weight-loss-goal', 'bmi', 'tdee'],
  examples: [
    // 100 kg at 25%: fat 25, lean 75; goal 75 / 0.85 = 88.2353; lose 11.7647; 11.7647 / 0.5 = 23.5294 weeks.
    { values: { weight: 100, bodyFat: 25, target: 15, rate: 0.5 }, expect: { goal: 88.2353, toLose: 11.7647, lean: 75, fatNow: 25, weeks: 23.5294 }, tolerance: 1e-4 },
    // 80 kg at 20%: fat 16, lean 64; goal 64 / 0.88 = 72.7273; lose 7.2727.
    { values: { weight: 80, bodyFat: 20, target: 12 }, expect: { goal: 72.7273, toLose: 7.2727, lean: 64 }, tolerance: 1e-4 },
  ],
});
