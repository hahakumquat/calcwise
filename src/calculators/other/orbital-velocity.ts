import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

const GM = 3.986004418e14; // Earth's gravitational parameter, m³/s²
const R_EARTH_KM = 6371; // mean Earth radius

const speed = (hKm: number) => Math.sqrt(GM / ((R_EARTH_KM + hKm) * 1000));

export default defineCalculator({
  slug: 'orbital-velocity',
  title: 'Orbital Velocity Calculator (Satellite Speed)',
  category: 'other',
  description: 'Find the speed and orbital period of a satellite in a circular orbit around Earth from its altitude, with a chart of speed against height.',
  keywords: ['orbital velocity calculator', 'satellite speed calculator', 'circular orbit velocity', 'orbital period from altitude', 'iss orbital speed'],
  updated: '2026-12-05',
  inputs: [
    { id: 'h', label: 'Altitude above Earth', type: 'number', default: 400, min: 0, max: 400000, step: 10, suffix: 'km', info: 'Height above the surface. The International Space Station is at about 400 km; geostationary orbit is 35,786 km.' },
  ],
  outputs: [
    { id: 'v', label: 'Orbital speed', format: 'number', precision: 0, suffix: 'm/s', primary: true, info: 'Speed needed to stay in a circular orbit at that height.' },
    { id: 'kmh', label: 'Orbital speed in km/h', format: 'number', precision: 0, suffix: 'km/h', info: 'Metres per second times 3.6.' },
    { id: 'period', label: 'Orbital period', format: 'number', precision: 1, suffix: 'minutes', info: 'Time for one full lap of the orbit.' },
  ],
  compute: (v) => {
    const h = num(v.h);
    if (h === null) return { v: null };
    if (h < 0) return { v: null, error: 'Enter an altitude of zero or more.' };
    const r = (R_EARTH_KM + h) * 1000;
    const vel = Math.sqrt(GM / r);
    const periodMin = (2 * Math.PI * r) / vel / 60;
    const top = Math.max(h, 1000);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let k = 0; k <= 6; k++) {
      const x = Math.round((top * 1.5 * k) / 6);
      xs.push(x);
      ys.push(speed(x));
    }
    return {
      v: vel, kmh: vel * 3.6, period: periodMin,
      badge: `${fmt(vel / 1000, 2)} km/s`,
      chart: {
        type: 'line' as const,
        title: 'Orbital speed by altitude',
        x: xs, xLabel: 'Altitude (km)',
        yLabel: 'Speed (m/s)',
        series: [{ name: 'Speed', values: ys }],
      },
      note: 'Higher orbits are slower: a satellite further out has weaker gravity to balance and a longer lap to run.',
      steps: [
        `r = ${fmt(R_EARTH_KM, 0)} km + ${fmt(h, 0)} km = ${fmt(r / 1000, 0)} km`,
        'v = √(GM ÷ r), with GM = 3.986004 × 10¹⁴ m³/s²',
        `v = ${fmt(vel, 0)} m/s (${fmt(vel * 3.6, 0)} km/h)`,
        `T = 2πr ÷ v = ${fmt(periodMin, 1)} minutes`,
      ],
    };
  },
  content: {
    formula: [
      'v = √(GM ÷ r), T = 2πr ÷ v',
      'v: circular orbital speed, G·M: Earth’s gravitational parameter (3.986004 × 10¹⁴ m³/s²), r: Earth’s mean radius (6,371 km) plus altitude, T: orbital period',
    ],
    body: [
      'A satellite in a circular orbit is always falling toward Earth but moving sideways fast enough to keep missing it. The speed that balances gravity at distance r from Earth’s centre is √(GM ÷ r).',
      'The calculator assumes a perfectly circular orbit, a spherical Earth and no air drag, so real satellites differ slightly. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How fast does the International Space Station travel?', a: 'At 400 km, r = 6,771 km and v = √(3.986004 × 10¹⁴ ÷ 6,771,000) = 7,673 m/s, about 27,621 km/h, with a lap of 92.4 minutes.' },
      { q: 'What is the speed of a geostationary satellite?', a: 'At 35,786 km, v = 3,075 m/s and the period is 1,435.7 minutes (23.93 hours), one Earth rotation.' },
      { q: 'What is the speed just above the surface?', a: 'At 0 km, v = 7,910 m/s and T = 84.3 minutes. This is the first cosmic velocity, ignoring air.' },
      { q: 'Is this the same as escape velocity?', a: 'No. Escape speed is √2 times the circular orbital speed at the same distance.' },
    ],
    sources: [{ label: 'Wikipedia, Orbital speed', url: 'https://en.wikipedia.org/wiki/Orbital_speed' }],
  },
  related: ['escape-velocity', 'keplers-third-law', 'gravitational-force'],
  examples: [
    // sqrt(3.986004418e14 / 6.371e6) = 7909.79 ; T = 84.347 min
    { values: { h: 0 }, expect: { v: 7909.79, kmh: 28475.25, period: 84.35 }, tolerance: 1e-2 },
    // r = 6.771e6 -> 7672.60 m/s ; 92.414 min
    { values: { h: 400 }, expect: { v: 7672.6, kmh: 27621.36, period: 92.41 }, tolerance: 1e-2 },
    // geostationary: 3074.92 m/s ; 1435.70 min
    { values: { h: 35786 }, expect: { v: 3074.92, period: 1435.7 }, tolerance: 1e-2 },
  ],
});
