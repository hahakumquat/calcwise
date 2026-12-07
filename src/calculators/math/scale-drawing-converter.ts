import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 4) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
const TO_MM: Record<string, number> = { mm: 1, cm: 10, m: 1000 };

export default defineCalculator({
  slug: 'scale-drawing-converter',
  title: 'Scale Drawing Converter',
  category: 'math',
  description: 'Convert a length on a scale drawing to real size and back at a 1:N scale, and find the real area from an area measured on the drawing.',
  keywords: ['1:50 scale calculator', 'scale drawing to real size', 'floor plan scale converter', 'scale model calculator', 'blueprint scale'],
  updated: '2026-12-01',
  inputs: [
    { id: 'scale', label: 'Scale 1 : N, N =', type: 'number', default: 50, min: 0.001, step: 1, prefix: '1 :', info: 'For a 1:50 drawing, enter 50. One unit on paper stands for N units in real life.' },
    { id: 'mode', label: 'Convert', type: 'select', segmented: true, default: 'toReal', options: [{ value: 'toReal', label: 'Drawing to real' }, { value: 'toDrawing', label: 'Real to drawing' }], info: 'Pick the direction. Drawing to real multiplies by N, real to drawing divides by N.' },
    { id: 'value', label: 'Length', type: 'number', default: 84, min: 0, step: 1, info: 'The length you know: measured on the drawing, or the real length.' },
    { id: 'unit', label: 'Unit', type: 'select', segmented: true, default: 'mm', options: [{ value: 'mm', label: 'mm' }, { value: 'cm', label: 'cm' }, { value: 'm', label: 'm' }], info: 'The unit of the length above.' },
    { id: 'area', label: 'Area on drawing (optional)', type: 'number', optional: true, default: 12, min: 0, step: 1, suffix: 'cm²', info: 'An area measured on the drawing in square centimetres. The real area is this times N squared.' },
  ],
  outputs: [
    { id: 'resultText', label: 'Converted length', format: 'text', primary: true, info: 'The converted length in the unit you chose.' },
    { id: 'resultMm', label: 'Converted length in mm', format: 'number', precision: 4, suffix: 'mm', info: 'The converted length in millimetres.' },
    { id: 'resultM', label: 'Converted length in m', format: 'number', precision: 4, suffix: 'm', info: 'The converted length in metres.' },
    { id: 'areaM2', label: 'Real area', format: 'number', precision: 4, suffix: 'm²', info: 'Area on drawing × N² converted to square metres. Shown when you enter an area.' },
  ],
  compute: (v) => {
    const n = num(v.scale), x = num(v.value), a = num(v.area);
    const unit = typeof v.unit === 'string' && TO_MM[v.unit] ? v.unit : 'mm';
    const toReal = v.mode !== 'toDrawing';
    if (n === null || x === null || n <= 0 || x < 0) return { resultText: null };
    const inMm = x * TO_MM[unit];
    const outMm = toReal ? inMm * n : inMm / n;
    const outUnit = outMm / TO_MM[unit];
    const res: Record<string, unknown> = {
      resultText: `${fmt(outUnit)} ${unit}`,
      resultMm: outMm,
      resultM: outMm / 1000,
      tone: 'good',
      badge: toReal ? `Real: ${fmt(outMm / 1000)} m` : `Paper: ${fmt(outMm)} mm`,
      note: 'Lengths scale by N, areas scale by N squared.',
      chart: {
        type: 'bar',
        title: toReal ? 'Drawing vs real length (mm)' : 'Real vs drawing length (mm)',
        categories: toReal ? ['On drawing', 'Real'] : ['Real', 'On drawing'],
        series: [{ name: 'mm', values: toReal ? [+inMm.toFixed(4), +outMm.toFixed(4)] : [+inMm.toFixed(4), +outMm.toFixed(4)] }],
        format: { format: 'number', suffix: 'mm' },
        highlight: 1,
      },
      steps: [
        toReal ? `Real = ${fmt(x)} ${unit} × ${fmt(n)} = ${fmt(outUnit)} ${unit}` : `Drawing = ${fmt(x)} ${unit} ÷ ${fmt(n)} = ${fmt(outUnit)} ${unit}`,
      ],
    };
    if (a !== null && a >= 0) {
      const realCm2 = a * n * n;
      res.areaM2 = realCm2 / 10000;
      (res.steps as string[]).push(`Real area = ${fmt(a)} cm² × ${fmt(n)}² = ${fmt(realCm2)} cm² = ${fmt(realCm2 / 10000)} m²`);
    } else {
      res.areaM2 = null;
    }
    return res as never;
  },
  content: {
    formula: ['Real length = drawing length × N', 'Drawing length = real length ÷ N', 'Real area = drawing area × N²'],
    body: [
      'A 1:N scale means one unit on the drawing stands for N of the same unit in real life. To go from paper to real size multiply by N, and to go from real size to paper divide by N.',
      'Example at 1:50: 84 mm on the plan is 84 × 50 = 4,200 mm, or 4.2 m. A real 6.5 m wall is 6,500 mm, which is 6,500 ÷ 50 = 130 mm on paper. A 12 cm² area on the plan is 12 × 2,500 = 30,000 cm², or 3 m².',
      'Lengths scale by N but areas scale by N squared, which is why a small area on a plan stands for a much larger real one. For other proportion problems, see the ratio calculator.',
    ],
    faq: [
      { q: 'How big is 84 mm on a 1:50 drawing?', a: '84 × 50 = 4,200 mm, which is 4.2 m.' },
      { q: 'How long is 6.5 m on a 1:50 plan?', a: '6,500 mm ÷ 50 = 130 mm.' },
      { q: 'How do I convert area at 1:50?', a: 'Multiply by 50 squared, 2,500. So 12 cm² on the drawing is 30,000 cm², or 3 m².' },
    ],
  },
  related: ['ratio', 'centripetal-force', 'gray-code-converter', 'ppm-converter'],
  examples: [
    // 84 mm x 50 = 4200 mm; 12 cm2 x 2500 = 30000 cm2 = 3 m2
    { values: { scale: 50, mode: 'toReal', value: 84, unit: 'mm', area: 12 }, expect: { resultMm: 4200, resultM: 4.2, areaM2: 3 }, tolerance: 1e-9 },
    // 6.5 m = 6500 mm / 50 = 130 mm
    { values: { scale: 50, mode: 'toDrawing', value: 6.5, unit: 'm', area: null }, expect: { resultMm: 130 }, tolerance: 1e-9 },
  ],
});
