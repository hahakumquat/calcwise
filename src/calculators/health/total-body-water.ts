import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'total-body-water',
  title: 'Total Body Water Calculator (Watson)',
  category: 'health',
  description: 'Estimate your total body water in litres and as a percentage of body weight from age, sex, height and weight, using the Watson formula.',
  keywords: ['total body water calculator', 'watson formula', 'body water percentage', 'TBW calculator', 'how much water is in my body'],
  updated: '2026-12-10',
  inputs: [
    { id: 'sex', label: 'Sex', type: 'select', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }], default: 'male', segmented: true, info: 'The Watson formula has separate constants for men and women.' },
    { id: 'age', label: 'Age', type: 'number', default: 30, min: 18, max: 100, step: 1, suffix: 'years', info: 'Age in years. It only changes the result for men in this formula.' },
    { id: 'height', label: 'Height', type: 'number', unit: 'length', units: ['cm', 'in', 'ft'], defaultUnit: 'cm', default: 180, info: 'Your height without shoes.' },
    { id: 'weight', label: 'Weight', type: 'number', unit: 'mass', units: ['kg', 'lb'], defaultUnit: 'kg', default: 80, info: 'Your body weight.' },
  ],
  outputs: [
    { id: 'tbw', label: 'Total body water', primary: true, format: 'number', precision: 1, suffix: 'L', info: 'The Watson estimate of all the water in your body, in litres.' },
    { id: 'pct', label: 'Share of body weight', format: 'number', precision: 1, suffix: '%', info: 'Litres of water (1 L is about 1 kg) divided by body weight.' },
  ],
  compute: (v) => {
    const age = num(v.age);
    const hm = num(v.height);
    const kg = num(v.weight);
    if (age === null || hm === null || kg === null) return { tbw: null };
    if (age < 18 || age > 100) return { tbw: null, error: 'The Watson formula is for adults aged 18 to 100.' };
    if (hm < 1.2 || hm > 2.5 || kg < 30 || kg > 300) return { tbw: null, error: 'Enter an adult height (about 4 to 8 ft) and a weight between 30 and 300 kg.' };
    const cm = hm * 100;
    const male = v.sex !== 'female';
    const tbw = male
      ? 2.447 - 0.09156 * age + 0.1074 * cm + 0.3362 * kg
      : -2.097 + 0.1069 * cm + 0.2466 * kg;
    const pct = (tbw / kg) * 100;
    return {
      tbw,
      pct,
      chart: {
        type: 'bar' as const,
        title: 'Body weight split (kg)',
        categories: ['Water', 'Everything else'],
        series: [{ name: 'kg', values: [tbw, kg - tbw] }],
        format: { format: 'number' as const, precision: 1 },
        highlight: 0,
      },
      tone: 'ok',
      badge: `${pct.toFixed(0)}% of body weight`,
      steps: [
        male
          ? `Male: 2.447 - 0.09156 x ${age} + 0.1074 x ${cm.toFixed(1)} + 0.3362 x ${kg.toFixed(1)} = ${tbw.toFixed(2)} L.`
          : `Female: -2.097 + 0.1069 x ${cm.toFixed(1)} + 0.2466 x ${kg.toFixed(1)} = ${tbw.toFixed(2)} L.`,
        `Share of body weight: ${tbw.toFixed(2)} / ${kg.toFixed(1)} = ${pct.toFixed(1)}%.`,
      ],
      note: 'An estimate for education, not medical advice. Real values vary with body fat, muscle and health.',
    };
  },
  content: {
    formula: [
      'Male: TBW (L) = 2.447 - 0.09156 x age + 0.1074 x height (cm) + 0.3362 x weight (kg)',
      'Female: TBW (L) = -2.097 + 0.1069 x height (cm) + 0.2466 x weight (kg)',
    ],
    body: [
      'Water makes up roughly half to 60% of an adult\'s body weight. The Watson formula (1980) estimates how many litres from age, sex, height and weight. It is widely used in clinical settings, for example in dialysis and in estimating alcohol distribution.',
      'Men usually have a higher water share than women because muscle holds more water than fat. The share also tends to fall with age and with higher body fat.',
      'This is an estimate for education, not a medical test. For sodium and fluid problems, see the free water deficit calculator.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          'A 30-year-old man, 180 cm and 80 kg: 2.447 - 2.747 + 19.332 + 26.896 = 45.9 L, which is 57.4% of his weight.',
          'A 40-year-old woman, 165 cm and 65 kg: -2.097 + 17.639 + 16.029 = 31.6 L, which is 48.6% of her weight.',
        ],
      },
    ],
    faq: [
      { q: 'How much of the body is water?', a: 'About 50 to 60% for most adults. The Watson formula gives 57.4% for a 30-year-old man of 180 cm and 80 kg.' },
      { q: 'Why is the female formula missing age?', a: 'The Watson equation for women uses only height and weight. Only the male equation includes an age term.' },
      { q: 'Is this the same as hydration level?', a: 'No. Total body water is how much water your body holds, not whether you are well hydrated today.' },
    ],
    sources: [
      { label: 'Watson PE, Watson ID, Batt RD. Total body water volumes for adult males and females estimated from simple anthropometric measurements. Am J Clin Nutr 1980;33:27-39.' },
    ],
  },
  related: ['free-water-deficit', 'water-intake', 'bmi', 'bac'],
  examples: [
    // 2.447 - 2.7468 + 19.332 + 26.896 = 45.9282 ; /80 = 57.41%
    { values: { sex: 'male', age: 30, height: 1.8, weight: 80 }, expect: { tbw: 45.9282, pct: 57.41025 }, tolerance: 1e-3 },
    // -2.097 + 17.6385 + 16.029 = 31.5705 ; /65 = 48.57%
    { values: { sex: 'female', age: 40, height: 1.65, weight: 65 }, expect: { tbw: 31.5705, pct: 48.5700 }, tolerance: 1e-3 },
    { values: { sex: 'male', age: 10, height: 1.8, weight: 80 }, expect: { error: 'The Watson formula is for adults aged 18 to 100.' } },
  ],
});
