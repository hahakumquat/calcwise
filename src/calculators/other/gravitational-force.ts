import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const G = 6.674e-11; // N m² / kg² (CODATA, rounded)

// Mass (kg) and mean radius (m).
const BODIES: Record<string, { name: string; M: number; R: number }> = {
  earth: { name: 'Earth', M: 5.972e24, R: 6.371e6 },
  moon: { name: 'the Moon', M: 7.342e22, R: 1.7374e6 },
  mars: { name: 'Mars', M: 6.4171e23, R: 3.3895e6 },
  sun: { name: 'the Sun', M: 1.989e30, R: 6.957e8 },
};

export default defineCalculator({
  slug: 'gravitational-force',
  title: 'Gravitational Force Calculator (Newton\'s Law)',
  category: 'other',
  description: 'Calculate the gravitational force between two masses with Newton\'s law, or find your weight on the Moon, Mars or the Sun from G M m / R².',
  metaDescription: 'Gravity calculator: force between two masses with F = G m1 m2 / r², or your weight on Earth, the Moon, Mars and the Sun in newtons.',
  updated: '2026-11-29',
  keywords: ['gravitational force calculator', 'newton law of gravitation calculator', 'weight on mars calculator', 'weight on the moon', 'F = G m1 m2 / r^2', 'force between two masses'],
  inputs: [
    { id: 'mode', label: 'What to calculate', type: 'select', default: 'weight', options: [
      { value: 'weight', label: 'My weight on a planet or moon' },
      { value: 'two', label: 'Force between two masses' },
    ], info: 'Weight mode uses the surface radius of the body. Two-mass mode lets you enter any distance between centres.' },
    { id: 'body', label: 'Body', type: 'select', default: 'earth', options: [
      { value: 'earth', label: 'Earth (5.972e24 kg)' },
      { value: 'moon', label: 'Moon (7.342e22 kg)' },
      { value: 'mars', label: 'Mars (6.4171e23 kg)' },
      { value: 'sun', label: 'Sun (1.989e30 kg)' },
      { value: 'custom', label: 'Custom mass' },
    ], info: 'The larger body. Pick a preset or choose Custom to enter your own mass.' },
    { id: 'bodyMass', label: 'Body mass (kg)', type: 'number', default: 5.972e24, min: 0, step: 1e23, showWhen: { input: 'body', is: 'custom' }, info: 'Mass of the larger body in kilograms. You can type scientific notation such as 5.972e24.' },
    { id: 'bodyRadius', label: 'Body radius (km)', type: 'number', default: 6371, min: 0, step: 1, showWhen: { input: 'mode', is: 'weight' }, info: 'Only used for a custom body in weight mode: radius from the centre to the surface, in km. Presets already include theirs.' },
    { id: 'mass', label: 'Your mass or second mass (kg)', type: 'number', default: 70, min: 0, step: 1, info: 'Your mass in weight mode, or the second mass in two-mass mode, in kilograms.' },
    { id: 'dUnit', label: 'Distance unit', type: 'select', segmented: true, default: 'm', showWhen: { input: 'mode', is: 'two' }, options: [
      { value: 'm', label: 'm' },
      { value: 'km', label: 'km' },
    ], info: 'Unit for the distance between the two centres.' },
    { id: 'dist', label: 'Distance between centres', type: 'number', default: 3.844e8, min: 0, step: 1000, showWhen: { input: 'mode', is: 'two' }, info: 'Distance between the centres of the two masses. Must be above 0. Earth to Moon is about 3.844e8 m.' },
  ],
  outputs: [
    { id: 'force', label: 'Gravitational force (N)', format: 'number', precision: 4, primary: true, info: 'F = G m₁ m₂ ÷ r², in newtons, with G = 6.674 × 10⁻¹¹ N m² ÷ kg². In weight mode this is your weight on that body.' },
    { id: 'pct', label: 'Compared with Earth weight', format: 'percent', precision: 1, showWhen: { input: 'mode', is: 'weight' }, info: 'Your weight on this body divided by your weight on Earth at the surface.' },
    { id: 'earthForce', label: 'Weight on Earth (N)', format: 'number', precision: 2, showWhen: { input: 'mode', is: 'weight' }, info: 'Your weight at Earth\'s surface using the same formula, for comparison.' },
  ],
  compute: (x) => {
    const mode = x.mode === 'two' ? 'two' : 'weight';
    const key = typeof x.body === 'string' ? x.body : 'earth';
    const preset = BODIES[key];
    const M = preset ? preset.M : num(x.bodyMass);
    const m = num(x.mass);
    if (M === null || m === null) return { force: null };
    if (M <= 0) return { force: null, error: 'Enter a body mass above 0.' };
    if (m <= 0) return { force: null, error: 'Enter a mass above 0.' };
    const name = preset ? preset.name : 'the body';
    if (mode === 'weight') {
      let R: number | null;
      if (preset) R = preset.R;
      else { const km = num(x.bodyRadius); R = km === null ? null : km * 1000; }
      if (R === null) return { force: null };
      if (R <= 0) return { force: null, error: 'Enter a radius above 0.' };
      const F = (G * M * m) / (R * R);
      const earth = BODIES.earth;
      const fe = (G * earth.M * m) / (earth.R * earth.R);
      return {
        force: F,
        pct: F / fe,
        earthForce: fe,
        tone: 'ok',
        badge: `${fmt(F / fe * 100, 3)}% of your Earth weight`,
        chart: {
          type: 'bar',
          title: 'Your weight on each body (N)',
          categories: ['Earth', 'Moon', 'Mars'],
          series: [{ name: 'Weight', values: ['earth', 'moon', 'mars'].map((k) => (G * BODIES[k].M * m) / (BODIES[k].R ** 2)) }],
        },
        steps: [
          `M = ${fmt(M, 6)} kg, R = ${fmt(R, 6)} m, m = ${fmt(m)} kg`,
          `F = G × M × m ÷ R² = ${fmt(G, 4)} × ${fmt(M, 6)} × ${fmt(m)} ÷ ${fmt(R * R, 6)}`,
          `F = ${fmt(F, 5)} N on ${name}, versus ${fmt(fe, 5)} N on Earth`,
        ],
        note: 'This is weight as a force, using the mean surface radius. Your mass stays the same everywhere. The chart shows the same mass on Earth, the Moon and Mars.',
      };
    }
    const dIn = num(x.dist);
    if (dIn === null) return { force: null };
    if (dIn <= 0) return { force: null, error: 'Enter a distance above 0.' };
    const r = dIn * (x.dUnit === 'km' ? 1000 : 1);
    const F = (G * M * m) / (r * r);
    const mults = [0.5, 1, 1.5, 2, 3, 4];
    return {
      force: F,
      tone: 'ok',
      badge: `${fmt(F, 4)} N between the two`,
      chart: {
        type: 'line',
        title: 'Force at other distances (N)',
        x: mults.map((k) => +(r * k).toPrecision(6)),
        xLabel: 'Distance (m)',
        yLabel: 'Force (N)',
        series: [{ name: 'Force', values: mults.map((k) => F / (k * k)) }],
      },
      steps: [
        `m₁ = ${fmt(M, 6)} kg, m₂ = ${fmt(m)} kg, r = ${fmt(r, 6)} m`,
        `F = G × m₁ × m₂ ÷ r² = ${fmt(G, 4)} × ${fmt(M * m, 6)} ÷ ${fmt(r * r, 6)}`,
        `F = ${fmt(F, 5)} N, pulling each mass toward the other`,
      ],
      note: 'Each mass feels the same size of force, in opposite directions. Doubling the distance cuts the force to a quarter.',
    };
  },
  content: {
    formula: ['F = G × m₁ × m₂ ÷ r²', 'G = 6.674 × 10⁻¹¹ N m² ÷ kg²', 'Weight on a body: F = G × M × m ÷ R²'],
    body: [
      'Newton\'s law of universal gravitation says every mass pulls on every other mass with a force proportional to the product of the masses and inversely proportional to the square of the distance between their centres. G = 6.674 × 10⁻¹¹ N m² ÷ kg² sets the strength.',
      'For weight, use the planet\'s mass M and its radius R. A 70 kg person on Earth (M = 5.972 × 10²⁴ kg, R = 6.371 × 10⁶ m): F = 6.674 × 10⁻¹¹ × 5.972 × 10²⁴ × 70 ÷ (6.371 × 10⁶)² = 687.4 N.',
      'On Mars (M = 6.4171 × 10²³ kg, R = 3.3895 × 10⁶ m) the same person weighs 260.9 N, which is about 38% of the Earth value. Mass does not change, only the pull on it.',
      'Between two separate bodies, such as the Earth and the Moon 3.844 × 10⁸ m apart, the force is about 1.98 × 10²⁰ N.',
    ],
    faq: [
      { q: 'What is the formula for gravitational force?', a: 'F = G × m₁ × m₂ ÷ r², where G = 6.674 × 10⁻¹¹ N m² ÷ kg² and r is the distance between the centres of the two masses.' },
      { q: 'How much would a 70 kg person weigh on Mars?', a: 'About 260.9 N, which is roughly 38% of the 687.4 N they weigh on Earth.' },
      { q: 'What is the force between the Earth and the Moon?', a: 'About 1.98 × 10²⁰ N at a centre distance of 3.844 × 10⁸ m.' },
      { q: 'Is weight the same as mass?', a: 'No. Mass is how much matter you have, in kilograms. Weight is the gravitational force on that mass, in newtons, and it changes from planet to planet.' },
      { q: 'Why does the calculator reject a distance of zero?', a: 'The formula divides by r², so zero would give an infinite force. Masses, distances and radii must all be above 0.' },
    ],
    sources: [],
  },
  related: ['escape-velocity', 'pendulum-period', 'free-fall'],
  examples: [
    // 6.674e-11 × 5.972e24 × 70 ÷ (6.371e6)² = 687.367 N
    { values: { mode: 'weight', body: 'earth', mass: 70 }, expect: { force: 687.367, earthForce: 687.367 }, tolerance: 0.00001 },
    // 6.674e-11 × 6.4171e23 × 70 ÷ (3.3895e6)² = 260.947 N; ratio 0.37963
    { values: { mode: 'weight', body: 'mars', mass: 70 }, expect: { force: 260.947, pct: 0.37963 }, tolerance: 0.00001 },
    // Earth-Moon: 6.674e-11 × 5.972e24 × 7.342e22 ÷ (3.844e8)² = 1.98040e20 N
    { values: { mode: 'two', body: 'earth', mass: 7.342e22, dUnit: 'm', dist: 3.844e8 }, expect: { force: 1.9804e20 }, tolerance: 0.0001 },
  ],
});
