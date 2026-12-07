import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'maintenance-fluids-4-2-1',
  title: 'Maintenance Fluids 4-2-1 Rule Calculator',
  category: 'health',
  description: 'Work out maintenance IV fluid rate in mL per hour and per day from body weight with the 4-2-1 (Holliday-Segar) rule. A study aid, not medical advice.',
  keywords: ['4-2-1 rule calculator', 'maintenance fluids calculator', 'holliday segar', 'maintenance iv fluid rate', 'ml per hour by weight', 'pediatric maintenance fluids'],
  updated: '2026-12-06',
  inputs: [
    { id: 'weight', label: 'Body weight', type: 'number', unit: 'mass', units: ['kg', 'lb'], defaultUnit: 'kg', default: 25, min: 0, info: 'Body weight. Switch to pounds if you prefer; it is converted to kilograms.' },
  ],
  outputs: [
    { id: 'hourly', label: 'Maintenance rate', suffix: 'mL/h', precision: 1, primary: true, info: '4 mL/kg/h for the first 10 kg, 2 mL/kg/h for the next 10 kg, 1 mL/kg/h for each kg above 20.' },
    { id: 'daily', label: 'Per 24 hours', suffix: 'mL', precision: 0, info: 'The hourly rate times 24.' },
  ],
  compute: (v) => {
    const kg = num(v.weight);
    if (kg === null) return { hourly: null };
    if (kg <= 0) return { hourly: null, error: 'Enter a body weight above 0.' };
    const a = Math.min(kg, 10) * 4;
    const b = Math.min(Math.max(kg - 10, 0), 10) * 2;
    const c = Math.max(kg - 20, 0);
    const hourly = a + b + c;
    return {
      hourly,
      daily: hourly * 24,
      note: 'Study aid only, not medical advice. Real fluid orders depend on the clinical situation and are set by a prescriber.',
      chart: {
        type: 'bar',
        title: 'mL per hour by weight band',
        categories: ['First 10 kg', 'Next 10 kg', 'Above 20 kg'],
        series: [{ name: 'mL/h', values: [a, b, c] }],
        format: { format: 'number' },
      },
      steps: [
        `First 10 kg: ${Math.min(kg, 10).toFixed(1)} × 4 = ${a.toFixed(1)} mL/h`,
        `Next 10 kg: ${Math.min(Math.max(kg - 10, 0), 10).toFixed(1)} × 2 = ${b.toFixed(1)} mL/h`,
        `Above 20 kg: ${Math.max(kg - 20, 0).toFixed(1)} × 1 = ${c.toFixed(1)} mL/h; total ${hourly.toFixed(1)} mL/h`,
      ],
    };
  },
  content: {
    formula: ['First 10 kg: 4 mL/kg/h', 'Next 10 kg: 2 mL/kg/h', 'Each kg above 20: 1 mL/kg/h'],
    body: [
      'The 4-2-1 rule is a quick way to estimate maintenance fluid needs from body weight. It comes from the Holliday-Segar method: 4 mL per kg per hour for the first 10 kg, 2 mL for the next 10 kg, and 1 mL for every kilogram above 20.',
      'Enter a weight in kilograms or pounds to see the hourly and daily volumes. It is a rough guide that is often capped for large adults.',
      'This is a study aid, not medical advice. Fluid orders depend on the patient and the clinical situation, and are set and checked by a qualified prescriber.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['A 25 kg child: 10 × 4 = 40, 10 × 2 = 20 and 5 × 1 = 5, so 65 mL/h, or 1,560 mL over 24 hours.'] },
    ],
    faq: [
      { q: 'What is the 4-2-1 rule?', a: 'A weight-based estimate of maintenance fluids: 4 mL/kg/h for the first 10 kg, 2 mL/kg/h for the next 10 kg and 1 mL/kg/h above 20 kg.' },
      { q: 'What is the maintenance rate for 25 kg?', a: '65 mL/h, which is 1,560 mL per day.' },
      { q: 'What is the rate for a 70 kg adult?', a: '110 mL/h: 40 + 20 + 50. Many protocols cap adult rates, so check local guidance.' },
      { q: 'Is this medical advice?', a: 'No. It is arithmetic for learning. Follow a prescriber’s order and local policy.' },
    ],
    sources: [
      { label: 'Holliday MA, Segar WE (1957). The maintenance need for water in parenteral fluid therapy. Pediatrics 19(5):823-832' },
    ],
  },
  related: ['iv-drip-rate', 'body-surface-area', 'walking-pad-desk-steps'],
  examples: [
    { values: { weight: 25 }, expect: { hourly: 65, daily: 1560 }, tolerance: 1e-9 },
    { values: { weight: 8 }, expect: { hourly: 32, daily: 768 }, tolerance: 1e-9 },
    { values: { weight: 70 }, expect: { hourly: 110, daily: 2640 }, tolerance: 1e-9 },
  ],
});
