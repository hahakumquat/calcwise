import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const LB_PER_KG = 1 / 0.45359237;

export default defineCalculator({
  slug: 'weighted-blanket-weight',
  title: 'Weighted Blanket Weight Calculator',
  category: 'everyday',
  description: 'Find the weighted blanket weight for your body weight using the common percent rule, and see which available blanket size comes closest.',
  metaDescription: 'Work out what weighted blanket to buy from your body weight with the common 10 percent rule, then see the nearest size you can actually buy. Free calculator.',
  updated: '2026-11-28',
  keywords: ['weighted blanket weight calculator', 'what size weighted blanket', 'weighted blanket 10 percent rule', 'how heavy should a weighted blanket be', 'weighted blanket by body weight'],
  inputs: [
    { id: 'body', label: 'Body weight', type: 'number', unit: 'mass', units: ['lb', 'kg'], defaultUnit: 'lb', default: 150, min: 0, info: 'The weight of the person who will use the blanket.' },
    { id: 'pct', label: 'Percent of body weight', type: 'number', default: 10, min: 1, max: 30, step: 0.5, suffix: '%', help: 'A common rule of thumb. Many people try 7 to 12.', info: 'Ten percent of body weight is a widely repeated rule of thumb, and many people try a range like 7 to 12 percent. It is not a medical figure, so change it to what feels right.' },
    { id: 'sizes', label: 'Blanket weights available (lb)', type: 'list', default: '5, 10, 12, 15, 20, 25', placeholder: 'e.g. 5, 10, 12, 15, 20, 25', help: 'Weights in pounds, separated by commas.', info: 'The sizes the shop or brand sells, in pounds. Edit the list to match what you are looking at.' },
  ],
  outputs: [
    { id: 'targetLb', label: 'Target blanket weight (lb)', format: 'number', precision: 1, primary: true, suffix: 'lb', info: 'Body weight times the percent, in pounds.' },
    { id: 'targetKg', label: 'Target blanket weight (kg)', format: 'number', precision: 1, suffix: 'kg', info: 'The same target in kilograms.' },
    { id: 'nearest', label: 'Nearest available weight (lb)', format: 'number', precision: 1, suffix: 'lb', info: 'The listed weight with the smallest gap from the target. If two are equally close, the lighter one is shown.' },
    { id: 'below', label: 'Closest at or below target (lb)', format: 'number', precision: 1, suffix: 'lb', info: 'The heaviest listed weight that does not exceed the target. Blank if every listed weight is heavier.' },
  ],
  compute: (v) => {
    const kg = num(v.body);
    const p = num(v.pct);
    if (kg === null || p === null) return { targetLb: null };
    if (kg <= 0) return { targetLb: null, error: 'Body weight must be above zero.' };
    if (p < 1 || p > 30) return { targetLb: null, error: 'Percent must be between 1 and 30.' };
    const list = (Array.isArray(v.sizes) ? (v.sizes as number[]) : []).filter((x) => Number.isFinite(x) && x > 0);
    const targetKg = (kg * p) / 100;
    const target = targetKg * LB_PER_KG;
    const sorted = [...list].sort((a, b) => a - b);
    let nearest: number | null = null;
    for (const w of sorted) {
      if (nearest === null || Math.abs(w - target) < Math.abs(nearest - target) - 1e-9) nearest = w;
    }
    let below: number | null = null;
    for (const w of sorted) if (w <= target + 1e-9) below = w;
    const note = list.length === 0 ? 'Add at least one blanket weight to see the nearest size.' : below === null ? 'Every listed blanket is heavier than your target.' : undefined;
    return {
      targetLb: target, targetKg, nearest, below,
      note,
      chart: list.length
        ? {
            type: 'bar',
            title: 'Gap from target by blanket weight (lb)',
            categories: sorted.map((w) => `${w} lb`),
            series: [{ name: 'Gap from target', values: sorted.map((w) => Math.round(Math.abs(w - target) * 10) / 10) }],
            format: { format: 'number', precision: 1 },
            highlight: nearest === null ? undefined : sorted.indexOf(nearest),
          }
        : undefined,
      steps: [
        `Target = ${(kg * LB_PER_KG).toFixed(1)} lb × ${p}% = ${target.toFixed(1)} lb (${targetKg.toFixed(1)} kg)`,
        nearest === null ? 'No blanket weights listed.' : `Nearest listed weight = ${nearest} lb (gap ${Math.abs(nearest - target).toFixed(1)} lb)`,
        below === null ? 'No listed weight is at or below the target.' : `Closest at or below = ${below} lb`,
      ],
    };
  },
  content: {
    formula: ['Target = body weight × percent ÷ 100', 'Nearest = listed weight with the smallest gap from the target (a tie goes lighter)', 'Closest at or below = heaviest listed weight not above the target'],
    body: [
      'A widely repeated rule of thumb says a weighted blanket should weigh about 10 percent of the body weight of the person using it. Many people try a range, such as 7 to 12 percent, and pick what feels comfortable. This calculator does the arithmetic and lets you change the percent.',
      'For example, at 150 lb and 10 percent the target is 15.0 lb, and a 15 lb blanket is both the nearest and the closest at or below. At 12 percent the target is 18.0 lb. The gaps are 3 lb to a 15 lb blanket and 2 lb to a 20 lb one, so 20 lb is nearest, while 15 lb is the closest at or below.',
      'This is arithmetic only, not health advice. Weighted blankets are not for infants or young children, and anyone with breathing, circulation or mobility concerns should ask a clinician before using one.',
    ],
    faq: [
      { q: 'How heavy should a weighted blanket be for 150 lb?', a: 'At the 10 percent rule of thumb, 15.0 lb. At 7 percent it is 10.5 lb and at 12 percent it is 18.0 lb.' },
      { q: 'Is 10 percent of body weight a rule?', a: 'It is a common rule of thumb, not a medical standard. Many people try something between 7 and 12 percent and choose what feels comfortable.' },
      { q: 'What if no blanket matches my target exactly?', a: 'The page shows the nearest listed weight and the closest one at or below the target, so you can pick whether to go a little heavier or lighter.' },
      { q: 'What does it show for 68 kg?', a: 'At 10 percent the target is 6.8 kg, which is about 15.0 lb, so a 15 lb blanket is nearest.' },
      { q: 'Can children use weighted blankets?', a: 'Not infants or young children. Anyone with breathing, circulation or mobility concerns should ask a clinician first. This page only does arithmetic.' },
    ],
  },
  related: ['sleep', 'sleep-debt'],
  examples: [
    { values: { body: 150 / LB_PER_KG, pct: 10, sizes: [5, 10, 12, 15, 20, 25] }, expect: { targetLb: 15, nearest: 15, below: 15 }, tolerance: 1e-6 },
    { values: { body: 150 / LB_PER_KG, pct: 12, sizes: [5, 10, 12, 15, 20, 25] }, expect: { targetLb: 18, nearest: 20, below: 15 }, tolerance: 1e-6 },
    { values: { body: 68, pct: 10, sizes: [5, 10, 12, 15, 20, 25] }, expect: { targetKg: 6.8, nearest: 15 }, tolerance: 1e-6 },
  ],
});
