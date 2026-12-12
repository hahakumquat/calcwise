import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const eggMin = (M: number, Te: number, Tw: number, Ty: number) => 0.451 * Math.pow(M, 2 / 3) * Math.log((0.76 * (Tw - Te)) / (Tw - Ty));
const mmss = (min: number) => {
  const s = Math.round(min * 60);
  return `${Math.floor(s / 60)} min ${String(s % 60)} s`;
};

export default defineCalculator({
  slug: 'egg-boil-time',
  title: 'Boiled Egg Time Calculator by Yolk Doneness',
  category: 'food',
  description: 'How long to boil an egg for a jammy, soft or hard yolk? Enter egg weight, start temperature and water temperature for an estimated time in minutes.',
  keywords: ['how long to boil an egg', 'jammy egg time', 'soft boiled egg time', 'hard boiled egg time', 'egg boil time calculator'],
  updated: '2026-12-12',
  inputs: [
    { id: 'mass', label: 'Egg weight', type: 'number', suffix: 'g', default: 57, min: 20, max: 100, step: 1, info: 'Weight of the egg in its shell. A US large egg is about 57 g, a medium about 49 g and an extra large about 64 g.' },
    { id: 'tegg', label: 'Egg start temperature', type: 'number', suffix: '°C', default: 4, min: 0, max: 30, step: 1, info: 'About 4 °C straight from the fridge, about 20 °C from the counter.' },
    { id: 'twater', label: 'Water temperature', type: 'number', suffix: '°C', default: 100, min: 80, max: 100, step: 1, help: 'Water boils below 100 °C at altitude. See the boiling point calculator.', info: 'Temperature of the water the egg sits in. Use 100 at sea level, or less at altitude where water boils cooler.' },
    { id: 'preset', label: 'Yolk doneness', type: 'select', default: '65', info: 'The yolk centre temperature you are aiming for.', options: [
      { value: '63', label: 'Jammy, 63 °C' },
      { value: '65', label: 'Soft, 65 °C' },
      { value: '82', label: 'Hard, 82 °C' },
      { value: 'custom', label: 'Custom temperature' },
    ] },
    { id: 'custom', label: 'Target yolk temperature', type: 'number', suffix: '°C', default: 70, min: 40, max: 95, step: 1, showWhen: { input: 'preset', is: 'custom' }, info: 'The temperature at the centre of the yolk when you take the egg out.' },
  ],
  outputs: [
    { id: 'minutes', label: 'Cooking time', format: 'number', precision: 2, suffix: 'min', primary: true, info: 'Estimated minutes in the water, counted from when the egg goes in.' },
    { id: 'clock', label: 'In minutes and seconds', format: 'text', info: 'The same time rounded to the nearest second.' },
  ],
  compute: (v) => {
    const M = num(v.mass), Te = num(v.tegg), Tw = num(v.twater);
    const Ty = v.preset === 'custom' ? num(v.custom) : Number(v.preset);
    if (M === null || Te === null || Tw === null || Ty === null || Number.isNaN(Ty)) return { minutes: null };
    if (M < 20 || M > 100) return { minutes: null, error: 'Enter an egg weight from 20 to 100 g.' };
    if (!(Te < Ty && Ty < Tw) || 0.76 * (Tw - Te) <= Tw - Ty) return { minutes: null, error: 'The target yolk temperature must be above the egg start temperature and well below the water temperature.' };
    const t = eggMin(M, Te, Tw, Ty);
    const opts: [string, number][] = [['Jammy 63', 63], ['Soft 65', 65], ['Hard 82', 82]];
    const valid = opts.filter(([, T]) => T < Tw && 0.76 * (Tw - Te) > Tw - T && T > Te);
    return {
      minutes: t,
      clock: mmss(t),
      tone: 'ok',
      badge: mmss(t),
      chart: {
        type: 'bar',
        title: 'Estimated minutes by doneness (same egg and water)',
        categories: valid.map(([l]) => `${l} °C`),
        series: [{ name: 'Minutes', values: valid.map(([, T]) => +eggMin(M, Te, Tw, T).toFixed(2)) }],
        format: { format: 'number', precision: 1, suffix: 'min' },
      },
      steps: [
        `M^(2/3) = ${fmt(M)}^(2/3) = ${fmt(+Math.pow(M, 2 / 3).toFixed(3))}`,
        `ln(0.76 × (${fmt(Tw)} − ${fmt(Te)}) ÷ (${fmt(Tw)} − ${fmt(Ty)})) = ${fmt(+Math.log((0.76 * (Tw - Te)) / (Tw - Ty)).toFixed(5))}`,
        `t = 0.451 × ${fmt(+Math.pow(M, 2 / 3).toFixed(3))} × that = ${fmt(+t.toFixed(2))} min`,
      ],
      note: 'This is a physics-based estimate for a whole egg dropped into already boiling water, not a guarantee. Egg shape, pot size and how many eggs you add change the result, so treat it as a starting point and adjust by a few seconds.',
    };
  },
  content: {
    formula: ['t = 0.451 × M^(2/3) × ln(0.76 × (T_water − T_egg) ÷ (T_water − T_yolk))', 't in minutes, M in grams, temperatures in °C'],
    body: [
      'Egg cooking time depends on how fast heat reaches the middle of the yolk, which depends on the size of the egg, how cold it starts and how hot the water is. This calculator uses a commonly cited physics approximation, often attributed to the physicist Charles D. H. Williams, that treats the egg as a sphere of uniform material.',
      'Pick a yolk doneness, such as jammy (about 63 °C), soft (about 65 °C) or hard (about 82 °C), or enter your own centre temperature. The result is an estimate in minutes and seconds for an egg lowered into water that is already at your chosen temperature.',
      'At altitude water boils below 100 °C, which slows cooking, so lower the water temperature to match. See the boiling point by altitude calculator for the figure.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['For a 57 g egg from the fridge (4 °C) in 100 °C water and a 65 °C yolk: 57^(2/3) = 14.81 and ln(0.76 × 96 ÷ 35) = 0.7346, so t = 0.451 × 14.81 × 0.7346 = 4.91 min, about 4 min 54 s. For a 82 °C yolk the time is 9.35 min.'] },
    ],
    faq: [
      { q: 'How long to boil a jammy egg?', a: 'For a 57 g egg from the fridge in 100 °C water and a 63 °C yolk, the estimate is 4.54 min, about 4 min 32 s.' },
      { q: 'How long to boil a soft egg?', a: 'About 4.91 min, or 4 min 54 s, for a 65 °C yolk with the same 57 g fridge-cold egg in 100 °C water.' },
      { q: 'How long for a hard-boiled egg?', a: 'About 9.35 min, or 9 min 21 s, for an 82 °C yolk with the same egg and water.' },
      { q: 'Why does the formula need a start temperature?', a: 'A colder egg takes longer to heat through. The same egg from a 20 °C counter at a 65 °C yolk takes about 3.69 min instead of 4.91 min.' },
      { q: 'How accurate is it?', a: 'It is an approximation based on a simple model, so real times can differ by several seconds. Shape, pot size and the number of eggs all matter.' },
    ],
    sources: [{ label: 'Egg cooking time approximation attributed to Charles D. H. Williams (physics of egg boiling); an estimate, not a safety guideline' }],
  },
  related: ['boiling-point-altitude', 'egg-size-substitution', 'cooking-converter'],
  examples: [
    // 57^(2/3) = 14.811; ln(0.76*96/35) = 0.73456; 0.451*14.811*0.73456 = 4.9067 min = 294.4 s -> 4 min 54 s
    { values: { mass: 57, tegg: 4, twater: 100, preset: '65' }, expect: { minutes: 4.906694, clock: '4 min 54 s' }, tolerance: 1e-5 },
    // jammy: ln(0.76*96/37) = 0.67870...; t = 4.5355 min = 272 s -> 4 min 32 s
    { values: { mass: 57, tegg: 4, twater: 100, preset: '63' }, expect: { minutes: 4.535502, clock: '4 min 32 s' }, tolerance: 1e-5 },
    // hard: ln(0.76*96/18) = 1.3995; t = 9.3486 min = 561 s -> 9 min 21 s
    { values: { mass: 57, tegg: 4, twater: 100, preset: '82' }, expect: { minutes: 9.348565, clock: '9 min 21 s' }, tolerance: 1e-5 },
    // custom 65 from 20 C: 0.451*14.811*ln(0.76*80/35) = 3.6888 min
    { values: { mass: 57, tegg: 20, twater: 100, preset: 'custom', custom: 65 }, expect: { minutes: 3.688833 }, tolerance: 1e-5 },
  ],
});
