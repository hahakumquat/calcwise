import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'engine-displacement',
  title: 'Engine Displacement Calculator',
  category: 'other',
  description: 'Calculate engine displacement in cc, litres and cubic inches from cylinder bore, stroke and number of cylinders.',
  keywords: ['engine displacement calculator', 'bore and stroke calculator', 'cc from bore stroke', 'cubic inches engine size', 'engine capacity formula', 'cylinder volume'],
  updated: '2026-12-06',
  inputs: [
    { id: 'bore', label: 'Bore', type: 'number', suffix: 'mm', default: 86, min: 0, step: 0.1, info: 'Cylinder diameter in millimetres.' },
    { id: 'stroke', label: 'Stroke', type: 'number', suffix: 'mm', default: 86, min: 0, step: 0.1, info: 'Distance the piston travels, in millimetres.' },
    { id: 'cyl', label: 'Cylinders', type: 'number', default: 4, min: 1, max: 24, step: 1, info: 'Number of cylinders.' },
  ],
  outputs: [
    { id: 'cc', label: 'Displacement', suffix: 'cc', precision: 0, primary: true, info: 'π ÷ 4 × bore² × stroke × cylinders, in cubic centimetres.' },
    { id: 'l', label: 'Displacement', suffix: 'L', precision: 2, info: 'Cubic centimetres ÷ 1,000.' },
    { id: 'ci', label: 'Displacement', suffix: 'cu in', precision: 1, info: 'Cubic centimetres ÷ 16.387064.' },
  ],
  compute: (v) => {
    const b = num(v.bore), s = num(v.stroke), c = num(v.cyl);
    if (b === null || s === null || c === null) return { cc: null };
    if (b <= 0 || s <= 0) return { cc: null, error: 'Bore and stroke must be above 0.' };
    if (!Number.isInteger(c) || c < 1 || c > 24) return { cc: null, error: 'Cylinders must be a whole number from 1 to 24.' };
    const per = (Math.PI / 4) * (b / 10) ** 2 * (s / 10);
    const cc = per * c;
    return {
      cc,
      l: cc / 1000,
      ci: cc / 16.387064,
      note: 'Swept volume only. It does not include the combustion chamber.',
      chart: {
        type: 'bar',
        title: 'Displacement by cylinder count (L)',
        categories: ['3', '4', '6', '8'],
        series: [{ name: 'Litres', values: [3, 4, 6, 8].map((k) => (per * k) / 1000) }],
        format: { format: 'number' },
      },
      steps: [`One cylinder = π ÷ 4 × ${(b / 10).toFixed(2)}² × ${(s / 10).toFixed(2)} = ${per.toFixed(2)} cc`, `Total = ${per.toFixed(2)} × ${c} = ${cc.toFixed(1)} cc`],
    };
  },
  content: {
    formula: ['Displacement = π ÷ 4 × bore² × stroke × cylinders'],
    body: [
      'Engine displacement is the total volume swept by all the pistons in one stroke. It is the usual way to describe engine size, as in a 2.0-litre four-cylinder.',
      'Enter the bore (cylinder diameter), the stroke and the number of cylinders. The calculator gives the displacement in cubic centimetres, litres and cubic inches.',
      'The result is swept volume only. Compression ratio also depends on the combustion chamber volume, which this does not include.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['A four-cylinder with 86 mm bore and 86 mm stroke: one cylinder = π ÷ 4 × 8.6² × 8.6 = 499.56 cc. Four cylinders give 1,998.2 cc, which is 2.00 L or 121.9 cubic inches.'] },
    ],
    faq: [
      { q: 'How do you calculate engine displacement?', a: 'π ÷ 4 × bore² × stroke × number of cylinders, with bore and stroke in the same unit.' },
      { q: 'What is the displacement for 86 × 86 mm and 4 cylinders?', a: 'About 1,998 cc, or 2.0 L.' },
      { q: 'How many cubic inches is 1 litre?', a: 'About 61.02 cubic inches.' },
      { q: 'Does it include the combustion chamber?', a: 'No. Displacement counts swept volume only.' },
    ],
    sources: [
      { label: 'Standard cylinder volume formula; see Heywood, J. B. Internal Combustion Engine Fundamentals' },
    ],
  },
  related: ['torque-horsepower', 'work-and-power', 'volume', 'cost-per-mile', 'engine-compression-ratio'],
  examples: [
    { values: { bore: 86, stroke: 86, cyl: 4 }, expect: { cc: 1998.2288569, l: 1.9982289, ci: 121.9394064 }, tolerance: 1e-5 },
    // π/4 × 100 × 10 = 785.398 cc × 6 = 4712.389; /16.387064 = 287.5676
    { values: { bore: 100, stroke: 100, cyl: 6 }, expect: { cc: 4712.38898, ci: 287.567619 }, tolerance: 1e-4 },
  ],
});
