import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'boost-converter-duty-cycle',
  title: 'Boost Converter Duty Cycle Calculator',
  category: 'construction',
  description: 'Find the duty cycle, inductor ripple current and peak inductor current of an ideal boost (step-up) converter from voltages, inductance and frequency.',
  keywords: ['boost converter calculator', 'boost converter duty cycle', 'boost inductor ripple current', 'step up converter calculator', 'dc-dc boost design'],
  updated: '2026-12-09',
  inputs: [
    { id: 'vin', label: 'Input voltage', type: 'number', default: 5, min: 0, step: 0.1, suffix: 'V', info: 'The DC supply voltage feeding the converter.' },
    { id: 'vout', label: 'Output voltage', type: 'number', default: 12, min: 0, step: 0.1, suffix: 'V', info: 'The regulated output voltage. Must be above the input.' },
    { id: 'fsw', label: 'Switching frequency', type: 'number', default: 400, min: 0, step: 10, suffix: 'kHz', info: 'How often the switch turns on each second.' },
    { id: 'l', label: 'Inductance', type: 'number', default: 22, min: 0, step: 0.1, suffix: 'µH', info: 'The value of the output inductor.' },
    { id: 'iout', label: 'Load current', type: 'number', default: 1, min: 0, step: 0.1, suffix: 'A', info: 'The average current drawn by the load at the output.' },
  ],
  outputs: [
    { id: 'duty', label: 'Duty cycle', format: 'percent', precision: 2, primary: true, info: 'D = 1 − Vin / Vout for an ideal converter.' },
    { id: 'ripple', label: 'Inductor ripple current', format: 'number', precision: 3, suffix: ' A', info: 'Peak-to-peak ripple: Vin × D / (L × fsw).' },
    { id: 'ipeak', label: 'Peak inductor current', format: 'number', precision: 3, suffix: ' A', info: 'Average inductor current plus half the ripple. Choose an inductor rated above this.' },
    { id: 'imin', label: 'Minimum inductor current', format: 'number', precision: 3, suffix: ' A', info: 'Average inductor current minus half the ripple. Below 0 means the converter runs in discontinuous mode.' },
  ],
  compute: (v) => {
    const vin = num(v.vin), vout = num(v.vout), fsw = num(v.fsw), l = num(v.l), iout = num(v.iout);
    if (vin === null || vout === null || fsw === null || l === null || iout === null) return { duty: null };
    if (vin <= 0 || fsw <= 0 || l <= 0) return { duty: null, error: 'Input voltage, frequency and inductance must be above 0.' };
    if (vout < 0 || iout < 0) return { duty: null, error: 'Output voltage and load current cannot be negative.' };
    if (vout <= vin) return { duty: null, error: 'A boost converter only steps up: output voltage must be above input voltage.' };
    const duty = 1 - vin / vout;
    const iavg = (iout * vout) / vin;
    const ripple = (vin * duty) / (l * 1e-6 * fsw * 1e3);
    const ipeak = iavg + ripple / 2;
    const imin = iavg - ripple / 2;
    return {
      duty, ripple, ipeak, imin,
      note: imin >= 0 ? 'The inductor current stays above zero, so the converter runs in continuous conduction mode and these formulas hold.' : 'The inductor current would drop below zero, so the converter runs in discontinuous mode. The duty cycle shown no longer applies; use a larger inductor or higher frequency.',
      chart: {
        type: 'bar',
        title: 'Inductor current (A)',
        categories: ['Minimum', 'Average', 'Peak'],
        series: [{ name: 'Amps', values: [imin, iavg, ipeak] }],
        format: { format: 'number' },
      },
      steps: [
        `D = 1 − ${fmt(vin)} / ${fmt(vout)} = ${fmt(duty, 5)}`,
        `Average inductor current = ${fmt(iout)} × ${fmt(vout)} / ${fmt(vin)} = ${fmt(iavg, 4)} A`,
        `Ripple = ${fmt(vin)} × ${fmt(duty, 5)} / (${fmt(l)} µH × ${fmt(fsw)} kHz) = ${fmt(ripple, 4)} A`,
        `Peak = ${fmt(iavg, 4)} + ${fmt(ripple, 4)} / 2 = ${fmt(ipeak, 4)} A; minimum = ${fmt(iavg, 4)} − ${fmt(ripple, 4)} / 2 = ${fmt(imin, 4)} A`,
      ],
    };
  },
  content: {
    formula: ['D = 1 − Vin / Vout', 'IL,avg = Iout × Vout / Vin', 'ΔIL = Vin × D / (L × fsw)'],
    body: [
      'A boost converter steps a DC voltage up. It stores energy in an inductor while the switch is on, then releases it to the output, on top of the input voltage, while the switch is off.',
      'For an ideal converter in continuous conduction mode, the duty cycle is 1 minus the input voltage divided by the output voltage. A 5 V to 12 V boost runs at about 58.3% duty.',
      'Unlike a buck converter, the inductor carries the input current, not the load current. Because power in equals power out, that current is the load current times Vout / Vin, so boosting by 2.4 times means 2.4 times the current in the inductor.',
      'This calculator ignores switch and diode drops and other losses, so a real converter needs a slightly higher duty cycle. Pick an inductor with a saturation rating above the peak current.',
    ],
    faq: [
      { q: 'What is the duty cycle for 5 V in and 12 V out?', a: '1 − 5 / 12 = 58.33% for an ideal boost converter.' },
      { q: 'What current does the inductor carry at a 1 A load?', a: '1 × 12 / 5 = 2.4 A on average, the same as the input current.' },
      { q: 'What is the ripple current with a 22 µH inductor at 400 kHz?', a: '5 × 0.5833 / (22 µH × 400 kHz) = 0.331 A peak to peak.' },
      { q: 'What is the peak inductor current in that case?', a: '2.4 + 0.331 / 2 = 2.566 A.' },
      { q: 'What is the minimum inductor current with the defaults?', a: '2.4 − 0.331 / 2 ≈ 2.234 A. It stays above zero, so the boost converter runs in continuous mode.' },
      { q: 'Can a boost converter step down?', a: 'No. With the output at or below the input, the simple boost formula does not apply. Use a buck converter instead.' },
    ],
    sources: [
      { label: 'Boost converter (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Boost_converter' },
    ],
  },
  related: ['buck-converter-duty-cycle', 'inductor-energy', 'mosfet-heat', 'transformer-turns-ratio', 'voltage-divider'],
  examples: [
    // D=1-5/12=0.583333; Iavg=2.4; ripple=5*0.583333/(22e-6*400e3=8.8)=0.331439; peak=2.565720; min=2.234280
    { values: { vin: 5, vout: 12, fsw: 400, l: 22, iout: 1 }, expect: { duty: 0.583333, ripple: 0.331439, ipeak: 2.565720, imin: 2.234280 }, tolerance: 1e-4 },
    // D=0.26; Iavg=0.5*5/3.7=0.675676; ripple=3.7*0.26/4.7=0.204681; peak=0.778016; min=0.573335
    { values: { vin: 3.7, vout: 5, fsw: 1000, l: 4.7, iout: 0.5 }, expect: { duty: 0.26, ripple: 0.204681, ipeak: 0.778016, imin: 0.573335 }, tolerance: 1e-4 },
    // D=0.75; Iavg=4; ripple=12*0.75/10=0.9; peak=4.45; min=3.55
    { values: { vin: 12, vout: 48, fsw: 100, l: 100, iout: 1 }, expect: { duty: 0.75, ripple: 0.9, ipeak: 4.45, imin: 3.55 }, tolerance: 1e-4 },
  ],
});
