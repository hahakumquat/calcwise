import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const G = 9.80665; // standard gravity, m/s² (CGPM 1901)

// Approximate kinetic friction coefficients; real values vary with temperature, wax and speed.
const SURFACES: Record<string, number> = { snow: 0.1, wood: 0.3, none: 0 };

export default defineCalculator({
  slug: 'inclined-plane-acceleration',
  title: 'Sled & Ramp Acceleration Calculator (Friction)',
  category: 'other',
  description: 'Find how fast a sled or block accelerates down a slope with friction, a = g (sin θ − μ cos θ), plus its final speed and time to reach the bottom.',
  metaDescription: 'Inclined plane calculator: enter slope angle, friction coefficient and length to get acceleration, final speed and sliding time for a sled or block.',
  updated: '2026-11-29',
  keywords: ['inclined plane calculator', 'sled acceleration calculator', 'ramp friction calculator', 'acceleration down a slope', 'block sliding down incline', 'sledding speed calculator'],
  inputs: [
    { id: 'angle', label: 'Slope angle (degrees)', type: 'number', default: 15, min: 0, max: 90, step: 0.5, info: 'Angle of the slope above horizontal, in degrees. Must be between 0 and 90.' },
    { id: 'surface', label: 'Surface', type: 'select', default: 'snow', options: [
      { value: 'snow', label: 'Snow on plastic (μ ≈ 0.1)' },
      { value: 'wood', label: 'Wet wood (μ ≈ 0.3)' },
      { value: 'none', label: 'Frictionless (μ = 0)' },
      { value: 'custom', label: 'Custom coefficient' },
    ], info: 'Presets are approximate kinetic friction coefficients. Real values change with wax, temperature and speed.' },
    { id: 'mu', label: 'Friction coefficient (μ)', type: 'number', default: 0.1, min: 0, step: 0.01, showWhen: { input: 'surface', is: 'custom' }, info: 'Kinetic friction coefficient between the sled or block and the slope. 0 means no friction.' },
    { id: 'length', label: 'Slope length (m)', type: 'number', default: 30, min: 0, step: 1, info: 'Distance travelled along the slope, in metres (not the height drop).' },
    { id: 'mass', label: 'Mass (kg)', type: 'number', optional: true, min: 0, step: 1, placeholder: 'Optional', info: 'Optional. Used only to show the net force along the slope. It does not change the acceleration.' },
  ],
  outputs: [
    { id: 'accel', label: 'Acceleration (m/s²)', format: 'number', precision: 4, primary: true, info: 'a = g (sin θ − μ cos θ), with g = 9.80665 m/s². Zero means the object does not slide.' },
    { id: 'speed', label: 'Speed at the bottom (m/s)', format: 'number', precision: 3, info: 'v = √(2 a d), starting from rest.' },
    { id: 'kmh', label: 'Speed at the bottom (km/h)', format: 'number', precision: 2, info: 'The same speed in kilometres per hour (m/s × 3.6).' },
    { id: 'time', label: 'Time to the bottom (s)', format: 'number', precision: 2, info: 't = √(2 d ÷ a), starting from rest.' },
    { id: 'force', label: 'Net force (N)', format: 'number', precision: 2, info: 'Mass × acceleration. Shown only if you enter a mass.' },
  ],
  compute: (x) => {
    const key = typeof x.surface === 'string' ? x.surface : 'snow';
    const angle = num(x.angle), d = num(x.length), m = num(x.mass);
    const mu = key === 'custom' ? num(x.mu) : (SURFACES[key] ?? null);
    if (angle === null || d === null || mu === null) return { accel: null };
    if (angle < 0 || angle > 90) return { accel: null, error: 'Enter an angle between 0 and 90 degrees.' };
    if (d <= 0) return { accel: null, error: 'Enter a slope length above 0.' };
    if (mu < 0) return { accel: null, error: 'Enter a friction coefficient of 0 or more.' };
    const th = (angle * Math.PI) / 180;
    const raw = G * (Math.sin(th) - mu * Math.cos(th));
    const steps = [
      `a = ${fmt(G, 6)} × (sin ${fmt(angle)}° − ${fmt(mu)} × cos ${fmt(angle)}°) = ${fmt(raw, 5)} m/s²`,
    ];
    if (raw <= 0) {
      return {
        accel: 0, speed: 0, kmh: 0, time: null, force: null,
        tone: 'warn',
        badge: 'Stuck: it will not slide',
        steps: [...steps, `tan ${fmt(angle)}° = ${fmt(Math.tan(th), 4)} is not above μ = ${fmt(mu)}, so friction holds it in place.`],
        note: 'Friction is at least as strong as the pull down the slope. Give it a push or use a steeper or slicker slope.',
      };
    }
    const v = Math.sqrt(2 * raw * d);
    const t = Math.sqrt((2 * d) / raw);
    steps.push(`v = √(2 × ${fmt(raw, 5)} × ${fmt(d)}) = ${fmt(v, 4)} m/s (${fmt(v * 3.6, 4)} km/h)`);
    steps.push(`t = √(2 × ${fmt(d)} ÷ ${fmt(raw, 5)}) = ${fmt(t, 4)} s`);
    const out: Record<string, unknown> = { accel: raw, speed: v, kmh: v * 3.6, time: t };
    if (m !== null && m > 0) {
      out.force = m * raw;
      steps.push(`F = ${fmt(m)} × ${fmt(raw, 5)} = ${fmt(m * raw, 4)} N`);
    }
    const fr = [0.25, 0.5, 0.75, 1];
    return {
      ...out,
      tone: 'ok',
      badge: `${fmt(v * 3.6, 3)} km/h after ${fmt(d)} m`,
      chart: {
        type: 'line',
        title: 'Speed down the slope (m/s)',
        x: fr.map((f) => +(d * f).toPrecision(6)),
        xLabel: 'Distance along slope (m)',
        yLabel: 'Speed (m/s)',
        series: [{ name: 'Speed', values: fr.map((f) => Math.sqrt(2 * raw * d * f)) }],
      },
      steps,
      note: 'Ignores air resistance and assumes it starts from rest. Mass cancels out, so a heavier sled is not faster in this model.',
    };
  },
  content: {
    formula: ['a = g × (sin θ − μ × cos θ)', 'v = √(2 × a × d)', 't = √(2 × d ÷ a)', 'g = 9.80665 m/s²; it slides only if tan θ > μ'],
    body: [
      'On a slope, gravity pulls an object down the incline with g sin θ while kinetic friction pushes back with μ g cos θ. The difference is the acceleration. Mass cancels, so a heavy and a light sled with the same friction accelerate equally.',
      'Take a 15° slope, μ = 0.1 and 30 m of run: a = 9.80665 × (0.25882 − 0.1 × 0.96593) = 1.5909 m/s². Starting from rest, v = √(2 × 1.5909 × 30) = 9.77 m/s (35.2 km/h) and the trip takes √(60 ÷ 1.5909) = 6.14 s.',
      'With no friction at 15° the acceleration is 9.80665 × 0.25882 = 2.538 m/s². If tan θ is not greater than μ, friction wins and the object stays put.',
      'Friction coefficients here are rough, typical values. Fresh wax, wet snow or a rough runner can move the real number a lot, so treat the result as an estimate.',
    ],
    faq: [
      { q: 'What is the formula for acceleration down a slope with friction?', a: 'a = g × (sin θ − μ × cos θ), with g = 9.80665 m/s², θ the slope angle and μ the kinetic friction coefficient.' },
      { q: 'How fast is a sled after 30 m on a 15° slope?', a: 'With μ = 0.1 the acceleration is about 1.59 m/s², so the sled reaches about 9.77 m/s (35.2 km/h) after 6.14 s.' },
      { q: 'What acceleration with no friction at 15°?', a: 'About 2.538 m/s², which is 9.80665 × sin 15°.' },
      { q: 'When does an object not slide?', a: 'When tan θ is less than or equal to μ. The calculator then shows an acceleration of 0 and marks it as stuck.' },
      { q: 'Does mass change the speed?', a: 'No. Mass cancels out of a = g (sin θ − μ cos θ). It only changes the net force, which the optional mass field shows.' },
    ],
    sources: [],
  },
  related: ['projectile-motion', 'stopping-distance', 'free-fall'],
  examples: [
    // a = 9.80665 × (sin15° 0.258819 − 0.1 × cos15° 0.965926) = 1.590898; v = √(60 × 1.590898) = 9.77005; t = √(60 ÷ 1.590898) = 6.14122
    { values: { angle: 15, surface: 'snow', length: 30 }, expect: { accel: 1.5909, speed: 9.77005, kmh: 35.1722, time: 6.14122 }, tolerance: 0.0001 },
    // frictionless: 9.80665 × 0.258819 = 2.538148
    { values: { angle: 15, surface: 'none', length: 30 }, expect: { accel: 2.538148 }, tolerance: 0.00001 },
    // tan 10° = 0.176 < 0.3, so stuck
    { values: { angle: 10, surface: 'wood', length: 20 }, expect: { accel: 0 } },
  ],
});
