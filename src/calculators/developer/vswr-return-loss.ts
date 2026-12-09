import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'vswr-return-loss',
  title: 'VSWR and Return Loss Calculator',
  category: 'developer',
  description: 'Convert a load impedance and line impedance into VSWR, reflection coefficient, return loss, mismatch loss and the share of power reflected.',
  keywords: ['vswr calculator', 'return loss calculator', 'reflection coefficient calculator', 'vswr to return loss', 'antenna mismatch loss', 'swr calculator'],
  updated: '2026-12-09',
  inputs: [
    { id: 'zl', label: 'Load impedance (Ω)', type: 'number', default: 75, min: 0.001, step: 1, suffix: 'Ω', info: 'Resistance of the antenna or load. This calculator treats it as purely resistive.' },
    { id: 'z0', label: 'Line impedance (Ω)', type: 'number', default: 50, min: 0.001, step: 1, suffix: 'Ω', info: 'Characteristic impedance of the cable. Coax is usually 50 Ω or 75 Ω.' },
  ],
  outputs: [
    { id: 'vswr', label: 'VSWR', suffix: ' : 1', precision: 3, primary: true, info: 'VSWR = (1 + |Γ|) / (1 − |Γ|). A perfect match is 1 : 1.' },
    { id: 'gamma', label: 'Reflection coefficient |Γ|', precision: 4, info: '|Γ| = |ZL − Z0| / (ZL + Z0).' },
    { id: 'rl', label: 'Return loss', suffix: ' dB', precision: 2, info: 'RL = −20·log10(|Γ|). Higher is better; a perfect match has no reflection, so it is not shown.' },
    { id: 'refl', label: 'Power reflected', suffix: ' %', precision: 2, info: '|Γ|² as a percentage of the forward power.' },
    { id: 'ml', label: 'Mismatch loss', suffix: ' dB', precision: 3, info: 'ML = −10·log10(1 − |Γ|²): power that never reaches the load.' },
  ],
  compute: (v) => {
    const zl = num(v.zl), z0 = num(v.z0);
    if (zl === null || z0 === null) return { vswr: null };
    if (zl <= 0 || z0 <= 0) return { vswr: null, error: 'Both impedances must be above 0 Ω.' };
    const g = Math.abs(zl - z0) / (zl + z0);
    const vswr = (1 + g) / (1 - g);
    const rl = g === 0 ? null : -20 * Math.log10(g);
    const refl = g * g * 100;
    const ml = -10 * Math.log10(1 - g * g);
    const gs = [0, 0.1, 0.2, 0.33, 0.5, 0.7];
    return {
      vswr, gamma: g, rl, refl, ml,
      note: 'A load that equals the line impedance reflects nothing. Real antennas also have reactance, which this simple version ignores.',
      chart: {
        type: 'bar',
        title: 'Power reflected at common |Γ| (%)',
        categories: gs.map((x) => `|Γ| ${x}`),
        series: [{ name: 'Reflected (%)', values: gs.map((x) => x * x * 100) }],
        format: { format: 'number' },
      },
      steps: [
        `|Γ| = |${fmt(zl)} − ${fmt(z0)}| / (${fmt(zl)} + ${fmt(z0)}) = ${fmt(g, 4)}`,
        `VSWR = (1 + ${fmt(g, 4)}) / (1 − ${fmt(g, 4)}) = ${fmt(vswr, 3)}`,
        rl === null ? 'Return loss is unlimited because nothing is reflected.' : `Return loss = −20·log10(${fmt(g, 4)}) = ${fmt(rl, 2)} dB`,
      ],
    };
  },
  content: {
    formula: ['|Γ| = |ZL − Z0| / (ZL + Z0)', 'VSWR = (1 + |Γ|) / (1 − |Γ|)', 'Return loss = −20·log10(|Γ|)', 'Mismatch loss = −10·log10(1 − |Γ|²)'],
    body: [
      'When a transmission line feeds a load whose impedance differs from the line, part of the signal bounces back. The reflection coefficient |Γ| measures how much, and VSWR, return loss and mismatch loss are three ways of saying the same thing.',
      'A VSWR of 1 : 1 is a perfect match. Many radio designers aim for 1.5 : 1 or better, which is a return loss of about 14 dB and only 4% of power reflected.',
      'This version treats the load as a pure resistance. Real antennas have reactance too, so use it as a quick estimate rather than a full network analysis.',
    ],
    faq: [
      { q: 'What is the VSWR of a 75 Ω load on a 50 Ω line?', a: '|Γ| = 25 / 125 = 0.2, so VSWR = 1.2 / 0.8 = 1.5 : 1, with a return loss of about 13.98 dB.' },
      { q: 'What is the VSWR of a 100 Ω load on a 50 Ω line?', a: '|Γ| = 1/3, so VSWR = 2 : 1, return loss about 9.54 dB and 11.1% of power reflected.' },
      { q: 'What VSWR is considered good?', a: 'Below 1.5 : 1 is excellent and below 2 : 1 is usually acceptable for most radios.' },
      { q: 'Is higher return loss better?', a: 'Yes. More dB of return loss means less power reflected back toward the transmitter.' },
      { q: 'Why is a perfect match not given a return loss?', a: 'With no reflection the formula needs log10(0), so the return loss is unlimited.' },
    ],
    sources: [
      { label: 'Standing wave ratio (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Standing_wave_ratio' },
      { label: 'Return loss (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Return_loss' },
    ],
  },
  related: ['free-space-path-loss', 'dbm-to-milliwatts', 'decibel-sum', 'frequency-wavelength'],
  examples: [
    // g=25/125=0.2; vswr=1.5; rl=13.97940; refl 4; ml=-10log10(0.96)=0.177288
    { values: { zl: 75, z0: 50 }, expect: { vswr: 1.5, gamma: 0.2, rl: 13.9794, refl: 4, ml: 0.177288 }, tolerance: 1e-4 },
    // g=1/3; vswr=2; rl=9.542425; refl 11.1111; ml=-10log10(8/9)=0.511525
    { values: { zl: 100, z0: 50 }, expect: { vswr: 2, rl: 9.542425, refl: 11.11111, ml: 0.511525 }, tolerance: 1e-4 },
    // g=150/250=0.6; vswr=4; rl=4.436975; refl 36; ml=-10log10(0.64)=1.938200
    { values: { zl: 200, z0: 50 }, expect: { vswr: 4, rl: 4.436975, refl: 36, ml: 1.9382 }, tolerance: 1e-4 },
  ],
});
