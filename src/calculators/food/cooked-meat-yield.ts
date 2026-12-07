import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const r1 = (x: number) => Math.round(x * 10) / 10;
const r2 = (x: number) => Math.round(x * 100) / 100;
const OZ_PER_LB = 16;

export default defineCalculator({
  slug: 'cooked-meat-yield',
  title: 'Cooked Meat Yield Calculator',
  category: 'food',
  description: 'Turn raw meat weight into cooked weight and portions, or find how many pounds of raw meat to buy for the number of cooked portions you want to serve.',
  keywords: ['cooked meat yield calculator', 'how much raw meat for 12 servings', 'raw to cooked weight', 'cooking loss percent', 'edible portion calculator', 'how much meat to buy per person'],
  updated: '2026-11-29',
  inputs: [
    { id: 'raw', label: 'Raw weight', type: 'number', default: 5, min: 0, step: 0.25, suffix: 'lb', info: 'Weight of the raw meat as you buy it, in pounds. Include bones if you are weighing a bone-in cut and set the loss to match.' },
    { id: 'loss', label: 'Cooking loss (editable)', type: 'number', default: 25, min: 0, max: 80, step: 1, suffix: '%', info: 'Share of the raw weight lost as water, fat and bone. 25% is a rule of thumb only. It varies a lot by cut, bone, fat and cooking method, so enter your own figure if you know it.' },
    { id: 'portion', label: 'Cooked portion size', type: 'number', default: 4, min: 0.5, step: 0.5, suffix: 'oz', info: 'Cooked weight of one serving in ounces. 4 oz is a common serving, bigger for hungry guests.' },
    { id: 'wanted', label: 'Portions wanted (optional)', type: 'number', min: 1, step: 1, optional: true, info: 'Fill in to see how much raw meat to buy for this many cooked portions. Leave blank to skip.' },
  ],
  outputs: [
    { id: 'portions', label: 'Portions from this purchase', format: 'integer', primary: true, info: 'Whole cooked portions you get from the raw weight: cooked ounces divided by portion size, rounded down.' },
    { id: 'cookedLb', label: 'Cooked weight', format: 'number', precision: 2, suffix: 'lb', info: 'Raw weight × (1 − loss).' },
    { id: 'cookedOz', label: 'Cooked weight in ounces', format: 'number', precision: 1, suffix: 'oz', info: 'Cooked pounds × 16.' },
    { id: 'rawToBuy', label: 'Raw meat to buy for your portions', format: 'number', precision: 2, suffix: 'lb', info: 'Portions wanted × portion size ÷ 16 ÷ (1 − loss). Shown only when you enter portions wanted.' },
  ],
  compute: (v) => {
    const raw = num(v.raw);
    const loss = num(v.loss);
    const portion = num(v.portion);
    const wanted = num(v.wanted);
    if (raw === null || loss === null || portion === null) return { portions: null };
    if (raw <= 0) return { portions: null, error: 'Enter a raw weight above 0.' };
    if (loss < 0 || loss > 80) return { portions: null, error: 'Cooking loss must be between 0% and 80%.' };
    if (portion <= 0) return { portions: null, error: 'Enter a portion size above 0 oz.' };
    if (wanted !== null && wanted < 0) return { portions: null, error: 'Portions wanted cannot be negative.' };

    const keep = 1 - loss / 100;
    const cookedLb = raw * keep;
    const cookedOz = cookedLb * OZ_PER_LB;
    const portions = Math.floor(cookedOz / portion + 1e-9);
    const out: Record<string, unknown> = {};
    const steps = [
      `Cooked weight = ${raw} lb × (1 − ${loss / 100}) = ${r2(cookedLb)} lb = ${r1(cookedOz)} oz`,
      `Portions = ${r1(cookedOz)} oz ÷ ${portion} oz = ${r2(cookedOz / portion)}, so ${portions} whole portions`,
    ];
    let rawToBuy: number | null = null;
    if (wanted !== null && wanted > 0) {
      const cookedNeeded = (wanted * portion) / OZ_PER_LB;
      rawToBuy = cookedNeeded / keep;
      steps.push(`Cooked needed = ${wanted} × ${portion} oz ÷ 16 = ${r2(cookedNeeded)} lb`);
      steps.push(`Raw to buy = ${r2(cookedNeeded)} ÷ ${r2(keep)} = ${r2(rawToBuy)} lb`);
      out.rawToBuy = rawToBuy;
    }
    return {
      ...out,
      portions,
      cookedLb,
      cookedOz,
      tone: 'good',
      badge: `${portions} portions of ${portion} oz`,
      chart: {
        type: 'donut',
        title: 'Raw weight: what ends up on the plate',
        slices: [
          { label: 'Cooked meat (lb)', value: cookedLb },
          { label: 'Lost in cooking (lb)', value: raw - cookedLb },
        ],
        format: { format: 'number', suffix: 'lb' },
        centerLabel: 'Cooked',
        centerValue: `${r2(cookedLb)} lb`,
      },
      steps,
      note: rawToBuy !== null
        ? `To serve ${wanted} portions of ${portion} oz, buy about ${r2(rawToBuy)} lb raw. Cooking loss is a rule of thumb that varies by cut and method, so round up if you want leftovers.`
        : 'Cooking loss is a rule of thumb that varies by cut and method. Use your own figure if you know it.',
    };
  },
  content: {
    formula: [
      'Cooked weight = raw weight × (1 − loss)',
      'Portions = floor(cooked ounces ÷ portion ounces)',
      'Raw to buy = portions wanted × portion oz ÷ 16 ÷ (1 − loss)',
    ],
    body: [
      'Meat shrinks as it cooks. Water and fat leave it, and bones add weight you do not eat. This calculator converts between the raw weight you buy and the cooked weight you serve, so a holiday roast or a meal-prep batch does not come up short.',
      'Enter the raw weight, the cooking loss and the cooked portion size to see how many portions you get. Or fill in the portions you want to serve and it works backwards to the raw pounds to buy.',
      'The 25% default loss is a rule of thumb, not a measured figure for any one cut. Lean cuts cooked gently lose less, fatty or bone-in cuts cooked long lose more, and your own oven and scale are the best guide. Weigh a cooked batch once and reuse your own percentage.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Five pounds of raw meat at 25% loss gives 5 × 0.75 = 3.75 lb cooked, which is 60 oz. In 4 oz portions that is 15 portions.',
          'Working backwards, 12 portions of 6 oz at 30% loss need 72 oz, or 4.5 lb cooked. Raw to buy is 4.5 ÷ 0.70 = 6.43 lb.',
        ],
      },
    ],
    faq: [
      { q: 'How much raw meat do I need for 12 servings?', a: 'It depends on portion size and cooking loss. For 12 portions of 6 oz at 30% loss you need 4.5 lb cooked, so about 6.43 lb raw. At 4 oz portions and 25% loss you need 3 lb cooked, which is 4 lb raw.' },
      { q: 'How many portions are in 5 lb of raw meat?', a: 'At the 25% rule-of-thumb loss, 5 lb raw becomes 3.75 lb cooked, or 60 oz. That is 15 portions of 4 oz.' },
      { q: 'What cooking loss should I use?', a: 'There is no single figure. 25% is a rule of thumb. Bone-in, fatty or long-cooked cuts lose more, and lean cuts cooked briefly lose less. Weigh one cooked batch to get your own number.' },
      { q: 'Why does the calculator round portions down?', a: 'A partial portion is not a serving, so it counts only whole portions. The cooked weight is shown too, in case you want to stretch the last bit.' },
    ],
  },
  related: ['holiday-ham-size', 'turkey-size', 'meal-prep-containers', 'dried-food-yield'],
  examples: [
    // 5 lb x 0.75 = 3.75 lb = 60 oz; 60 / 4 = 15 portions.
    { values: { raw: 5, loss: 25, portion: 4 }, expect: { portions: 15, cookedLb: 3.75, cookedOz: 60 } },
    // 12 x 6 oz = 72 oz = 4.5 lb cooked; 4.5 / 0.70 = 6.428571 lb raw (check 6.4286 x 0.70 = 4.5).
    { values: { raw: 5, loss: 30, portion: 6, wanted: 12 }, expect: { rawToBuy: 6.428571428571429 } },
  ],
});
