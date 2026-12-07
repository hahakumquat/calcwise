import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { ceilSafe } from '../../lib/helpers/everyday';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
const M_PER: Record<string, number> = { m: 1, yd: 0.9144 };

export default defineCalculator({
  slug: 'swim-laps-for-distance',
  title: 'Swim Lengths for a Distance Calculator',
  category: 'sports',
  description: 'Find how many pool lengths and laps you need to swim a goal distance such as 1500 m or a mile, and how long it takes at your pace per 100.',
  keywords: ['how many laps is a mile', '1500 m in a 25 m pool', 'swim laps calculator', 'pool lengths for distance', 'swimming laps to distance'],
  updated: '2026-12-01',
  inputs: [
    { id: 'pool', label: 'Pool length', type: 'number', default: 25, min: 1, step: 1, info: 'The length of one length of your pool. 25 m and 25 yd are the most common.' },
    { id: 'poolUnit', label: 'Pool unit', type: 'select', segmented: true, default: 'm', options: [{ value: 'm', label: 'm' }, { value: 'yd', label: 'yd' }], info: 'Metres or yards.' },
    { id: 'goal', label: 'Goal distance', type: 'number', default: 1500, min: 1, step: 50, info: 'How far you want to swim, in the unit chosen below.' },
    { id: 'goalUnit', label: 'Goal unit', type: 'select', default: 'pool', options: [{ value: 'pool', label: 'Same unit as pool' }, { value: 'mi', label: 'Miles' }, { value: 'km', label: 'Kilometres' }], info: 'Use miles or kilometres as a preset, or leave as the pool unit.' },
    { id: 'pace', label: 'Pace per 100', type: 'number', default: 120, min: 20, step: 5, suffix: 's', info: 'Seconds you take per 100 of the pool unit. 120 s is 2:00 per 100.' },
  ],
  outputs: [
    { id: 'lengths', label: 'Pool lengths', format: 'integer', primary: true, info: 'Goal ÷ pool length, rounded up to whole lengths.' },
    { id: 'laps', label: 'Laps (down and back)', format: 'number', precision: 1, info: 'Lengths ÷ 2. A lap is two lengths in most pools.' },
    { id: 'minutes', label: 'Time at your pace', format: 'number', precision: 1, suffix: 'min', info: 'Goal ÷ 100 × pace ÷ 60, ignoring turns.' },
    { id: 'swum', label: 'Distance actually swum', format: 'number', precision: 1, info: 'Whole lengths × pool length, in the pool unit.' },
  ],
  compute: (v) => {
    const p = num(v.pool), g = num(v.goal), pace = num(v.pace);
    const pu = typeof v.poolUnit === 'string' && M_PER[v.poolUnit] ? v.poolUnit : 'm';
    const gu = v.goalUnit === 'mi' || v.goalUnit === 'km' ? v.goalUnit : 'pool';
    if (p === null || g === null || pace === null || p <= 0 || g <= 0 || pace <= 0) return { lengths: null };
    const goalM = gu === 'mi' ? g * 1609.344 : gu === 'km' ? g * 1000 : g * M_PER[pu];
    const goalPool = goalM / M_PER[pu];
    const lengths = ceilSafe(goalPool / p);
    const laps = lengths / 2;
    const minutes = (goalPool / 100) * pace / 60;
    const swum = lengths * p;
    return {
      lengths, laps, minutes, swum,
      tone: 'good',
      badge: `${lengths} lengths`,
      note: 'A lap is two lengths in most pools. Turns and rests are not counted in the time. See the swim pace per 100 calculator.',
      chart: {
        type: 'bar',
        title: `Goal vs swum (${pu})`,
        categories: ['Goal', 'Whole lengths'],
        series: [{ name: pu, values: [+goalPool.toFixed(1), +swum.toFixed(1)] }],
        format: { format: 'number', suffix: pu },
        highlight: 1,
      },
      steps: [
        `Goal = ${fmt(goalPool)} ${pu}`,
        `Lengths = ${fmt(goalPool)} ÷ ${fmt(p)} = ${fmt(goalPool / p)}, rounded up to ${lengths}`,
        `Laps = ${lengths} ÷ 2 = ${fmt(laps, 1)}`,
        `Time = ${fmt(goalPool)} ÷ 100 × ${fmt(pace, 0)} s ÷ 60 = ${fmt(minutes, 1)} min`,
      ],
    };
  },
  content: {
    formula: ['Lengths = ceiling of goal ÷ pool length', 'Laps = lengths ÷ 2', 'Time (min) = goal ÷ 100 × pace per 100 (s) ÷ 60'],
    body: [
      'Divide the goal distance by the pool length and round up to whole lengths. Half that is the number of laps if you count a lap as down and back.',
      'Example: 1,500 m in a 25 m pool is 60 lengths, or 30 laps. At 120 seconds per 100, that takes 1500 ÷ 100 × 120 ÷ 60 = 30 minutes. A mile in a 25 m pool is 1,609.344 ÷ 25 = 64.37, so 65 lengths. A mile in a 25 yd pool is 1,760 ÷ 25 = 70.4, so 71 lengths.',
      'Some pools count a lap as one length, so check the lane sign. The time ignores turns and rests. See the swim pace per 100 calculator for pace, and the pool volume calculator for pool size.',
    ],
    faq: [
      { q: 'How many lengths is 1500 m in a 25 m pool?', a: '1500 ÷ 25 is 60 lengths, which is 30 laps down and back.' },
      { q: 'How many lengths is a mile?', a: 'In a 25 m pool, 65 lengths (64.37 rounded up). In a 25 yd pool, 71 lengths (70.4 rounded up).' },
      { q: 'How long does 1500 m take?', a: 'At 120 seconds per 100, 30 minutes.' },
    ],
  },
  related: ['swim-pace-per-100', 'pool-volume', 'track-laps'],
  examples: [
    // 1500/25=60 lengths; 30 laps; 15 x 120 / 60 = 30 min
    { values: { pool: 25, poolUnit: 'm', goal: 1500, goalUnit: 'pool', pace: 120 }, expect: { lengths: 60, laps: 30, minutes: 30 }, tolerance: 1e-9 },
    // 1609.344/25 = 64.37 -> 65
    { values: { pool: 25, poolUnit: 'm', goal: 1, goalUnit: 'mi', pace: 120 }, expect: { lengths: 65 }, tolerance: 1e-9 },
    // 1760/25 = 70.4 -> 71
    { values: { pool: 25, poolUnit: 'yd', goal: 1, goalUnit: 'mi', pace: 120 }, expect: { lengths: 71 }, tolerance: 1e-9 },
  ],
});
