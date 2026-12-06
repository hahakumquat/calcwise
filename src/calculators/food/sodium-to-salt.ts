import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'sodium-to-salt',
  title: 'Sodium to Salt Converter',
  category: 'food',
  description: 'Convert milligrams of sodium to grams of salt (sodium chloride) and back, with teaspoons and the share of the 2,300 mg daily limit.',
  keywords: ['sodium to salt converter', 'sodium mg to salt grams', 'salt to sodium calculator', 'how much salt is 2300 mg sodium', 'sodium chloride conversion', 'sodium per teaspoon of salt'],
  updated: '2026-12-06',
  inputs: [
    {
      id: 'dir',
      label: 'Convert',
      type: 'select',
      default: 'toSalt',
      segmented: true,
      options: [
        { value: 'toSalt', label: 'Sodium to salt' },
        { value: 'toSodium', label: 'Salt to sodium' },
      ],
      info: 'Choose which number you have.',
    },
    { id: 'amount', label: 'Amount', type: 'number', default: 2300, min: 0, step: 50, suffix: 'mg sodium or g salt', info: 'Milligrams of sodium if converting to salt, or grams of salt if converting to sodium.' },
  ],
  outputs: [
    { id: 'sodium', label: 'Sodium', suffix: 'mg', precision: 0, primary: true, info: 'Sodium in milligrams. A label shows this number.' },
    { id: 'salt', label: 'Salt (sodium chloride)', suffix: 'g', precision: 2, info: 'Sodium in mg × 2.5 ÷ 1,000. The exact ratio is 2.54; labels round it to 2.5.' },
    { id: 'tsp', label: 'Teaspoons of table salt', precision: 2, info: 'One level teaspoon of table salt holds about 2,325 mg of sodium.' },
    { id: 'limit', label: 'Share of 2,300 mg daily limit', format: 'percent', precision: 0, info: 'The sodium amount divided by the 2,300 mg a day many dietary guidelines suggest as a limit.' },
  ],
  compute: (v) => {
    const a = num(v.amount);
    if (a === null) return { sodium: null };
    if (a < 0) return { sodium: null, error: 'Enter an amount of 0 or more.' };
    const sodium = v.dir === 'toSodium' ? (a * 1000) / 2.5 : a;
    const salt = (sodium * 2.5) / 1000;
    return {
      sodium,
      salt,
      tsp: sodium / 2325,
      limit: sodium / 2300,
      note: 'Uses the label convention of 2.5 g of salt per 1 g of sodium. Individual limits vary; a health professional can advise on yours.',
      chart: {
        type: 'bar',
        title: 'Sodium vs the 2,300 mg limit (mg)',
        categories: ['Your amount', 'Daily limit'],
        series: [{ name: 'Sodium', values: [sodium, 2300] }],
        format: { format: 'integer' },
      },
      steps: [
        `Sodium = ${sodium.toFixed(0)} mg`,
        `Salt = ${sodium.toFixed(0)} × 2.5 ÷ 1000 = ${salt.toFixed(2)} g`,
        `Teaspoons = ${sodium.toFixed(0)} ÷ 2325 = ${(sodium / 2325).toFixed(2)}`,
      ],
    };
  },
  content: {
    formula: ['Salt (g) = sodium (mg) × 2.5 ÷ 1,000', 'Sodium (mg) = salt (g) × 1,000 ÷ 2.5'],
    body: [
      'Salt is sodium chloride, so only part of its weight is sodium. Labels list sodium, while recipes and health advice often talk about salt. Multiplying sodium by 2.5 gives the salt it came from.',
      'Pick a direction and enter the amount. The calculator shows both numbers, the equivalent in level teaspoons of table salt, and how much of a 2,300 mg daily sodium limit it uses.',
      'The exact ratio is 58.44 ÷ 22.99 = 2.54. Food labels and health agencies round it to 2.5, which this calculator follows.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['2,300 mg of sodium × 2.5 ÷ 1,000 = 5.75 g of salt. That is about 0.99 teaspoons of table salt, and 100% of the 2,300 mg limit.'] },
    ],
    faq: [
      { q: 'How do I convert sodium to salt?', a: 'Multiply milligrams of sodium by 2.5 and divide by 1,000 to get grams of salt.' },
      { q: 'How much salt is 2,300 mg of sodium?', a: '5.75 g, about one level teaspoon of table salt.' },
      { q: 'How much sodium is in 6 g of salt?', a: '2,400 mg: 6 × 1,000 ÷ 2.5.' },
      { q: 'Why 2.5 and not 2.54?', a: 'Labels and health agencies round the molar mass ratio of sodium chloride to sodium to 2.5.' },
    ],
    sources: [
      { label: 'World Health Organization, Salt reduction fact sheet (salt = sodium × 2.5)' },
    ],
  },
  related: ['brine-calculator', 'dry-brine-salt', 'macro-calories-check'],
  examples: [
    { values: { dir: 'toSalt', amount: 2300 }, expect: { sodium: 2300, salt: 5.75, tsp: 0.989247, limit: 1 }, tolerance: 1e-5 },
    // 6 g salt → 2400 mg sodium; 2400 / 2325 = 1.032258; 2400 / 2300 = 1.043478
    { values: { dir: 'toSodium', amount: 6 }, expect: { sodium: 2400, salt: 6, tsp: 1.032258, limit: 1.043478 }, tolerance: 1e-5 },
  ],
});
