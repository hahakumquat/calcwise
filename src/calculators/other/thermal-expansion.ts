import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'thermal-expansion',
  title: 'Thermal Expansion Calculator (Linear)',
  category: 'other',
  description: 'Find how much a bar, pipe or rail grows or shrinks with temperature: ΔL = α × L × ΔT. Shows the change in millimetres and the new length.',
  keywords: ['thermal expansion calculator', 'linear expansion calculator', 'coefficient of thermal expansion', 'pipe expansion calculator'],
  updated: '2026-12-08',
  inputs: [
    { id: 'length', label: 'Original length (L)', type: 'number', suffix: 'm', default: 10, min: 0.0001, step: 0.5, info: 'Length at the starting temperature.' },
    { id: 'alpha', label: 'Expansion coefficient (α)', type: 'number', suffix: '× 10⁻⁶ per K', default: 12, min: 0, step: 0.5, info: 'Typical: steel 12, aluminium 23, copper 17, concrete 12, PVC 52, glass 9.' },
    { id: 'dT', label: 'Temperature change (ΔT)', type: 'number', suffix: 'K or °C', default: 40, step: 1, info: 'Final minus starting temperature. Negative means cooling.' },
  ],
  outputs: [
    { id: 'dL', label: 'Change in length', format: 'number', precision: 3, primary: true, suffix: 'mm', info: 'ΔL = α × L × ΔT, shown in millimetres. Negative means it shrinks.' },
    { id: 'newLength', label: 'New length', format: 'number', precision: 4, suffix: 'm', info: 'The original length plus the change, in metres.' },
  ],
  compute: (x) => {
    const L = num(x.length), a = num(x.alpha), dT = num(x.dT);
    if (L === null || a === null || dT === null) return { dL: null };
    if (L <= 0) return { dL: null, error: 'Length must be greater than zero.' };
    if (a < 0) return { dL: null, error: 'This calculator expects a positive coefficient.' };
    const dLm = a * 1e-6 * L * dT;
    const steps = [-2, -1, 0, 1, 2].map((f) => (a * 1e-6 * L * dT * f) / 2 * 1000);
    return {
      dL: dLm * 1000,
      newLength: L + dLm,
      chart: { type: 'bar', title: 'Length change by temperature step (mm)', categories: ['-ΔT', '-½ΔT', '0', '+½ΔT', '+ΔT'], series: [{ name: 'ΔL', values: steps }], format: { format: 'number' } },
      steps: [`ΔL = ${a} × 10⁻⁶ × ${L} × ${dT} = ${(dLm * 1000).toFixed(3)} mm`, `New length = ${L} + ${dLm.toFixed(6)} = ${(L + dLm).toFixed(4)} m`],
    };
  },
  content: {
    formula: ['ΔL = α × L × ΔT'],
    body: [
      'Most solids get slightly longer when they warm up and shorter when they cool. The change is proportional to the original length, the temperature change and a coefficient that depends on the material.',
      'Use this for pipes, rails, decking, fences and bridge joints. It covers expansion along one direction and assumes the coefficient stays constant over the temperature range, which is fine for everyday ranges.',
    ],
    sections: [{ heading: 'Worked example', paragraphs: ['A 10 m steel bar (α = 12 × 10⁻⁶ per K) warming by 40 °C grows 12 × 10⁻⁶ × 10 × 40 = 0.0048 m, or 4.8 mm.'] }],
    faq: [
      { q: 'What is the linear thermal expansion formula?', a: 'ΔL = α × L × ΔT, where α is the coefficient of linear expansion, L the original length and ΔT the temperature change.' },
      { q: 'What is the coefficient for steel?', a: 'About 12 × 10⁻⁶ per kelvin for common structural steel. Aluminium is about 23 and copper about 17.' },
      { q: 'Does a cooler temperature shrink the material?', a: 'Yes. Enter a negative temperature change and the result is negative, meaning it gets shorter.' },
      { q: 'Does this work for area or volume?', a: 'This page is for length. For small changes, area expands by roughly 2α and volume by roughly 3α.' },
    ],
    sources: [{ label: 'Engineering ToolBox: Linear thermal expansion coefficients' }],
  },
  related: ['hookes-law-spring', 'specific-heat-energy', 'heat-conduction-fourier'],
  examples: [
    // 12e-6*10*40 = 0.0048 m = 4.8 mm; 10.0048
    { values: { length: 10, alpha: 12, dT: 40 }, expect: { dL: 4.8, newLength: 10.0048 }, tolerance: 0.001 },
    // 23e-6*5*(-30) = -0.00345 m = -3.45 mm; 4.99655
    { values: { length: 5, alpha: 23, dT: -30 }, expect: { dL: -3.45, newLength: 4.99655 }, tolerance: 0.001 },
  ],
});
