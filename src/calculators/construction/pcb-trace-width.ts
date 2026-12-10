import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const MIL_PER_OZ = 1.378; // 1 oz/ft² copper is about 1.378 mil (35 µm) thick

export default defineCalculator({
  slug: 'pcb-trace-width',
  title: 'PCB Trace Width Calculator',
  category: 'construction',
  description: 'Find the minimum PCB trace width for a given current, temperature rise and copper weight, using the IPC-2221 formula for outer and inner layers.',
  keywords: ['pcb trace width calculator', 'ipc-2221 trace width', 'pcb trace current capacity', 'trace width for current', 'pcb copper thickness current'],
  updated: '2026-12-10',
  inputs: [
    { id: 'current', label: 'Current', type: 'number', default: 1, min: 0, step: 0.1, suffix: 'A', info: 'The steady current the trace must carry.' },
    { id: 'rise', label: 'Allowed temperature rise', type: 'number', default: 10, min: 0, step: 1, suffix: '°C', info: 'How much hotter than the board the trace may get. 10 °C is a common choice.' },
    { id: 'oz', label: 'Copper weight', type: 'number', default: 1, min: 0, step: 0.5, suffix: 'oz/ft²', info: 'Most boards use 1 oz (about 35 µm). Heavier copper carries more current.' },
    { id: 'layer', label: 'Layer', type: 'select', default: 'outer', segmented: true, options: [{ value: 'outer', label: 'Outer' }, { value: 'inner', label: 'Inner' }], info: 'Outer traces shed heat to the air; inner traces carry less current for the same width.' },
  ],
  outputs: [
    { id: 'widthMm', label: 'Minimum trace width', format: 'number', precision: 3, suffix: ' mm', primary: true, info: 'Cross-section area ÷ copper thickness.' },
    { id: 'widthMil', label: 'Minimum trace width', format: 'number', precision: 2, suffix: ' mil', info: '1 mil = 0.0254 mm.' },
    { id: 'area', label: 'Cross-section area', format: 'number', precision: 2, suffix: ' mil²', info: 'From the IPC-2221 formula.' },
    { id: 'thick', label: 'Copper thickness', format: 'number', precision: 3, suffix: ' mm', info: 'Copper weight × 0.035 mm per oz.' },
  ],
  compute: (x) => {
    const I = num(x.current), dT = num(x.rise), oz = num(x.oz);
    const inner = x.layer === 'inner';
    if (I === null || dT === null || oz === null) return { widthMm: null };
    if (I <= 0) return { widthMm: null, error: 'Current must be above 0 A.' };
    if (dT <= 0) return { widthMm: null, error: 'Temperature rise must be above 0 °C.' };
    if (oz <= 0) return { widthMm: null, error: 'Copper weight must be above 0 oz.' };
    const k = inner ? 0.024 : 0.048;
    const area = Math.pow(I / (k * Math.pow(dT, 0.44)), 1 / 0.725);
    const thickMil = oz * MIL_PER_OZ;
    const widthMil = area / thickMil;
    const widthMm = widthMil * 0.0254;
    const thick = thickMil * 0.0254;
    return {
      widthMm, widthMil, area, thick,
      tone: 'good',
      badge: `${fmt(I)} A, +${fmt(dT)} °C`,
      note: 'IPC-2221 is a rule of thumb for roughly 1 to 35 A, 10 to 100 °C rise and 0.5 to 3 oz copper. For high current or tight limits, add margin and check with a thermal test.',
      chart: {
        type: 'bar',
        title: 'Trace width (mm)',
        categories: ['Outer', 'Inner'],
        series: [{ name: 'mm', values: [0, 1].map((i) => {
          const kk = i === 0 ? 0.048 : 0.024;
          return Math.pow(I / (kk * Math.pow(dT, 0.44)), 1 / 0.725) / thickMil * 0.0254;
        }) }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `Area = (${fmt(I)} ÷ (${k} × ${fmt(dT)}^0.44))^(1/0.725) = ${fmt(area)} mil²`,
        `Thickness = ${fmt(oz)} oz × 1.378 = ${fmt(thickMil)} mil`,
        `Width = ${fmt(area)} ÷ ${fmt(thickMil)} = ${fmt(widthMil)} mil = ${fmt(widthMm)} mm`,
      ],
    };
  },
  content: {
    formula: ['I = k × ΔT^0.44 × A^0.725', 'A = (I ÷ (k × ΔT^0.44))^(1 ÷ 0.725)', 'Width = A ÷ copper thickness', 'k = 0.048 outer, 0.024 inner'],
    body: [
      'A PCB trace heats up as current flows through it. The IPC-2221 standard gives a curve-fit that links current, allowed temperature rise and the copper cross-section area in square mils. Divide that area by the copper thickness and you get the minimum width.',
      'Example: 1 A on an outer layer of 1 oz copper with a 10 °C rise needs about 16.3 mil² of copper. One ounce is about 1.378 mil thick, so the trace must be at least 11.8 mil, or 0.30 mm, wide.',
      'Inner layers get a smaller k, so they need a much wider trace for the same current. The result is a minimum. Real designs add margin for hot environments, long runs and manufacturing tolerance.',
    ],
    faq: [
      { q: 'How wide should a PCB trace be for 1 A?', a: 'On an outer layer of 1 oz copper with a 10 °C rise, about 0.30 mm (11.8 mil). On an inner layer it is about 0.78 mm.' },
      { q: 'Why do inner layers need wider traces?', a: 'They are buried in the board and cannot shed heat to the air as easily, so IPC-2221 uses half the constant, 0.024 instead of 0.048.' },
      { q: 'What does 1 oz copper mean?', a: 'One ounce of copper spread over one square foot, which is about 1.378 mil or 35 µm thick.' },
      { q: 'What temperature rise should I choose?', a: 'A 10 °C rise is a common default. Use a smaller rise in hot enclosures or for safety-critical traces.' },
      { q: 'Is this exact?', a: 'No. It is an empirical fit, valid for roughly 1 to 35 A. Treat the result as a minimum and add margin.' },
    ],
    sources: [
      { label: 'IPC-2221 (Wikipedia: Printed circuit board)', url: 'https://en.wikipedia.org/wiki/Printed_circuit_board' },
      { label: 'Copper thickness and weight (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Printed_circuit_board#Copper_thickness' },
    ],
  },
  related: ['ohms-law', 'current-shunt-resistor', 'led-resistor-value', 'pwm-average-voltage'],
  examples: [
    // A=16.2960, 16.2960/1.378=11.8258 mil, 0.30038 mm
    { values: { current: 1, rise: 10, oz: 1, layer: 'outer' }, expect: { widthMil: 11.8258, widthMm: 0.30038, area: 16.296 }, tolerance: 1e-3 },
    // A=126.677, thick 2.756, 45.964 mil, 1.16749 mm
    { values: { current: 3, rise: 20, oz: 2, layer: 'inner' }, expect: { widthMil: 45.9642, widthMm: 1.16749 }, tolerance: 1e-3 },
    // A=6.26422, 4.54588 mil, 0.115465 mm
    { values: { current: 0.5, rise: 10, oz: 1, layer: 'outer' }, expect: { widthMil: 4.54588, widthMm: 0.115465 }, tolerance: 1e-3 },
  ],
});
