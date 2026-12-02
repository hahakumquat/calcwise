import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { str } from '../../lib/helpers/text';

const LB_TO_KG = 0.45359237;
const IN_TO_M = 0.0254;

export default defineCalculator({
  slug: 'ponderal-index',
  title: 'Ponderal Index Calculator (Rohrer Index)',
  category: 'health',
  description: 'Calculate the ponderal index (weight divided by height cubed, in kg/m³) from your weight and height, alongside BMI. A height-scaled alternative to BMI.',
  keywords: ['ponderal index calculator', 'rohrer index', 'ponderal index formula', 'ponderal index kg/m3', 'height weight ratio', 'bmi alternative'],
  updated: '2026-12-02',
  inputs: [
    { id: 'unit', label: 'Units', type: 'select', default: 'metric', segmented: true, options: [{ value: 'metric', label: 'kg and cm' }, { value: 'us', label: 'lb and in' }], info: 'Metric or US units for weight and height.' },
    { id: 'kg', label: 'Weight', type: 'number', suffix: 'kg', default: 70, min: 1, max: 500, step: 0.1, showWhen: { input: 'unit', is: 'metric' }, info: 'Body weight in kilograms.' },
    { id: 'cm', label: 'Height', type: 'number', suffix: 'cm', default: 175, min: 30, max: 260, step: 0.1, showWhen: { input: 'unit', is: 'metric' }, info: 'Height in centimetres.' },
    { id: 'lb', label: 'Weight', type: 'number', suffix: 'lb', default: 150, min: 2, max: 1100, step: 0.1, showWhen: { input: 'unit', is: 'us' }, info: 'Body weight in pounds.' },
    { id: 'inch', label: 'Height', type: 'number', suffix: 'in', default: 66, min: 12, max: 102, step: 0.1, showWhen: { input: 'unit', is: 'us' }, info: 'Total height in inches (5 ft 6 in is 66).' },
  ],
  outputs: [
    { id: 'pi', label: 'Ponderal index', suffix: 'kg/m³', precision: 2, primary: true, info: 'Weight in kg divided by height in metres cubed.' },
    { id: 'bmi', label: 'BMI for comparison', suffix: 'kg/m²', precision: 1, info: 'Weight in kg divided by height in metres squared.' },
  ],
  compute: (v) => {
    const us = str(v.unit) === 'us';
    const w = num(us ? v.lb : v.kg);
    const h = num(us ? v.inch : v.cm);
    if (w === null || h === null) return { pi: null, bmi: null };
    if (w <= 0 || h <= 0) return { pi: null, bmi: null, error: 'Weight and height must be above 0.' };
    const kg = us ? w * LB_TO_KG : w;
    const m = us ? h * IN_TO_M : h / 100;
    const pi = kg / (m * m * m);
    const bmi = kg / (m * m);
    // Commonly quoted adult range is roughly 11 to 14 kg/m3; sources differ.
    const low = pi < 11;
    const high = pi > 14;
    return {
      pi, bmi,
      tone: low || high ? 'warn' : 'good',
      badge: low ? 'Below the usual range' : high ? 'Above the usual range' : 'Within the usual range',
      note: 'The ponderal index is a screening-style ratio, not a diagnosis. The commonly quoted adult range of about 11 to 14 kg/m³ is a rough guide and sources differ. Body composition matters more than any single number.',
      chart: {
        type: 'scale',
        title: 'Ponderal index (kg/m³)',
        min: 6,
        max: 20,
        value: Math.min(20, Math.max(6, pi)),
        valueLabel: `${pi.toFixed(2)} kg/m³`,
        bands: [
          { from: 6, to: 11, label: 'Below 11', tone: 'warn' },
          { from: 11, to: 14, label: '11 to 14', tone: 'good' },
          { from: 14, to: 20, label: 'Above 14', tone: 'warn' },
        ],
        format: { format: 'number' },
      },
      steps: [
        ...(us ? [`Weight = ${w} lb × 0.45359237 = ${kg.toFixed(3)} kg; height = ${h} in × 0.0254 = ${m.toFixed(4)} m`] : [`Height = ${h} cm ÷ 100 = ${m.toFixed(4)} m`]),
        `Ponderal index = ${kg.toFixed(3)} ÷ ${m.toFixed(4)}³ = ${pi.toFixed(3)} kg/m³`,
        `BMI = ${kg.toFixed(3)} ÷ ${m.toFixed(4)}² = ${bmi.toFixed(2)} kg/m²`,
      ],
    };
  },
  content: {
    formula: ['Ponderal index (kg/m³) = weight (kg) ÷ height (m)³', 'BMI (kg/m²) = weight (kg) ÷ height (m)²'],
    body: [
      'The ponderal index, also called the Rohrer index, divides weight by height cubed instead of height squared. Weight scales roughly with volume, which grows with the cube of height, so some researchers prefer it to BMI for people who are unusually tall or short.',
      'BMI tends to read high for tall people and low for short people because it divides by height squared. The ponderal index corrects for that, but it is far less used in everyday health advice, and there are no widely adopted official cut-offs for adults. The 11 to 14 kg/m³ band used here is a commonly quoted rough guide.',
      'It is also used for newborns, where a different formula with grams and centimetres and a different range applies; this calculator is for adults. Neither BMI nor the ponderal index separates muscle from fat, so treat both as rough screening numbers, and ask a clinician about your health.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['70 kg at 175 cm: height is 1.75 m, and 1.75³ = 5.359375. The ponderal index is 70 ÷ 5.359375 ≈ 13.06 kg/m³. BMI for the same person is 70 ÷ 3.0625 ≈ 22.9 kg/m².'],
      },
    ],
    faq: [
      { q: 'What is the ponderal index for 70 kg and 175 cm?', a: '70 ÷ 1.75³ = 70 ÷ 5.359375 ≈ 13.06 kg/m³, which is inside the commonly quoted 11 to 14 range.' },
      { q: 'How is it different from BMI?', a: 'BMI divides weight by height squared; the ponderal index divides by height cubed. That makes the ponderal index less biased by height, but it is rarely used for official classification.' },
      { q: 'What is a normal ponderal index for adults?', a: 'There is no official standard. A range of about 11 to 14 kg/m³ is commonly quoted, and this calculator marks values outside it as outside the usual range.' },
      { q: 'Can I use it for babies?', a: 'Not with this calculator. Newborn ponderal index uses grams and centimetres (weight in g × 100 ÷ length in cm³) with its own reference ranges.' },
      { q: 'Can I enter US units?', a: 'Yes. Pick pounds and inches. Weight is converted with 0.45359237 kg per pound and height with 0.0254 m per inch. 150 lb at 66 in gives about 14.44 kg/m³.' },
    ],
    sources: [
      { label: 'Ponderal index (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Body_mass_index#Other_indices' },
      { label: 'Rohrer F (1921), Der Index der Körperfülle als Maß des Ernährungszustandes, Münchener Medizinische Wochenschrift 68:580-582' },
    ],
  },
  related: ['bmi', 'waist-to-height-ratio', 'ideal-weight', 'body-surface-area'],
  examples: [
    // 1.75^3 = 5.359375; 70/5.359375 = 13.0612245; BMI 70/3.0625 = 22.857143
    { values: { unit: 'metric', kg: 70, cm: 175 }, expect: { pi: 13.0612245, bmi: 22.8571429 }, tolerance: 1e-5 },
    // 150 lb = 68.0388555 kg; 66 in = 1.6764 m; PI 14.44189; BMI 24.21038
    { values: { unit: 'us', lb: 150, inch: 66 }, expect: { pi: 14.4418903, bmi: 24.210385 }, tolerance: 1e-4 },
  ],
});
