import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'buck-converter-duty-cycle',
  title: 'Buck Converter Duty Cycle Calculator',
  category: 'construction',
  description: 'Find the duty cycle, inductor ripple current and peak inductor current of an ideal buck (step-down) converter from voltages, inductance and frequency.',
  keywords: ['buck converter calculator', 'buck converter duty cycle', 'buck inductor ripple current', 'step down converter calculator', 'dc-dc buck design'],
  updated: '2026-12-09',
  inputs: [
    { id: 'vin', label: 'Input voltage', type: 'number', default: 12, min: 0, step: 0.1, suffix: 'V', info: 'The DC supply voltage feeding the converter.' },
    { id: 'vout', label: 'Output voltage', type: 'number', default: 5, min: 0, step: 0.1, suffix: 'V', info: 'The regulated output voltage. Must be below the input.' },
    { id: 'fsw', label: 'Switching frequency', type: 'number', default: 500, min: 0, step: 10, suffix: 'kHz', info: 'How often the switch turns on each second.' },
    { id: 'l', label: 'Inductance', type: 'number', default: 10, min: 0, step: 0.1, suffix: 'µH', info: 'The value of the output inductor.' },
    { id: 'iout', label: 'Load current', type: 'number', default: 2, min: 0, step: 0.1, suffix: 'A', info: 'The average current drawn by the load.' },
  ],
  outputs: [
    { id: 'duty', label: 'Duty cycle', format: 'percent', precision: 2, primary: true, info: 'D = Vout / Vin for an ideal converter.' },
    { id: 'ripple', label: 'Inductor ripple current', format: 'number', precision: 3, suffix: ' A', info: 'Peak-to-peak ripple: (Vin − Vout) × D / (L × fsw).' },
    { id: 'ipeak', label: 'Peak inductor current', format: 'number', precision: 3, suffix: ' A', info: 'Load current plus half the ripple. Choose an inductor rated above this.' },
    { id: 'imin', label: 'Minimum inductor current', format: 'number', precision: 3, suffix: ' A', info: 'Load current minus half the ripple. Below 0 means the converter runs in discontinuous mode.' },
  ],
  compute: (v) => {
    const vin = num(v.vin), vout = num(v.vout), fsw = num(v.fsw), l = num(v.l), iout = num(v.iout);
    if (vin === null || vout === null || fsw === null || l === null || iout === null) return { duty: null };
    if (vin <= 0 || fsw <= 0 || l <= 0) return { duty: null, error: 'Input voltage, frequency and inductance must be above 0.' };
    if (vout < 0 || iout < 0) return { duty: null, error: 'Output voltage and load current cannot be negative.' };
    if (vout >= vin) return { duty: null, error: 'A buck converter only steps down: output voltage must be below input voltage.' };
    const duty = vout / vin;
    const ripple = ((vin - vout) * duty) / (l * 1e-6 * fsw * 1e3);
    const ipeak = iout + ripple / 2;
    const imin = iout - ripple / 2;
    return {
      duty, ripple, ipeak, imin,
      note: imin >= 0 ? 'The inductor current stays above zero, so the converter runs in continuous conduction mode and these formulas hold.' : 'The inductor current would drop below zero, so the converter runs in discontinuous mode. The duty cycle shown no longer applies; use a larger inductor or higher frequency.',
      chart: {
        type: 'bar',
        title: 'Inductor current (A)',
        categories: ['Minimum', 'Average', 'Peak'],
        series: [{ name: 'Amps', values: [imin, iout, ipeak] }],
        format: { format: 'number' },
      },
      steps: [
        `D = ${fmt(vout)} / ${fmt(vin)} = ${fmt(duty, 5)}`,
        `Ripple = (${fmt(vin)} − ${fmt(vout)}) × ${fmt(duty, 5)} / (${fmt(l)} µH × ${fmt(fsw)} kHz) = ${fmt(ripple, 4)} A`,
        `Peak = ${fmt(iout)} + ${fmt(ripple, 4)} / 2 = ${fmt(ipeak, 4)} A`,
        `Minimum = ${fmt(iout)} − ${fmt(ripple, 4)} / 2 = ${fmt(imin, 4)} A`,
      ],
    };
  },
  content: {
    formula: ['D = Vout / Vin', 'ΔIL = (Vin − Vout) × D / (L × fsw)', 'IL,peak = Iout + ΔIL / 2'],
    body: [
      'A buck converter steps a DC voltage down by switching it on and off quickly and smoothing the result with an inductor and capacitor. The share of each cycle the switch is on is the duty cycle.',
      'In an ideal converter running in continuous conduction mode, the duty cycle is simply the output voltage divided by the input voltage. A 12 V to 5 V converter runs at about 41.7% duty.',
      'The inductor current rises while the switch is on and falls while it is off. The size of that swing, the ripple current, shrinks as you raise the inductance or the switching frequency. Designers often aim for ripple of 20% to 40% of the load current.',
      'This calculator ignores switch and diode drops and other losses, so a real converter needs a slightly higher duty cycle. Always pick an inductor with a saturation rating above the peak current.',
    ],
    faq: [
      { q: 'What is the duty cycle for 12 V in and 5 V out?', a: '5 / 12 = 41.67% for an ideal buck converter.' },
      { q: 'What is the ripple current with a 10 µH inductor at 500 kHz?', a: '(12 − 5) × 0.4167 / (10 µH × 500 kHz) = 0.583 A peak to peak.' },
      { q: 'What is the peak inductor current at a 2 A load?', a: '2 + 0.583 / 2 = 2.292 A.' },
      { q: 'What is the minimum inductor current with the defaults?', a: '2 − 0.583 / 2 = 1.708 A. It stays above zero, so the converter runs in continuous mode and the duty cycle formula holds.' },
      { q: 'How do I reduce ripple current?', a: 'Use a larger inductor or a higher switching frequency. Either one lowers the ripple in proportion.' },
      { q: 'What is discontinuous mode?', a: 'When the load is light or the ripple is large, the inductor current falls to zero during each cycle. The simple duty cycle formula then no longer holds.' },
    ],
    sources: [
      { label: 'Buck converter (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Buck_converter' },
    ],
  },
  related: ['boost-converter-duty-cycle', 'inductor-energy', 'linear-regulator-heat', 'mosfet-heat', 'pwm-average-voltage', 'voltage-divider'],
  examples: [
    // D=5/12; ripple=7*0.416667/5=0.583333; peak=2.291667; min=1.708333
    { values: { vin: 12, vout: 5, fsw: 500, l: 10, iout: 2 }, expect: { duty: 0.416667, ripple: 0.583333, ipeak: 2.291667, imin: 1.708333 }, tolerance: 1e-4 },
    // D=3.3/24=0.1375; ripple=20.7*0.1375/4.7=0.605585; peak=1+0.302793=1.302793; min=0.697207
    { values: { vin: 24, vout: 3.3, fsw: 100, l: 47, iout: 1 }, expect: { duty: 0.1375, ripple: 0.605585, ipeak: 1.302793, imin: 0.697207 }, tolerance: 1e-4 },
    // D=0.25; ripple=36*0.25/25=0.36; peak=3.18; min=2.82
    { values: { vin: 48, vout: 12, fsw: 250, l: 100, iout: 3 }, expect: { duty: 0.25, ripple: 0.36, ipeak: 3.18, imin: 2.82 }, tolerance: 1e-4 },
  ],
});
