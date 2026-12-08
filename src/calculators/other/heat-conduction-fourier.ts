import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'heat-conduction-fourier',
  title: 'Heat Conduction Calculator (Fourier\'s Law)',
  category: 'other',
  description: 'Calculate heat flow through a wall, window or plate with Fourier\'s law: Q/t = k × A × ΔT ÷ d. Shows watts, and energy per hour and per day.',
  keywords: ['heat conduction calculator', 'fourier law calculator', 'heat transfer through wall', 'thermal conductivity calculator'],
  updated: '2026-12-08',
  inputs: [
    { id: 'k', label: 'Thermal conductivity (k)', type: 'number', suffix: 'W/(m·K)', default: 0.8, min: 0.0001, step: 0.01, info: 'About 0.8 for window glass, 0.04 for mineral wool, 1.0 for brick, 400 for copper.' },
    { id: 'area', label: 'Area (A)', type: 'number', suffix: 'm²', default: 2, min: 0.0001, step: 0.1, info: 'Surface the heat flows through.' },
    { id: 'dT', label: 'Temperature difference (ΔT)', type: 'number', suffix: 'K or °C', default: 20, min: 0, step: 1, info: 'Hot side minus cold side. A difference of 1 °C equals 1 K.' },
    { id: 'd', label: 'Thickness (d)', type: 'number', suffix: 'm', default: 0.006, min: 0.00001, step: 0.001, info: 'Thickness of the material in metres (6 mm = 0.006).' },
  ],
  outputs: [
    { id: 'power', label: 'Heat flow', format: 'number', precision: 1, primary: true, suffix: 'W', info: 'Q/t = k × A × ΔT ÷ d.' },
    { id: 'kwhDay', label: 'Energy per day', format: 'number', precision: 2, suffix: 'kWh', info: 'Heat flow × 24 hours, assuming a constant temperature difference.' },
    { id: 'rValue', label: 'Thermal resistance (d ÷ k)', format: 'number', precision: 4, suffix: 'm²·K/W', info: 'Higher means better insulation.' },
  ],
  compute: (x) => {
    const k = num(x.k), a = num(x.area), dT = num(x.dT), d = num(x.d);
    if (k === null || a === null || dT === null || d === null) return { power: null };
    if (k <= 0 || a <= 0 || d <= 0) return { power: null, error: 'Conductivity, area and thickness must be greater than zero.' };
    if (dT < 0) return { power: null, error: 'Temperature difference cannot be negative.' };
    const p = (k * a * dT) / d;
    const kwhDay = (p * 24) / 1000;
    return {
      power: p,
      kwhDay,
      rValue: d / k,
      chart: { type: 'bar', title: 'Heat flow at different thicknesses (W)', categories: ['½ d', 'd', '2 d', '4 d'], series: [{ name: 'Heat flow', values: [0.5, 1, 2, 4].map((f) => (k * a * dT) / (d * f)) }], format: { format: 'number' } },
      steps: [`Q/t = ${k} × ${a} × ${dT} ÷ ${d} = ${p.toFixed(1)} W`, `Per day: ${p.toFixed(1)} W × 24 h = ${kwhDay.toFixed(2)} kWh`],
    };
  },
  content: {
    formula: ['Q/t = k × A × ΔT ÷ d', 'Thermal resistance = d ÷ k'],
    body: [
      'Fourier\'s law says heat flows through a material in proportion to its conductivity, its area and the temperature difference, and in inverse proportion to its thickness. Double the thickness and the heat flow halves.',
      'This is conduction only, through one uniform layer in steady state. Real walls also lose heat by convection and radiation at their surfaces, so treat the result as the conduction part of the story.',
    ],
    sections: [{ heading: 'Worked example', paragraphs: ['A 2 m² pane of 6 mm glass (k = 0.8) with 20 °C between inside and outside: 0.8 × 2 × 20 ÷ 0.006 = 5,333 W through the glass alone. In practice surface air films cut this a lot.'] }],
    faq: [
      { q: 'What is Fourier\'s law of heat conduction?', a: 'The heat flow rate through a layer is k × A × ΔT ÷ d, where k is conductivity, A area, ΔT the temperature difference and d the thickness.' },
      { q: 'What unit is thermal conductivity in?', a: 'Watts per metre per kelvin, W/(m·K).' },
      { q: 'Why does the result look so high for glass?', a: 'The law ignores the still air films on each surface, which provide much of the real resistance. It gives the heat flow through the material layer only.' },
      { q: 'Do I use kelvin or Celsius for ΔT?', a: 'Either. A difference of 1 °C is the same size as a difference of 1 K.' },
    ],
    sources: [{ label: 'Incropera and DeWitt, Fundamentals of Heat and Mass Transfer, ch. 1 (Fourier\'s law)' }],
  },
  related: ['specific-heat-energy', 'latent-heat-melting', 'stefan-boltzmann-radiation'],
  examples: [
    // 0.8*2*20/0.006 = 5333.33 W; kWh/day = 128.0; R = 0.0075
    { values: { k: 0.8, area: 2, dT: 20, d: 0.006 }, expect: { power: 5333.3, kwhDay: 128, rValue: 0.0075 }, tolerance: 0.01 },
    // 0.04*10*25/0.1 = 100 W; 2.4 kWh/day; R = 2.5
    { values: { k: 0.04, area: 10, dT: 25, d: 0.1 }, expect: { power: 100, kwhDay: 2.4, rValue: 2.5 }, tolerance: 0.01 },
  ],
});
