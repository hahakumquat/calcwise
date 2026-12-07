import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const H = 6.62607015e-34; // J·s, exact
const C = 299792458; // m/s, exact
const E = 1.602176634e-19; // C, exact
const fmt = (n: number, d = 3) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const sci = (n: number) => n.toExponential(4).replace('e', '×10^').replace('^+', '^');

export default defineCalculator({
  slug: 'photon-energy-wavelength',
  title: 'Photon Energy Calculator',
  category: 'other',
  description: 'Find the energy of a photon in joules and electron-volts from its wavelength or frequency using E = hc/λ, with the matching frequency.',
  keywords: ['photon energy calculator', 'energy from wavelength', 'e = hf calculator', 'electron volts from wavelength', 'planck equation'],
  updated: '2026-12-06',
  inputs: [
    { id: 'mode', label: 'I know the', type: 'select', default: 'wl', options: [{ value: 'wl', label: 'Wavelength' }, { value: 'f', label: 'Frequency' }], info: 'Pick which one you will enter.' },
    { id: 'wl', label: 'Wavelength', type: 'number', default: 500, min: 1e-12, max: 1e12, step: 10, info: 'Used when you know the wavelength, in the unit chosen next.' },
    { id: 'wu', label: 'Wavelength unit', type: 'select', default: 'nm', options: [{ value: 'nm', label: 'nm' }, { value: 'um', label: 'µm' }, { value: 'm', label: 'm' }], info: 'Visible light spans about 380 to 750 nm.' },
    { id: 'f', label: 'Frequency', type: 'number', default: 2.4, min: 1e-12, max: 1e30, step: 0.1, info: 'Used when you know the frequency, in the unit chosen next.' },
    { id: 'fu', label: 'Frequency unit', type: 'select', default: 'ghz', options: [{ value: 'hz', label: 'Hz' }, { value: 'mhz', label: 'MHz' }, { value: 'ghz', label: 'GHz' }, { value: 'thz', label: 'THz' }], info: 'Wi-Fi at 2.4 GHz is a handy example.' },
  ],
  outputs: [
    { id: 'ev', label: 'Photon energy', format: 'number', precision: 4, suffix: ' eV', primary: true, info: 'Energy in electron-volts: joules ÷ 1.602176634×10⁻¹⁹.' },
    { id: 'j', label: 'Photon energy in joules', format: 'text', info: 'E = h·f = h·c ÷ λ.' },
    { id: 'wlnm', label: 'Wavelength', format: 'number', precision: 4, suffix: ' nm', info: 'Wavelength in nanometres.' },
    { id: 'thz', label: 'Frequency', format: 'number', precision: 4, suffix: ' THz', info: 'Frequency in terahertz.' },
  ],
  compute: (x) => {
    let lam: number;
    if (String(x.mode) === 'f') {
      const f = num(x.f);
      if (f === null) return { ev: null };
      if (f <= 0) return { ev: null, error: 'Frequency must be above 0.' };
      const mult = { hz: 1, mhz: 1e6, ghz: 1e9, thz: 1e12 }[String(x.fu)] ?? 1e9;
      lam = C / (f * mult);
    } else {
      const w = num(x.wl);
      if (w === null) return { ev: null };
      if (w <= 0) return { ev: null, error: 'Wavelength must be above 0.' };
      const mult = { nm: 1e-9, um: 1e-6, m: 1 }[String(x.wu)] ?? 1e-9;
      lam = w * mult;
    }
    const f = C / lam;
    const j = (H * C) / lam;
    const ev = j / E;
    return {
      ev, j: `${sci(j)} J`, wlnm: lam * 1e9, thz: f / 1e12,
      chart: {
        type: 'bar' as const,
        title: 'Energy compared with common light',
        categories: ['UV-C 254 nm', 'Blue 450 nm', 'Red 700 nm', 'Yours'],
        format: { format: 'number' as const, suffix: ' eV' },
        highlight: 3,
        series: [{ name: 'Energy', values: [254, 450, 700].map((n) => (H * C) / (n * 1e-9) / E).concat(ev) }],
      },
      steps: [`λ = ${fmt(lam * 1e9)} nm, f = ${fmt(f / 1e12, 4)} THz`, `E = h·c ÷ λ = ${sci(j)} J = ${fmt(ev, 4)} eV`],
      note: 'Shorter wavelength means higher frequency and higher energy per photon.',
    };
  },
  content: {
    formula: ['E = h·f = h·c ÷ λ, with h = 6.62607015×10⁻³⁴ J·s and c = 299,792,458 m/s.', 'Energy in eV = E ÷ 1.602176634×10⁻¹⁹. Shortcut: E(eV) ≈ 1239.84 ÷ λ(nm).'],
    body: [
      'Light comes in packets called photons, and each one carries energy set only by its frequency. Blue and ultraviolet photons carry more energy than red and infrared ones, which is why UV can damage skin and a Wi-Fi signal cannot.',
      'The three constants used are exact by the definition of the SI units since 2019. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is the energy of 500 nm green light?', a: 'E = h·c ÷ 500 nm = 3.973×10⁻¹⁹ J, which is 2.480 eV.' },
      { q: 'What is a Wi-Fi photon at 2.4 GHz?', a: 'h × 2.4×10⁹ Hz = 1.59×10⁻²⁴ J, about 9.93×10⁻⁶ eV, millions of times less than visible light.' },
      { q: 'Is there a quick mental formula?', a: 'Yes: energy in eV ≈ 1239.84 ÷ wavelength in nm, so 500 nm gives 2.48 eV.' },
      { q: 'Does intensity change the photon energy?', a: 'No. Brighter light has more photons, not more energetic ones.' },
    ],
    sources: [{ label: 'NIST, Fundamental physical constants', url: 'https://physics.nist.gov/cgi-bin/cuu/Category?view=html' }],
  },
  related: ['frequency-wavelength', 'stefan-boltzmann-radiation', 'kinetic-energy', 'de-broglie-wavelength'],
  examples: [
    // h*c/500nm = 3.972892e-19 J = 2.479684 eV; f = 599.585 THz
    { values: { mode: 'wl', wl: 500, wu: 'nm', f: 2.4, fu: 'ghz' }, expect: { ev: 2.479684, wlnm: 500, thz: 599.584916 }, tolerance: 1e-5 },
    // 2.4 GHz -> 9.925602e-6 eV
    { values: { mode: 'f', wl: 500, wu: 'nm', f: 2.4, fu: 'ghz' }, expect: { ev: 9.925602e-6 }, tolerance: 1e-5 },
  ],
});
