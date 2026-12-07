import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'rice-water-ratio',
  title: 'Rice to Water Ratio Calculator',
  category: 'food',
  description: 'Find how many cups of water to cook any amount of rice, plus the cooked yield and servings. Set your own ratio, since brand and pot change the result.',
  keywords: ['rice to water ratio', 'how much water for 2 cups of rice', 'cups of rice servings', 'rice cooked yield', 'rice water calculator'],
  updated: '2026-12-01',
  inputs: [
    { id: 'rice', label: 'Dry rice', type: 'number', suffix: 'cups', default: 2, min: 0, step: 0.25, info: 'Uncooked rice in cups.' },
    { id: 'ratio', label: 'Water per cup of rice', type: 'number', suffix: 'cups', default: 1.5, min: 0, step: 0.25, help: 'Typical range 1.25 to 2. Brand and pot vary.', info: 'Cups of water for each cup of rice. Common values run from 1.25 to 2 depending on the rice and pot. Follow the package if it differs.' },
    { id: 'yield', label: 'Cooked yield', type: 'number', suffix: '×', default: 3, min: 0, step: 0.25, info: 'Cups of cooked rice per cup of dry rice. The default is an example; your rice may differ.' },
    { id: 'serving', label: 'Serving size', type: 'number', suffix: 'cups cooked', default: 0.75, min: 0, step: 0.25, info: 'Cooked cups per serving.' },
  ],
  outputs: [
    { id: 'water', label: 'Water needed', format: 'number', precision: 2, suffix: 'cups', primary: true, info: 'Dry rice × water ratio.' },
    { id: 'cooked', label: 'Cooked rice', format: 'number', precision: 2, suffix: 'cups', info: 'Dry rice × cooked yield.' },
    { id: 'servings', label: 'Servings', format: 'number', precision: 1, info: 'Cooked cups ÷ serving size.' },
  ],
  compute: (v) => {
    const r = num(v.rice), q = num(v.ratio), y = num(v.yield), s = num(v.serving);
    if ([r, q, y, s].some((x) => x === null)) return { water: null };
    if (r! < 0 || q! < 0 || y! < 0 || s! <= 0) return { water: null, error: 'Enter amounts of 0 or more, and a serving size above 0.' };
    const water = r! * q!;
    const cooked = r! * y!;
    const servings = cooked / s!;
    return {
      water,
      cooked,
      servings,
      tone: 'ok',
      badge: `${fmt(+servings.toFixed(1))} servings`,
      chart: {
        type: 'bar',
        title: 'Water by ratio for your rice',
        categories: ['1.25', '1.5', '1.75', '2'],
        series: [{ name: 'Cups of water', values: [1.25, 1.5, 1.75, 2].map((x) => +(r! * x).toFixed(2)) }],
        format: { format: 'number' },
      },
      steps: [
        `Water = ${fmt(r!)} × ${fmt(q!)} = ${fmt(+water.toFixed(2))} cups`,
        `Cooked = ${fmt(r!)} × ${fmt(y!)} = ${fmt(+cooked.toFixed(2))} cups`,
        `Servings = ${fmt(+cooked.toFixed(2))} ÷ ${fmt(s!)} = ${fmt(+servings.toFixed(1))}`,
      ],
      note: 'If the package gives a different ratio, follow the package. Rice type, brand and pot all change the water needed.',
    };
  },
  content: {
    formula: ['Water = dry rice × ratio', 'Cooked rice = dry rice × cooked yield', 'Servings = cooked rice ÷ serving size'],
    body: [
      'Multiply the cups of dry rice by the water ratio. With 2 cups of rice and a 1.5 ratio you need 3 cups of water. At a 3× yield that makes 6 cups of cooked rice, or 8 servings of three-quarters of a cup.',
      'Ratios commonly range from about 1.25 to 2 cups of water per cup of rice, depending on the type of rice, the brand and the pot. These are not fixed rules, so if the package gives a ratio, follow the package.',
      'The cooked yield is an example setting. Change it if your rice cooks up differently. For other grains and staples see the dry pasta portions calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How much water for 2 cups of rice?', a: 'At a 1.5 ratio, 3 cups of water. At 1.25 it is 2.5 cups and at 2 it is 4 cups.' },
      { q: 'How much cooked rice does 2 cups of dry rice make?', a: 'With the default 3× yield, 6 cups cooked, which is 8 servings of 0.75 cup.' },
      { q: 'Which ratio should I use?', a: 'Start with the package directions. If there are none, try the default 1.5 and adjust to taste for your rice and pot.' },
      { q: 'Is the yield always 3×?', a: 'No. It is an example value. Measure your own result and enter it.' },
    ],
    sources: [],
  },
  related: ['dry-pasta-portions', 'cooked-meat-yield', 'pancake-batter-scale'],
  examples: [
    // 2*1.5 = 3; 2*3 = 6; 6/0.75 = 8
    { values: { rice: 2, ratio: 1.5, yield: 3, serving: 0.75 }, expect: { water: 3, cooked: 6, servings: 8 }, tolerance: 1e-9 },
    // 1.5*1.75 = 2.625; 1.5*2.5 = 3.75; 3.75/0.5 = 7.5
    { values: { rice: 1.5, ratio: 1.75, yield: 2.5, serving: 0.5 }, expect: { water: 2.625, cooked: 3.75, servings: 7.5 }, tolerance: 1e-9 },
  ],
});
