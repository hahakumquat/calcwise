import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'parkland-burn-formula',
  title: 'Parkland Burn Formula Calculator',
  category: 'health',
  description: 'Work out 24-hour fluid volume and hourly rates with the Parkland burn formula from body weight and percent of body burned. A study aid, not medical advice.',
  keywords: ['parkland formula calculator', 'parkland burn formula', 'burn fluid resuscitation', '4 ml kg tbsa', 'burn resuscitation calculator', 'tbsa fluid calculation'],
  updated: '2026-12-06',
  inputs: [
    { id: 'weight', label: 'Body weight', type: 'number', unit: 'mass', units: ['kg', 'lb'], defaultUnit: 'kg', default: 70, min: 0, info: 'Body weight. Switch to pounds if you prefer; it is converted to kilograms.' },
    { id: 'tbsa', label: 'Burn area (TBSA)', type: 'number', suffix: '%', default: 20, min: 0, max: 100, step: 1, info: 'Percent of total body surface area with second-degree or deeper burns. First-degree burns are not counted.' },
  ],
  outputs: [
    { id: 'total', label: 'Total in first 24 hours', suffix: 'mL', precision: 0, primary: true, info: '4 mL × weight in kg × percent TBSA.' },
    { id: 'first', label: 'First 8 hours', suffix: 'mL', precision: 0, info: 'Half of the total, counted from the time of injury.' },
    { id: 'firstRate', label: 'Rate, first 8 hours', suffix: 'mL/h', precision: 1, info: 'The first-half volume divided by 8.' },
    { id: 'second', label: 'Next 16 hours', suffix: 'mL', precision: 0, info: 'The other half of the total.' },
    { id: 'secondRate', label: 'Rate, next 16 hours', suffix: 'mL/h', precision: 1, info: 'The second-half volume divided by 16.' },
  ],
  compute: (v) => {
    const kg = num(v.weight), t = num(v.tbsa);
    if (kg === null || t === null) return { total: null };
    if (kg <= 0) return { total: null, error: 'Enter a body weight above 0.' };
    if (t < 0 || t > 100) return { total: null, error: 'Burn area must be between 0 and 100%.' };
    const total = 4 * kg * t;
    const half = total / 2;
    return {
      total,
      first: half,
      firstRate: half / 8,
      second: half,
      secondRate: half / 16,
      note: 'Study aid only, not medical advice. Burn fluids are titrated to the patient’s response by a clinical team.',
      chart: {
        type: 'bar',
        title: 'Rate by period (mL/h)',
        categories: ['First 8 hours', 'Next 16 hours'],
        series: [{ name: 'mL/h', values: [half / 8, half / 16] }],
        format: { format: 'number' },
      },
      steps: [
        `Total = 4 × ${kg.toFixed(1)} × ${t} = ${total.toFixed(0)} mL`,
        `First 8 h = ${half.toFixed(0)} mL (${(half / 8).toFixed(1)} mL/h)`,
        `Next 16 h = ${half.toFixed(0)} mL (${(half / 16).toFixed(1)} mL/h)`,
      ],
    };
  },
  content: {
    formula: ['Total 24 h volume = 4 mL × weight (kg) × %TBSA burned', 'Half in the first 8 hours from injury, half over the next 16 hours'],
    body: [
      'The Parkland formula is a widely taught starting estimate for the crystalloid fluid needed in the first 24 hours after a major burn. It multiplies 4 mL by body weight in kilograms and the percentage of body surface burned.',
      'Half of the total is given in the first 8 hours counted from the time of injury, and the other half over the following 16 hours. The calculator shows both volumes and the hourly rates.',
      'This is a study aid, not medical advice. In practice rates are adjusted to the patient’s response, such as urine output, by a clinical team.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['A 70 kg adult with a 20% burn: 4 × 70 × 20 = 5,600 mL in 24 hours. Half, 2,800 mL, goes in the first 8 hours (350 mL/h) and 2,800 mL over the next 16 hours (175 mL/h).'] },
    ],
    faq: [
      { q: 'What is the Parkland formula?', a: '4 mL × body weight in kg × percent TBSA burned gives the first 24-hour fluid estimate, with half in the first 8 hours.' },
      { q: 'What is the Parkland volume for 70 kg and 20% TBSA?', a: '5,600 mL in 24 hours: 2,800 mL over the first 8 hours and 2,800 mL over the next 16.' },
      { q: 'Which burns count towards TBSA?', a: 'Second-degree (partial thickness) and deeper. First-degree burns are not included.' },
      { q: 'Is this medical advice?', a: 'No. It is arithmetic for learning. Real treatment follows a clinical team and local protocol.' },
    ],
    sources: [
      { label: 'Baxter CR, Shires T (1968). Physiological response to crystalloid resuscitation of severe burns. Ann N Y Acad Sci 150(3):874-894' },
    ],
  },
  related: ['maintenance-fluids-4-2-1', 'iv-drip-rate', 'body-surface-area'],
  examples: [
    { values: { weight: 70, tbsa: 20 }, expect: { total: 5600, first: 2800, firstRate: 350, second: 2800, secondRate: 175 }, tolerance: 1e-9 },
    // 4 × 80 × 10 = 3200; 1600 / 8 = 200; 1600 / 16 = 100
    { values: { weight: 80, tbsa: 10 }, expect: { total: 3200, firstRate: 200, secondRate: 100 }, tolerance: 1e-9 },
  ],
});
