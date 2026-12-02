import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'pressure-cooker-time',
  title: 'Pressure Cooker Time From Stovetop Calculator',
  category: 'food',
  description: 'Convert a stovetop or oven cooking time to pressure cooker time with a speed-up factor you choose, then add pressure build and release for the total.',
  keywords: ['pressure cooker time conversion', 'instant pot cooking time conversion', 'stovetop to pressure cooker', 'convert recipe to instant pot', 'pressure cooker time calculator'],
  updated: '2026-12-02',
  inputs: [
    { id: 'stove', label: 'Stovetop or oven time', type: 'number', suffix: 'min', default: 90, min: 0, step: 5, info: 'Cooking time in the original recipe.' },
    { id: 'factor', label: 'Speed-up factor', type: 'number', suffix: '×', default: 3, min: 1, max: 20, step: 0.5, info: 'Your own estimate of how many times faster the pressure cooker is. It does not hold for every recipe, so check a trusted recipe for your food.' },
    { id: 'build', label: 'Time to build pressure', type: 'number', suffix: 'min', default: 12, min: 0, step: 1, info: 'Minutes for the pot to come up to pressure.' },
    { id: 'release', label: 'Natural release', type: 'number', suffix: 'min', default: 10, min: 0, step: 1, info: 'Minutes the pressure drops on its own. Use 0 for quick release.' },
  ],
  outputs: [
    { id: 'cook', label: 'Pressure cooking time', format: 'number', precision: 1, suffix: 'min', primary: true, info: 'Stovetop time ÷ speed-up factor.' },
    { id: 'total', label: 'Total time', format: 'number', precision: 1, suffix: 'min', info: 'Cooking + pressure build + release.' },
    { id: 'saved', label: 'Time saved', format: 'number', precision: 1, suffix: 'min', info: 'Stovetop time − total time. Negative means no saving.' },
  ],
  compute: (v) => {
    const a = [v.stove, v.factor, v.build, v.release].map(num);
    if (a.some((x) => x === null)) return { cook: null };
    const [stove, factor, build, release] = a as number[];
    if (stove < 0 || factor < 1 || factor > 20 || build < 0 || release < 0) return { cook: null, error: 'Enter times of 0 or more and a factor from 1 to 20.' };
    const cook = stove / factor;
    const total = cook + build + release;
    const saved = stove - total;
    return {
      cook, total, saved,
      tone: saved > 0 ? 'good' : 'warn',
      badge: saved > 0 ? `Saves ${fmt(+saved.toFixed(1))} min` : 'No time saved',
      chart: {
        type: 'bar',
        title: 'Minutes',
        categories: ['Stovetop', 'Pressure cooker'],
        series: [{ name: 'Minutes', values: [+stove.toFixed(1), +total.toFixed(1)] }],
        format: { format: 'number' },
      },
      steps: [
        `Cooking = ${fmt(stove)} ÷ ${fmt(factor)} = ${fmt(+cook.toFixed(2))} min`,
        `Total = ${fmt(+cook.toFixed(2))} + ${fmt(build)} + ${fmt(release)} = ${fmt(+total.toFixed(2))} min`,
      ],
      note: 'The speed-up factor is your assumption. Use the time in a recipe written for your pressure cooker when you can, and follow its safety instructions.',
    };
  },
  content: {
    formula: ['Pressure cooking time = stovetop time ÷ speed-up factor', 'Total time = cooking + pressure build + natural release'],
    body: [
      'Pressure cookers cook faster, but the pot also needs time to come up to pressure and to release it. This calculator adds those minutes so you see the real total.',
      'A 90 minute braise with a speed-up factor of 3 cooks for 30 minutes under pressure. Add 12 minutes to build pressure and 10 minutes of natural release and the total is 52 minutes.',
      'The factor is a number you choose. It is not a rule for every recipe, so treat the result as a starting point and use a tested pressure cooker recipe where one exists.',
    ],
    sections: [],
    faq: [
      { q: 'How long is a 90 minute recipe in a pressure cooker?', a: 'With a factor of 3 it cooks for 30 minutes, and with 12 minutes to build pressure and 10 of natural release the total is 52 minutes.' },
      { q: 'What speed-up factor should I use?', a: 'It depends on the food, so there is no single right value. The default of 3 is only a starting point you can change.' },
      { q: 'Does quick release change the result?', a: 'Set natural release to 0 and the total drops by that many minutes.' },
    ],
    sources: [],
  },
  related: ['dinner-timeline', 'cooked-meat-yield', 'cooking-converter'],
  examples: [
    // 90/3 = 30; 30+12+10 = 52; saved 38
    { values: { stove: 90, factor: 3, build: 12, release: 10 }, expect: { cook: 30, total: 52, saved: 38 }, tolerance: 1e-6 },
    // 60/2 = 30; 30+10+0 = 40; saved 20
    { values: { stove: 60, factor: 2, build: 10, release: 0 }, expect: { cook: 30, total: 40, saved: 20 }, tolerance: 1e-6 },
  ],
});
