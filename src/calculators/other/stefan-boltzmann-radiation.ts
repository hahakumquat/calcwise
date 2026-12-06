import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const SIGMA = 5.670374419e-8; // W m^-2 K^-4, exact from k, h and c since 2019
const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const toK = (t: number, u: string) => (u === 'c' ? t + 273.15 : u === 'f' ? ((t - 32) * 5) / 9 + 273.15 : t);

export default defineCalculator({
  slug: 'stefan-boltzmann-radiation',
  title: 'Stefan-Boltzmann Radiation Calculator',
  category: 'other',
  description: 'Find the thermal radiation a surface gives off with the Stefan-Boltzmann law, from area, emissivity and temperature, plus the net power to cooler surroundings.',
  keywords: ['stefan boltzmann calculator', 'thermal radiation calculator', 'black body radiation power', 'radiative heat transfer', 'emissivity calculator'],
  updated: '2026-12-06',
  inputs: [
    { id: 'area', label: 'Surface area', type: 'number', default: 1.8, min: 0, max: 1e12, step: 0.1, suffix: 'm²', info: 'Area of the radiating surface in square metres.' },
    { id: 'e', label: 'Emissivity', type: 'number', default: 0.95, min: 0, max: 1, step: 0.01, info: 'How well the surface radiates compared with a perfect black body: 1 is perfect, polished metal is near 0.05.' },
    { id: 't', label: 'Surface temperature', type: 'number', default: 305, min: -460, max: 1e6, step: 1, info: 'Temperature of the radiating surface, in the unit chosen below.' },
    { id: 'ts', label: 'Surroundings temperature', type: 'number', default: 293.15, min: -460, max: 1e6, step: 1, info: 'Temperature of the surroundings that radiate back, in the same unit.' },
    { id: 'u', label: 'Temperature unit', type: 'select', default: 'k', options: [{ value: 'k', label: 'Kelvin (K)' }, { value: 'c', label: 'Celsius (°C)' }, { value: 'f', label: 'Fahrenheit (°F)' }], info: 'Applies to both temperatures.' },
  ],
  outputs: [
    { id: 'p', label: 'Radiated power', format: 'number', precision: 2, suffix: ' W', primary: true, info: 'P = e·σ·A·T⁴, the power the surface gives off.' },
    { id: 'net', label: 'Net power to surroundings', format: 'number', precision: 2, suffix: ' W', info: 'e·σ·A·(T⁴ − Ts⁴). Negative means the surface gains heat from its surroundings.' },
    { id: 'flux', label: 'Radiated power per m²', format: 'number', precision: 2, suffix: ' W/m²', info: 'Radiated power divided by area.' },
  ],
  compute: (x) => {
    const area = num(x.area), e = num(x.e), t = num(x.t), ts = num(x.ts);
    if (area === null || e === null || t === null || ts === null) return { p: null };
    const u = String(x.u);
    const T = toK(t, u), Ts = toK(ts, u);
    if (area < 0) return { p: null, error: 'Enter an area of 0 or more.' };
    if (e < 0 || e > 1) return { p: null, error: 'Emissivity must be between 0 and 1.' };
    if (T < 0 || Ts < 0) return { p: null, error: 'Temperatures cannot be below absolute zero.' };
    const k = e * SIGMA * area;
    const p = k * T ** 4;
    const absorbed = k * Ts ** 4;
    const net = p - absorbed;
    return {
      p, net, flux: area > 0 ? p / area : 0,
      chart: {
        type: 'bar' as const,
        title: 'Radiation balance',
        categories: ['Radiated', 'Absorbed from surroundings', 'Net'],
        format: { format: 'number' as const, suffix: ' W' },
        highlight: 2,
        series: [{ name: 'Power', values: [p, absorbed, net] }],
      },
      steps: [
        `Surface ${fmt(T)} K, surroundings ${fmt(Ts)} K`,
        `P = ${fmt(e)} × 5.670374419×10⁻⁸ × ${fmt(area)} × ${fmt(T)}⁴ = ${fmt(p)} W`,
        `Net = P − ${fmt(absorbed)} W = ${fmt(net)} W`,
      ],
      note: 'Radiation only. It ignores conduction and convection, and assumes the surroundings behave as a black body with the same emissivity as the surface.',
    };
  },
  content: {
    formula: ['P = e · σ · A · T⁴, with σ = 5.670374419×10⁻⁸ W·m⁻²·K⁻⁴ and T in kelvin.', 'Net P = e · σ · A · (T⁴ − Ts⁴).'],
    body: [
      'Every object above absolute zero gives off thermal radiation, and the power climbs with the fourth power of its absolute temperature. Doubling the temperature in kelvin makes it radiate 16 times as much.',
      'Emissivity says how close the surface is to a perfect black body. Skin, paint and most non-metals are near 0.9 to 0.98, while shiny metal is far lower. Everything runs in your browser and nothing is saved. This is a physics calculation, not a health or safety guide.',
    ],
    faq: [
      { q: 'How much does a 1.8 m² surface at 305 K radiate?', a: 'With emissivity 0.95, P = 0.95 × 5.670374419×10⁻⁸ × 1.8 × 305⁴ ≈ 839.09 W.' },
      { q: 'What is the net power to 293.15 K surroundings?', a: 'Subtract what the surroundings send back: net ≈ 123.00 W for the default numbers.' },
      { q: 'Why must temperature be in kelvin?', a: 'The law uses absolute temperature. The calculator converts °C and °F for you: K = °C + 273.15.' },
      { q: 'Is the constant exact?', a: 'Since the 2019 SI redefinition, σ = 2π⁵k⁴ ÷ (15h³c²) follows from exact constants, giving 5.670374419×10⁻⁸ W·m⁻²·K⁻⁴.' },
    ],
    sources: [{ label: 'NIST CODATA, Stefan-Boltzmann constant', url: 'https://physics.nist.gov/cgi-bin/cuu/Value?sigma' }],
  },
  related: ['kinetic-energy', 'thermal-linear-expansion', 'work-and-power'],
  examples: [
    // python: 0.95*sigma*1.8*305^4 = 839.0874; net with 293.15 K = 122.9977
    { values: { area: 1.8, e: 0.95, t: 305, ts: 293.15, u: 'k' }, expect: { p: 839.0874, net: 122.9977, flux: 466.1597 }, tolerance: 1e-3 },
    // 32.85 C = 306.0 K check via unit conversion: 0.98*sigma*1.8*306.15^4; net vs 20 C
    { values: { area: 1.8, e: 0.98, t: 33, ts: 20, u: 'c' }, expect: { net: 140.0106 }, tolerance: 1e-3 },
  ],
});
