import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'dbm-to-milliwatts',
  title: 'dBm to mW Converter',
  category: 'developer',
  description: 'Convert a power level in dBm to milliwatts and watts, plus dBW and the RMS voltage across a load such as 50 ohms. Handy for Wi-Fi and radio signal levels.',
  keywords: ['dbm to mw', 'dbm to watts converter', 'dbm to milliwatts', 'dbm calculator', 'wifi dbm to mw', 'dbm to dbw', 'dbm to voltage'],
  updated: '2026-12-09',
  inputs: [
    { id: 'dbm', label: 'Power level (dBm)', type: 'number', default: 20, min: -200, max: 200, step: 1, suffix: 'dBm', info: 'Decibels relative to 1 milliwatt. 0 dBm is 1 mW; a typical Wi-Fi router transmits around 20 dBm.' },
    { id: 'ohms', label: 'Load impedance (ohms)', type: 'number', default: 50, min: 0.001, step: 1, suffix: 'Ω', info: 'Used only for the voltage. 50 Ω is the standard for radio and test gear; 75 Ω for video.' },
  ],
  outputs: [
    { id: 'mw', label: 'Power', suffix: ' mW', precision: 6, primary: true, info: 'mW = 10^(dBm ÷ 10).' },
    { id: 'w', label: 'Power in watts', suffix: ' W', precision: 9, info: 'Milliwatts ÷ 1000.' },
    { id: 'dbw', label: 'Level in dBW', suffix: ' dBW', precision: 2, info: 'dBW = dBm − 30, relative to 1 watt.' },
    { id: 'vrms', label: 'RMS voltage across the load', suffix: ' V', precision: 6, info: 'V = √(P × R), with P in watts and R your load impedance.' },
  ],
  compute: (v) => {
    const dbm = num(v.dbm), ohms = num(v.ohms);
    if (dbm === null || ohms === null) return { mw: null };
    if (ohms <= 0) return { mw: null, error: 'Impedance must be above 0.' };
    const mw = Math.pow(10, dbm / 10);
    const w = mw / 1000;
    const dbw = dbm - 30;
    const vrms = Math.sqrt(w * ohms);
    const pts = [-30, -20, -10, 0, 10, 20, 30];
    return {
      mw, w, dbw, vrms,
      note: 'Every +3 dB roughly doubles the power and every +10 dB multiplies it by 10.',
      chart: {
        type: 'bar',
        title: 'Milliwatts at common dBm levels',
        categories: pts.map((p) => `${p} dBm`),
        series: [{ name: 'mW', values: pts.map((p) => Math.pow(10, p / 10)) }],
        format: { format: 'number' },
      },
      steps: [
        `mW = 10^(${fmt(dbm)} ÷ 10) = ${fmt(mw, 6)} mW`,
        `W = ${fmt(mw, 6)} ÷ 1000 = ${fmt(w, 9)} W`,
        `dBW = ${fmt(dbm)} − 30 = ${fmt(dbw, 2)} dBW`,
        `V = √(${fmt(w, 9)} × ${fmt(ohms)}) = ${fmt(vrms, 6)} V`,
      ],
    };
  },
  content: {
    formula: ['mW = 10^(dBm ÷ 10)', 'dBm = 10 × log10(mW)', 'dBW = dBm − 30', 'V(rms) = √(P × R)'],
    body: [
      'dBm is a power level on a logarithmic scale, measured against 1 milliwatt. 0 dBm is exactly 1 mW. Each +10 dBm multiplies the power by 10, and each +3 dBm roughly doubles it, which is why radio and Wi-Fi specs use it instead of long strings of zeros.',
      'To convert, raise 10 to the power of dBm ÷ 10. 20 dBm is 10^2 = 100 mW and 30 dBm is 10^3 = 1000 mW = 1 W. Negative values are fractions of a milliwatt: −30 dBm is 0.001 mW, or 1 microwatt.',
      'The voltage assumes a steady sine-wave signal across a purely resistive load, using P = V² ÷ R. It is a quick estimate, not a measurement of a real antenna.',
    ],
    faq: [
      { q: 'How many milliwatts is 20 dBm?', a: '10^(20 ÷ 10) = 100 mW.' },
      { q: 'How many watts is 30 dBm?', a: '10^(30 ÷ 10) = 1000 mW, which is 1 W.' },
      { q: 'What is 0 dBm in milliwatts?', a: 'Exactly 1 mW, because 10^0 = 1.' },
      { q: 'What is the difference between dBm and dBW?', a: 'dBm is relative to 1 mW and dBW to 1 W, so dBW = dBm − 30.' },
      { q: 'What voltage is 0 dBm across 50 ohms?', a: '√(0.001 W × 50 Ω) = √0.05 ≈ 0.2236 V RMS.' },
    ],
    sources: [
      { label: 'Decibel: dBm (Wikipedia)', url: 'https://en.wikipedia.org/wiki/DBm' },
    ],
  },
  related: ['decibel-sum', 'log', 'nyquist-sampling-rate', 'sound-level-distance'],
  examples: [
    // 10^(20/10)=100 mW; 0.1 W; dBW -10; V=sqrt(0.1*50)=sqrt(5)=2.2360680
    { values: { dbm: 20, ohms: 50 }, expect: { mw: 100, w: 0.1, dbw: -10, vrms: 2.2360680 }, tolerance: 1e-6 },
    // 0 dBm = 1 mW; V = sqrt(0.001*50)=0.2236068
    { values: { dbm: 0, ohms: 50 }, expect: { mw: 1, w: 0.001, dbw: -30, vrms: 0.2236068 }, tolerance: 1e-6 },
    // -30 dBm = 0.001 mW
    { values: { dbm: -30, ohms: 75 }, expect: { mw: 0.001, dbw: -60 }, tolerance: 1e-9 },
  ],
});
