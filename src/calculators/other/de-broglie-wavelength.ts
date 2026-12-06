import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const H = 6.62607015e-34;
const U = 1.66053906660e-27;
const C = 299792458;
const MASS: Record<string, number> = { electron: 9.1093837015e-31, proton: 1.67262192369e-27, neutron: 1.67492749804e-27 };

export default defineCalculator({
  slug: 'de-broglie-wavelength',
  title: 'de Broglie Wavelength Calculator',
  category: 'other',
  description: 'Calculate the de Broglie wavelength of an electron, proton, neutron or any particle from its mass and speed with λ = h ÷ (m·v). Non-relativistic.',
  keywords: ['de broglie wavelength calculator', 'matter wave wavelength', 'electron wavelength calculator', 'wave particle duality', 'lambda h over mv', 'particle wavelength'],
  updated: '2026-12-06',
  inputs: [
    {
      id: 'particle',
      label: 'Particle',
      type: 'select',
      default: 'electron',
      options: [
        { value: 'electron', label: 'Electron' },
        { value: 'proton', label: 'Proton' },
        { value: 'neutron', label: 'Neutron' },
        { value: 'custom', label: 'Custom mass (atomic mass units)' },
      ],
      info: 'Choose a particle, or enter your own mass in atomic mass units.',
    },
    { id: 'u', label: 'Mass', type: 'number', suffix: 'u', default: 4.0026, min: 0, step: 0.1, showWhen: { input: 'particle', is: 'custom' }, info: 'Mass in unified atomic mass units. A helium-4 atom is about 4.0026 u.' },
    { id: 'v', label: 'Speed', type: 'number', suffix: 'm/s', default: 1000000, min: 0, step: 1000, info: 'Speed of the particle in metres per second. It must be well below the speed of light (299,792,458 m/s).' },
  ],
  outputs: [
    { id: 'nm', label: 'Wavelength', suffix: 'nm', precision: 6, primary: true, info: 'h ÷ (m·v), shown in nanometres.' },
    { id: 'm', label: 'Wavelength', suffix: 'm', format: 'number', precision: 12, info: 'The same wavelength in metres.' },
  ],
  compute: (v) => {
    const sp = num(v.v);
    if (sp === null) return { nm: null };
    let m: number;
    if (v.particle === 'custom') {
      const u = num(v.u);
      if (u === null) return { nm: null };
      m = u * U;
    } else m = MASS[String(v.particle)];
    if (!(m > 0) || sp <= 0) return { nm: null, error: 'Mass and speed must be above 0.' };
    if (sp >= 0.1 * C) return { nm: null, error: 'Above 10% of the speed of light the non-relativistic formula is not accurate. Use a relativistic momentum instead.' };
    const lam = H / (m * sp);
    const ks = [0.25, 0.5, 1, 2, 4];
    return {
      nm: lam * 1e9,
      m: lam,
      note: 'Non-relativistic: valid while the speed is well below the speed of light. The wavelength falls as mass or speed rises.',
      chart: {
        type: 'bar',
        title: 'Wavelength at other speeds (nm)',
        categories: ks.map((k) => `${(sp * k).toExponential(1)} m/s`),
        series: [{ name: 'Wavelength', values: ks.map((k) => (H / (m * sp * k)) * 1e9) }],
        highlight: 2,
        format: { format: 'number' },
      },
      steps: [`m = ${m.toExponential(6)} kg`, `λ = ${H} ÷ (${m.toExponential(4)} × ${sp}) = ${lam.toExponential(5)} m`],
    };
  },
  content: {
    formula: ['λ = h ÷ (m × v)', 'h = 6.62607015 × 10⁻³⁴ J·s (exact)'],
    body: [
      'In quantum mechanics every moving particle behaves like a wave, with a wavelength set by its momentum. This de Broglie wavelength is why electrons can diffract like light and why electron microscopes can see far smaller things than optical ones.',
      'Pick an electron, proton or neutron, or enter a mass in atomic mass units, then give the speed in metres per second. The calculator divides Planck’s constant by the momentum, mass times speed.',
      'The formula used is non-relativistic, so it is accurate only for speeds well below the speed of light. The calculator stops at 10% of the speed of light. Everyday objects have wavelengths far too small to notice.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['An electron (9.1093837 × 10⁻³¹ kg) at 1,000,000 m/s: λ = 6.62607015 × 10⁻³⁴ ÷ (9.1093837 × 10⁻³¹ × 10⁶) = 7.2739 × 10⁻¹⁰ m, or 0.727 nm, similar to the spacing between atoms in a crystal.'] },
    ],
    faq: [
      { q: 'What is the de Broglie wavelength formula?', a: 'λ = h ÷ (m·v), where h is Planck’s constant, m the mass and v the speed (non-relativistic).' },
      { q: 'What is the wavelength of an electron at 10⁶ m/s?', a: 'About 0.727 nm (7.27 × 10⁻¹⁰ m).' },
      { q: 'Why can’t I see the wavelength of a ball?', a: 'Its mass is huge, so the wavelength is smaller than an atomic nucleus by many orders of magnitude.' },
      { q: 'When does the formula fail?', a: 'At speeds near the speed of light you need relativistic momentum. This calculator stops at 10% of the speed of light.' },
    ],
    sources: [
      { label: 'de Broglie, L. (1924). Recherches sur la théorie des quanta (doctoral thesis)' },
      { label: 'NIST CODATA 2018 values for h and particle masses' },
    ],
  },
  related: ['photon-energy-wavelength', 'kinetic-energy', 'momentum-impulse'],
  examples: [
    // h / (m_e × 1e6) = 7.2738951e-10 m
    { values: { particle: 'electron', v: 1000000 }, expect: { nm: 0.72738951, m: 7.2738951e-10 }, tolerance: 1e-6 },
    { values: { particle: 'proton', v: 1000000 }, expect: { nm: 3.96148708e-4 }, tolerance: 1e-9 },
  ],
});
