import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const G = 6.674e-11;

// Mass in kg, mean radius in m.
const BODIES: Record<string, { name: string; M: number; r: number }> = {
  earth: { name: 'Earth', M: 5.972e24, r: 6.371e6 },
  moon: { name: 'Moon', M: 7.342e22, r: 1.7374e6 },
  mars: { name: 'Mars', M: 6.417e23, r: 3.3895e6 },
  jupiter: { name: 'Jupiter', M: 1.898e27, r: 6.9911e7 },
};

const vEsc = (M: number, r: number) => Math.sqrt((2 * G * M) / r);
const V_EARTH = vEsc(BODIES.earth.M, BODIES.earth.r);

export default defineCalculator({
  slug: 'escape-velocity',
  title: 'Escape Velocity Calculator for Any Planet',
  category: 'other',
  description: 'Calculate the escape velocity of Earth, the Moon, Mars, Jupiter or your own planet from its mass and radius, in km/s, m/s and km/h.',
  metaDescription: 'Escape velocity calculator: v = √(2GM/r). Pick Earth, Moon, Mars or Jupiter, or enter a mass and radius, for km/s, m/s and km/h.',
  updated: '2026-11-29',
  keywords: ['escape velocity calculator', 'escape velocity of earth', 'escape velocity formula', 'how fast to leave a planet', 'escape velocity of the moon', 'escape speed'],
  inputs: [
    { id: 'body', label: 'Planet or moon', type: 'select', default: 'earth', options: [
      { value: 'earth', label: 'Earth' },
      { value: 'moon', label: 'Moon' },
      { value: 'mars', label: 'Mars' },
      { value: 'jupiter', label: 'Jupiter' },
      { value: 'custom', label: 'Custom mass and radius' },
    ], info: 'Pick a world, or choose Custom to enter your own mass and radius.' },
    { id: 'mass', label: 'Mass (kg)', type: 'number', default: 5.972e24, min: 0, step: 1e22, showWhen: { input: 'body', is: 'custom' }, info: 'Mass of the planet or moon in kilograms. Earth is about 5.972e24 kg. You can type 5.972e24.' },
    { id: 'radius', label: 'Radius (m)', type: 'number', default: 6.371e6, min: 0, step: 1000, showWhen: { input: 'body', is: 'custom' }, info: 'Distance from the centre to the surface, in metres. Earth is about 6.371e6 m (6,371 km).' },
  ],
  outputs: [
    { id: 'kms', label: 'Escape velocity (km/s)', format: 'number', precision: 3, primary: true, info: 'The minimum launch speed, ignoring air drag, for an object to coast away from the surface and never fall back.' },
    { id: 'ms', label: 'Escape velocity (m/s)', format: 'number', precision: 1, info: 'The same speed in metres per second.' },
    { id: 'kmh', label: 'Escape velocity (km/h)', format: 'number', precision: 0, info: 'The same speed in kilometres per hour.' },
    { id: 'earth', label: 'Multiple of Earth', format: 'number', precision: 3, suffix: '× Earth', info: 'This escape velocity divided by Earth\'s, about 11,186 m/s. Below 1 means it is easier to leave than Earth.' },
  ],
  compute: (x) => {
    const key = typeof x.body === 'string' ? x.body : 'earth';
    const custom = key === 'custom';
    const M = custom ? num(x.mass) : (BODIES[key]?.M ?? null);
    const r = custom ? num(x.radius) : (BODIES[key]?.r ?? null);
    if (M === null || r === null) return { kms: null };
    if (M <= 0) return { kms: null, error: 'Enter a mass above 0.' };
    if (r <= 0) return { kms: null, error: 'Enter a radius above 0.' };
    const v = vEsc(M, r);
    const name = custom ? 'Your world' : BODIES[key].name;
    const steps = [
      `2GM = 2 × ${G} × ${fmt(M, 5)} = ${fmt(2 * G * M, 5)}`,
      `2GM ÷ r = ${fmt(2 * G * M, 5)} ÷ ${fmt(r, 5)} = ${fmt((2 * G * M) / r, 5)}`,
      `v = √${fmt((2 * G * M) / r, 5)} = ${fmt(v, 6)} m/s`,
      `${fmt(v, 6)} m/s × 3.6 = ${fmt(v * 3.6, 6)} km/h`,
    ];
    const cats = Object.keys(BODIES).map((k) => BODIES[k].name);
    const vals = Object.keys(BODIES).map((k) => vEsc(BODIES[k].M, BODIES[k].r) / 1000);
    if (custom) { cats.push('Yours'); vals.push(v / 1000); }
    return {
      kms: v / 1000,
      ms: v,
      kmh: v * 3.6,
      earth: v / V_EARTH,
      tone: 'ok',
      badge: `${name}: ${fmt(v / 1000, 4)} km/s`,
      chart: {
        type: 'bar',
        title: 'Escape velocity by world (km/s)',
        categories: cats,
        series: [{ name: 'Escape velocity', values: vals }],
        highlight: custom ? cats.length - 1 : Object.keys(BODIES).indexOf(key),
      },
      steps,
      note: 'Escape velocity is measured from the surface and ignores air drag, rotation and the pull of other bodies. A rocket does not need to reach it in one burst.',
    };
  },
  content: {
    formula: ['v = √(2 G M ÷ r)', 'G = 6.674 × 10⁻¹¹ N m² ÷ kg²', 'km/h = m/s × 3.6'],
    body: [
      'Escape velocity is the speed at which an object\'s kinetic energy exactly equals the gravitational energy holding it to a world. Launch faster than this from the surface and, ignoring air drag, it never comes back. The formula is v = √(2GM ÷ r), where M is the mass of the world and r its radius.',
      'For Earth, M = 5.972 × 10²⁴ kg and r = 6.371 × 10⁶ m. 2GM is 7.971 × 10¹⁴, divided by r that is 1.2512 × 10⁸, and the square root is about 11,186 m/s, or 11.19 km/s (roughly 40,270 km/h).',
      'The Moon has far less mass and a smaller radius: 2GM ÷ r works out to 5.641 × 10⁶, so v is about 2,375 m/s, only 0.212 times Earth\'s. Jupiter\'s escape velocity is about 60.2 km/s.',
      'Escape velocity does not depend on the mass of the object leaving, only on the world it leaves. Orbital speed near the surface is lower, at escape velocity divided by √2.',
    ],
    faq: [
      { q: 'What is the escape velocity of Earth?', a: 'About 11,186 m/s, which is 11.19 km/s or roughly 40,270 km/h, using Earth\'s mass of 5.972 × 10²⁴ kg and radius of 6.371 × 10⁶ m.' },
      { q: 'What is the escape velocity of the Moon?', a: 'About 2,375 m/s (2.38 km/s), which is 0.212 times Earth\'s escape velocity.' },
      { q: 'What is the formula for escape velocity?', a: 'v = √(2GM ÷ r), with G = 6.674 × 10⁻¹¹ N m² ÷ kg², M the mass of the planet in kg and r its radius in metres.' },
      { q: 'Does the mass of the rocket matter?', a: 'No. Escape velocity depends only on the mass and radius of the world you are leaving, not on the object. A heavier object just needs more energy to reach that speed.' },
      { q: 'Why can a rocket leave Earth below 11.2 km/s?', a: 'Because a rocket keeps burning fuel as it climbs. Escape velocity is the speed needed for an unpowered launch from the surface in one go.' },
    ],
    sources: [],
  },
  related: ['free-fall', 'kinetic-energy', 'projectile-motion', 'terminal-velocity'],
  examples: [
    // 2GM = 2 * 6.674e-11 * 5.972e24 = 7.9715e14; / 6.371e6 = 1.25122e8; sqrt = 11185.73 m/s
    { values: { body: 'earth' }, expect: { ms: 11185.7265, kms: 11.185726, kmh: 40268.615, earth: 1 }, tolerance: 0.000001 },
    // 2GM = 9.800e12 ... / 1.7374e6 = 5.641e6; sqrt = 2375.01 m/s; 2375.01 / 11185.73 = 0.2123
    { values: { body: 'moon' }, expect: { ms: 2375.0097, earth: 0.212325 }, tolerance: 0.000001 },
    // custom Earth values must match the preset
    { values: { body: 'custom', mass: 5.972e24, radius: 6.371e6 }, expect: { ms: 11185.7265 }, tolerance: 0.000001 },
  ],
});
