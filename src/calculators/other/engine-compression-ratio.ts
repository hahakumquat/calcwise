import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'engine-compression-ratio',
  title: 'Engine Compression Ratio Calculator',
  category: 'other',
  description: 'Calculate the static compression ratio of an engine from bore, stroke and combustion chamber volume, and see the swept volume per cylinder.',
  keywords: ['compression ratio calculator', 'engine compression ratio', 'static compression ratio formula', 'combustion chamber volume', 'swept volume', 'bore stroke clearance'],
  updated: '2026-12-06',
  inputs: [
    { id: 'bore', label: 'Bore', type: 'number', suffix: 'mm', default: 86, min: 0, step: 0.1, info: 'Cylinder diameter in millimetres.' },
    { id: 'stroke', label: 'Stroke', type: 'number', suffix: 'mm', default: 86, min: 0, step: 0.1, info: 'Distance the piston travels, in millimetres.' },
    { id: 'clear', label: 'Clearance volume per cylinder', type: 'number', suffix: 'cc', default: 60, min: 0, step: 0.5, info: 'Volume left above the piston at top dead centre: chamber, gasket and piston dish, in cubic centimetres.' },
  ],
  outputs: [
    { id: 'cr', label: 'Compression ratio', precision: 2, primary: true, info: '(swept volume + clearance volume) ÷ clearance volume.' },
    { id: 'swept', label: 'Swept volume per cylinder', suffix: 'cc', precision: 1, info: 'π ÷ 4 × bore² × stroke.' },
  ],
  compute: (v) => {
    const b = num(v.bore), s = num(v.stroke), c = num(v.clear);
    if (b === null || s === null || c === null) return { cr: null };
    if (b <= 0 || s <= 0) return { cr: null, error: 'Bore and stroke must be above 0.' };
    if (c <= 0) return { cr: null, error: 'The clearance volume must be above 0.' };
    const sw = (Math.PI / 4) * (b / 10) ** 2 * (s / 10);
    const cr = (sw + c) / c;
    const cs = [0.8, 0.9, 1, 1.1, 1.2];
    return {
      cr,
      swept: sw,
      note: 'Static ratio from geometry only. It ignores valve timing, boost and the effective ratio under load. Fuel octane requirements depend on much more than this number.',
      chart: {
        type: 'bar',
        title: 'Ratio at other clearance volumes',
        categories: cs.map((k) => `${(c * k).toFixed(0)} cc`),
        series: [{ name: 'Compression ratio', values: cs.map((k) => (sw + c * k) / (c * k)) }],
        highlight: 2,
        format: { format: 'number' },
      },
      steps: [`Swept = π ÷ 4 × ${(b / 10).toFixed(2)}² × ${(s / 10).toFixed(2)} = ${sw.toFixed(2)} cc`, `CR = (${sw.toFixed(2)} + ${c}) ÷ ${c} = ${cr.toFixed(2)}`],
    };
  },
  content: {
    formula: ['CR = (swept volume + clearance volume) ÷ clearance volume', 'Swept volume = π ÷ 4 × bore² × stroke'],
    body: [
      'The static compression ratio compares the cylinder volume with the piston at the bottom of its stroke to the volume at the top. A higher ratio extracts more energy from the fuel, but needs higher octane fuel to avoid knock.',
      'Enter the bore, stroke and the clearance volume per cylinder, which is the combustion chamber, head gasket and piston dish volume combined. The calculator gives the swept volume and the ratio.',
      'This is the geometric ratio only. Forced induction, camshaft timing and engine tuning all change how the engine behaves in practice.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Bore 86 mm, stroke 86 mm and 60 cc of clearance volume: swept volume = 499.56 cc. CR = (499.56 + 60) ÷ 60 = 9.33:1.'] },
    ],
    faq: [
      { q: 'How do you calculate compression ratio?', a: '(Swept volume + clearance volume) ÷ clearance volume for one cylinder.' },
      { q: 'What ratio do 86 × 86 mm and 60 cc give?', a: '9.33:1.' },
      { q: 'What is clearance volume?', a: 'The space above the piston at top dead centre: combustion chamber, gasket and any piston dish, minus any dome.' },
      { q: 'Is a higher ratio always better?', a: 'No. It improves efficiency but raises the risk of knock, so it needs fuel with a higher octane rating.' },
    ],
    sources: [
      { label: 'Heywood, J. B. Internal Combustion Engine Fundamentals, section 1.2 (geometric relations)' },
    ],
  },
  related: ['engine-displacement', 'ideal-gas-law', 'torque-horsepower', 'premium-gas-break-even', 'gear-ratio-rpm-torque'],
  examples: [
    { values: { bore: 86, stroke: 86, clear: 60 }, expect: { cr: 9.32595357, swept: 499.5572142 }, tolerance: 1e-6 },
    // swept = 785.398; (785.398 + 50) / 50 = 16.70796
    { values: { bore: 100, stroke: 100, clear: 50 }, expect: { cr: 16.7079633, swept: 785.3981634 }, tolerance: 1e-6 },
  ],
});
