import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const ML_PER_TBSP = 15;

export default defineCalculator({
  slug: 'vinaigrette-ratio',
  title: 'Vinaigrette Ratio Calculator',
  category: 'food',
  description: 'Scale a vinaigrette to any batch size. Enter the total volume and your oil to acid ratio, like 3 to 1, to get millilitres and tablespoons of each.',
  keywords: ['vinaigrette ratio', 'vinaigrette 3 to 1', 'oil to vinegar ratio', 'salad dressing ratio calculator', 'how much oil and vinegar for dressing'],
  updated: '2026-12-11',
  inputs: [
    { id: 'total', label: 'Total dressing', type: 'number', suffix: 'ml', default: 240, min: 0, step: 10, info: 'How much dressing you want to make. One cup is about 240 ml.' },
    { id: 'oilParts', label: 'Oil parts', type: 'number', default: 3, min: 0, step: 0.5, info: 'The oil side of the ratio. A classic vinaigrette is 3 parts oil to 1 part acid.' },
    { id: 'acidParts', label: 'Acid parts', type: 'number', default: 1, min: 0, step: 0.5, info: 'The vinegar or citrus juice side of the ratio.' },
  ],
  outputs: [
    { id: 'oil', label: 'Oil', format: 'number', precision: 1, suffix: 'ml', primary: true, info: 'Total × oil parts ÷ (oil parts + acid parts).' },
    { id: 'acid', label: 'Vinegar or citrus', format: 'number', precision: 1, suffix: 'ml', info: 'Total minus the oil.' },
    { id: 'oilTbsp', label: 'Oil in tablespoons', format: 'number', precision: 1, info: 'Oil millilitres ÷ 15 (a metric tablespoon is 15 ml).' },
    { id: 'acidTbsp', label: 'Acid in tablespoons', format: 'number', precision: 1, info: 'Acid millilitres ÷ 15.' },
  ],
  compute: (v) => {
    const total = num(v.total), o = num(v.oilParts), a = num(v.acidParts);
    if (total === null || o === null || a === null) return { oil: null };
    if (total <= 0 || o < 0 || a < 0 || o + a <= 0) return { oil: null, error: 'Enter a total above 0 and ratio parts of 0 or more, with at least one above 0.' };
    const oil = (total * o) / (o + a);
    const acid = total - oil;
    return {
      oil, acid,
      oilTbsp: oil / ML_PER_TBSP,
      acidTbsp: acid / ML_PER_TBSP,
      tone: 'good',
      badge: `${fmt(o)}:${fmt(a)} ratio`,
      note: 'Whisk the acid first with any salt, mustard or herbs, then stream in the oil. Taste and adjust, since vinegars differ in strength.',
      chart: {
        type: 'donut',
        title: 'Oil versus acid',
        slices: [
          { label: 'Oil', value: oil },
          { label: 'Acid', value: acid },
        ].filter((s) => s.value > 0),
        format: { format: 'number' },
        centerLabel: 'Total ml',
        centerValue: fmt(+total.toFixed(1)),
      },
      steps: [
        `Oil = ${fmt(total)} × ${fmt(o)} ÷ (${fmt(o)} + ${fmt(a)}) = ${fmt(+oil.toFixed(2))} ml`,
        `Acid = ${fmt(total)} − ${fmt(+oil.toFixed(2))} = ${fmt(+acid.toFixed(2))} ml`,
        `Tablespoons at 15 ml: oil ${fmt(+(oil / ML_PER_TBSP).toFixed(2))}, acid ${fmt(+(acid / ML_PER_TBSP).toFixed(2))}`,
      ],
    };
  },
  content: {
    formula: ['Oil = total × oil parts ÷ (oil parts + acid parts)', 'Acid = total − oil'],
    body: [
      'A basic vinaigrette is oil and acid in a fixed ratio. The classic is 3 parts oil to 1 part vinegar or citrus juice. Enter the amount you want and this splits it for you.',
      'For 240 ml (about a cup) at 3 to 1, the oil is 240 × 3 ÷ 4 = 180 ml and the acid is 60 ml. That is 12 tablespoons of oil and 4 tablespoons of acid at 15 ml each.',
      'Try 2 to 1 for a sharper dressing or 4 to 1 for a mild one. Salt, mustard, honey and herbs are extra and not counted in the total. Everything runs in your browser.',
    ],
    sections: [],
    faq: [
      { q: 'How much oil and vinegar for 240 ml at 3 to 1?', a: '180 ml oil and 60 ml vinegar, which is 12 tablespoons of oil and 4 tablespoons of vinegar.' },
      { q: 'What is the classic vinaigrette ratio?', a: 'Three parts oil to one part acid. Many cooks adjust toward 2 to 1 for more tang.' },
      { q: 'What size is a tablespoon here?', a: '15 ml, the metric tablespoon. A US tablespoon is about 14.8 ml, so the difference is small.' },
      { q: 'Do the extras count in the total?', a: 'No. The total is only oil plus acid. Add salt, mustard or herbs on top.' },
    ],
    sources: [{ label: 'Vinaigrette (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Vinaigrette' }],
  },
  related: ['recipe-scaler', 'cooking-converter', 'brine-calculator', 'coffee-ratio'],
  examples: [
    // 240*3/4 = 180 oil; 60 acid; 180/15 = 12 tbsp; 60/15 = 4 tbsp
    { values: { total: 240, oilParts: 3, acidParts: 1 }, expect: { oil: 180, acid: 60, oilTbsp: 12, acidTbsp: 4 }, tolerance: 1e-9 },
    // 150*2/3 = 100 oil; 50 acid; 100/15 = 6.6667; 50/15 = 3.3333
    { values: { total: 150, oilParts: 2, acidParts: 1 }, expect: { oil: 100, acid: 50, oilTbsp: 100 / 15, acidTbsp: 50 / 15 }, tolerance: 1e-9 },
  ],
});
