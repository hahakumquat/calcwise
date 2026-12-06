import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const B = 2.897771955e-3;

const chartFor = (tk: number) => {
  const ks = [0.5, 0.75, 1, 1.5, 2];
  return {
    type: 'bar' as const,
    title: 'Peak wavelength at other temperatures (nm)',
    categories: ks.map((k) => `${(tk * k).toFixed(0)} K`),
    series: [{ name: 'Peak wavelength', values: ks.map((k) => (B / (tk * k)) * 1e9) }],
    highlight: 2,
    format: { format: 'number' as const },
  };
};

export default defineCalculator({
  slug: 'wien-displacement-law',
  title: "Wien's Displacement Law Calculator",
  category: 'other',
  description: "Find the peak wavelength of thermal radiation from an object's temperature with Wien's displacement law, or the temperature from a peak wavelength.",
  keywords: ["wien's displacement law calculator", 'peak wavelength calculator', 'blackbody peak wavelength', 'temperature from peak wavelength', 'color of a star temperature', 'wien constant'],
  updated: '2026-12-06',
  inputs: [
    {
      id: 'mode',
      label: 'Find',
      type: 'select',
      default: 'wavelength',
      segmented: true,
      options: [
        { value: 'wavelength', label: 'Peak wavelength' },
        { value: 'temperature', label: 'Temperature' },
      ],
      info: 'Choose whether you know the temperature or the peak wavelength.',
    },
    { id: 't', label: 'Temperature', type: 'number', unit: 'temperature', units: ['k', 'c', 'f'], defaultUnit: 'k', default: 5772, showWhen: { input: 'mode', is: 'wavelength' }, info: 'Surface temperature of the object. The default is the Sun, about 5,772 K.' },
    { id: 'w', label: 'Peak wavelength', type: 'number', suffix: 'nm', default: 502, min: 0, step: 1, showWhen: { input: 'mode', is: 'temperature' }, info: 'Wavelength of strongest emission, in nanometres.' },
  ],
  outputs: [
    { id: 'peak', label: 'Peak wavelength', suffix: 'nm', precision: 2, primary: true, showWhen: { input: 'mode', is: 'wavelength' }, info: 'b ÷ T, with b = 2.897771955 × 10⁻³ m·K.' },
    { id: 'temp', label: 'Temperature', suffix: 'K', precision: 0, primary: true, showWhen: { input: 'mode', is: 'temperature' }, info: 'b ÷ peak wavelength.' },
  ],
  compute: (v) => {
    if (v.mode === 'temperature') {
      const w = num(v.w);
      if (w === null) return { temp: null };
      if (w <= 0) return { temp: null, error: 'Enter a peak wavelength above 0.' };
      const t = B / (w * 1e-9);
      return {
        temp: t,
        chart: chartFor(t),
        note: 'Assumes an ideal blackbody. Real objects only approximate this, and the peak depends on whether you plot per wavelength or per frequency.',
        steps: [`T = ${B} ÷ ${w} nm = ${t.toFixed(0)} K`],
      };
    }
    const tc = num(v.t);
    if (tc === null) return { peak: null };
    const tk = tc + 273.15;
    if (tk <= 0) return { peak: null, error: 'The temperature must be above absolute zero (0 K).' };
    const peak = (B / tk) * 1e9;
    return {
      peak,
      chart: chartFor(tk),
      note: 'Assumes an ideal blackbody. Real objects only approximate this, and the peak depends on whether you plot per wavelength or per frequency.',
      steps: [`λmax = ${B} ÷ ${tk.toFixed(2)} K = ${peak.toFixed(2)} nm`],
    };
  },
  content: {
    formula: ['λmax = b ÷ T, with b = 2.897771955 × 10⁻³ m·K', 'T = b ÷ λmax'],
    body: [
      'Wien’s displacement law says the wavelength where a hot object glows brightest is inversely proportional to its absolute temperature. Hotter objects peak at shorter wavelengths, which is why a heated metal goes from red to white to blue-white.',
      'Choose whether you know the temperature or the peak wavelength. The calculator uses the 2019 SI value of Wien’s constant, b = 2.897771955 × 10⁻³ m·K. Temperatures can be entered in kelvin, Celsius or Fahrenheit.',
      'The law applies to an ideal blackbody. The Sun peaks in green light at about 502 nm, while a room-temperature object peaks deep in the infrared, around 10 µm.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['The Sun’s surface is about 5,772 K. λmax = 2.897771955 × 10⁻³ ÷ 5,772 = 5.0204 × 10⁻⁷ m = 502.04 nm, which is green light.'] },
    ],
    faq: [
      { q: 'What is Wien’s displacement law?', a: 'λmax = b ÷ T: the peak wavelength of blackbody radiation equals Wien’s constant divided by absolute temperature.' },
      { q: 'What wavelength does the Sun peak at?', a: 'About 502 nm for a surface temperature of 5,772 K.' },
      { q: 'What temperature peaks at 500 nm?', a: 'About 5,796 K: 2.897771955 × 10⁻³ ÷ 500 × 10⁻⁹.' },
      { q: 'Does it work for people and everyday objects?', a: 'Roughly. Around 310 K the peak is near 9.3 µm, in the infrared, which thermal cameras detect.' },
    ],
    sources: [
      { label: 'NIST CODATA 2018: Wien wavelength displacement law constant b = 2.897 771 955 × 10⁻³ m K' },
    ],
  },
  related: ['stefan-boltzmann-radiation', 'photon-energy-wavelength', 'carnot-efficiency'],
  examples: [
    // 2.897771955e-3 / 5772 K = 5.0204e-7 m = 502.0395 nm
    { values: { mode: 'wavelength', t: 5772 - 273.15 }, expect: { peak: 502.039493 }, tolerance: 1e-4 },
    // 2.897771955e-3 / 500e-9 = 5795.54 K
    { values: { mode: 'temperature', w: 500 }, expect: { temp: 5795.54391 }, tolerance: 1e-3 },
  ],
});
