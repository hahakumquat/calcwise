import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 1) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'jump-rope-calories',
  title: 'Jump Rope Calories Calculator',
  category: 'health',
  description: 'Estimate calories burned and jumps for a jump rope session from your weight, minutes and MET value, and how long it takes to skip off a 250 kcal snack.',
  keywords: ['jump rope calories', 'how many calories does jump rope burn', 'jump rope 10 minutes', 'skipping rope calories calculator', 'jump rope MET'],
  updated: '2026-12-01',
  inputs: [
    { id: 'weight', label: 'Body weight', type: 'number', unit: 'mass', units: ['kg', 'lb'], defaultUnit: 'kg', default: 70, min: 1, info: 'Your body weight. Heavier people burn more calories doing the same work.' },
    { id: 'duration', label: 'Jump rope time', type: 'number', unit: 'time', units: ['min', 'h'], defaultUnit: 'min', default: 10, min: 0, info: 'Time actually spent jumping, not counting rest breaks.' },
    { id: 'met', label: 'Effort (MET)', type: 'number', default: 11.8, min: 1, max: 20, step: 0.1, info: 'Metabolic equivalent of the activity. The Compendium of Physical Activities lists about 11.8 for vigorous rope jumping at a moderate pace (roughly 100 to 120 skips a minute), with lower values for slow pace and higher for fast. Verify against the Compendium and edit; it is an estimate.' },
    { id: 'rate', label: 'Jumps per minute', type: 'number', default: 110, min: 1, step: 5, info: 'Your pace in jumps (skips) per minute. Used only to count total jumps.' },
  ],
  outputs: [
    { id: 'kcal', label: 'Calories burned', primary: true, precision: 0, suffix: 'kcal', info: 'MET × body weight in kg × hours. Total energy including what you would burn at rest; an estimate only.' },
    { id: 'jumps', label: 'Total jumps', format: 'integer', info: 'Jumps per minute × minutes.' },
    { id: 'perHour', label: 'Burn rate', precision: 0, suffix: 'kcal/hour', info: 'MET × body weight in kg.' },
    { id: 'snackMin', label: 'Minutes to burn a 250 kcal snack', precision: 1, suffix: 'min', info: '250 ÷ calories burned per minute.' },
  ],
  compute: (v) => {
    const kg = num(v.weight), sec = num(v.duration), met = num(v.met), rate = num(v.rate);
    if (kg === null || sec === null || met === null || rate === null) return { kcal: null };
    if (kg <= 0 || sec < 0 || met <= 0 || rate <= 0) return { kcal: null };
    const mins = sec / 60;
    const perHour = met * kg;
    const kcal = perHour * (sec / 3600);
    const jumps = rate * mins;
    const snackMin = (250 / perHour) * 60;
    const times = [5, 10, 20, 30];
    return {
      kcal,
      jumps,
      perHour,
      snackMin,
      tone: 'ok',
      badge: `${fmt(jumps, 0)} jumps`,
      chart: {
        type: 'bar',
        title: 'Estimated calories by session length',
        categories: times.map((t) => `${t} min`),
        series: [{ name: 'kcal', values: times.map((t) => +(perHour * t / 60).toFixed(1)) }],
        format: { format: 'integer', suffix: 'kcal' },
      },
      steps: [
        `Burn rate = ${fmt(met)} MET × ${fmt(kg)} kg = ${fmt(perHour, 0)} kcal per hour`,
        `Calories burned = ${fmt(perHour, 0)} × ${fmt(sec / 3600, 3)} h = ${fmt(kcal, 0)} kcal`,
        `Jumps = ${fmt(rate, 0)} × ${fmt(mins)} min = ${fmt(jumps, 0)}`,
      ],
      note: 'An estimate only: MET values are averages, and rope speed, technique, fitness and body all change the real figure. Not medical advice. Ask a doctor before starting vigorous exercise if you have any health concerns.',
    };
  },
  content: {
    formula: [
      'Calories burned = MET × body weight (kg) × time (hours)',
      'Total jumps = jumps per minute × minutes',
      'Minutes to burn 250 kcal = 250 ÷ (MET × body weight in kg ÷ 60)',
    ],
    body: [
      'A MET compares an activity with sitting still, which counts as 1. The Compendium of Physical Activities lists vigorous rope jumping at about 11.8 METs for a moderate pace. Multiply by your weight in kilograms and the hours jumped. For a 70 kg person skipping 10 minutes, that is 11.8 × 70 × 10/60 = 137.7 kcal.',
      'The MET is editable because pace changes it: slower skipping is rated lower and fast skipping higher. Check the Compendium for the value that fits your effort. The jump count uses your pace, so 110 jumps a minute for 10 minutes is 1,100 jumps.',
      'This is an estimate, not medical advice. Rope jumping is high impact, so ask a doctor if you have any health concerns. Everything runs in your browser and nothing is saved.',
    ],
    sections: [],
    faq: [
      { q: 'How many calories does 10 minutes of jump rope burn?', a: 'For a 70 kg person at 11.8 MET, about 138 kcal (11.8 × 70 × 10/60 = 137.7). It is an estimate.' },
      { q: 'How many jumps is that?', a: 'At 110 jumps a minute, 10 minutes is 1,100 jumps.' },
      { q: 'How long to burn off a 250 kcal snack?', a: 'At those defaults the burn rate is 826 kcal an hour, about 13.8 a minute, so a 250 kcal snack takes about 18.2 minutes.' },
      { q: 'How many calories in 30 minutes?', a: 'Three times the 10 minute figure for the same person, about 413 kcal. Few people keep a steady pace for that long without breaks, so real burn is often lower.' },
    ],
    sources: [{ label: 'Compendium of Physical Activities (MET values)', url: 'https://pacompendium.com/' }],
  },
  related: ['calories-burned', 'snow-shoveling-calories', 'food-burn-off', 'step-goal-ramp'],
  examples: [
    // 11.8 x 70 = 826 kcal/h; x 10/60 = 137.6667; jumps 110 x 10 = 1100; snack 250/826 x 60 = 18.1598 min
    { values: { weight: 70, duration: 600, met: 11.8, rate: 110 }, expect: { kcal: 137.666667, jumps: 1100, perHour: 826, snackMin: 18.159806 }, tolerance: 1e-4 },
    // 8.8 x 60 = 528 kcal/h; x 0.5 h = 264; jumps 100 x 30 = 3000; snack 250/528 x 60 = 28.409091
    { values: { weight: 60, duration: 1800, met: 8.8, rate: 100 }, expect: { kcal: 264, jumps: 3000, perHour: 528, snackMin: 28.409091 }, tolerance: 1e-4 },
  ],
});
