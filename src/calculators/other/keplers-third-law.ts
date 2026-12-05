import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'keplers-third-law',
  title: "Kepler's Third Law Calculator (Orbital Period)",
  category: 'other',
  description: "Find an orbital period in years and days from the semi-major axis in AU and the central star's mass, using Kepler's third law, with a period chart.",
  keywords: ["kepler's third law calculator", 'orbital period calculator', 'semi-major axis to period', 'planet year length calculator', 'orbital period from distance'],
  updated: '2026-12-05',
  inputs: [
    { id: 'a', label: 'Semi-major axis', type: 'number', default: 1.524, min: 0.0001, max: 100000, step: 0.001, suffix: 'AU', info: 'Average orbit distance. 1 AU is the Earth–Sun distance. Mars is about 1.524 AU.' },
    { id: 'm', label: 'Central mass', type: 'number', default: 1, min: 0.0001, max: 100000, step: 0.01, suffix: 'solar masses', info: 'Mass of the star being orbited, with the Sun as 1. The orbiting body is assumed to be tiny by comparison.' },
  ],
  outputs: [
    { id: 'years', label: 'Orbital period', format: 'number', precision: 4, suffix: 'years', primary: true, info: 'Time for one full orbit, in Julian years of 365.25 days.' },
    { id: 'days', label: 'Orbital period in days', format: 'number', precision: 1, suffix: 'days', info: 'The period times 365.25.' },
  ],
  compute: (v) => {
    const a = num(v.a);
    const m = num(v.m);
    if (a === null || m === null) return { years: null };
    if (a <= 0) return { years: null, error: 'Enter a semi-major axis above zero.' };
    if (m <= 0) return { years: null, error: 'Enter a central mass above zero.' };
    const years = Math.sqrt((a * a * a) / m);
    const days = years * 365.25;
    const xs: number[] = [];
    const ys: number[] = [];
    for (let k = 1; k <= 6; k++) {
      const x = Math.round(((a * k) / 3) * 10000) / 10000;
      xs.push(x);
      ys.push(Math.sqrt((x * x * x) / m));
    }
    return {
      years, days,
      badge: `${fmt(years, 2)} years`,
      chart: {
        type: 'line' as const,
        title: 'Orbital period by distance',
        x: xs, xLabel: 'Semi-major axis (AU)',
        yLabel: 'Period (years)',
        series: [{ name: 'Period', values: ys }],
      },
      note: 'Period grows faster than distance: doubling the orbit size makes the year about 2.83 times longer.',
      steps: [
        'T = √(a³ ÷ M)',
        `T = √(${fmt(a, 4)}³ ÷ ${fmt(m, 4)})`,
        `T = ${fmt(years, 4)} years = ${fmt(days, 1)} days`,
      ],
    };
  },
  content: {
    formula: [
      'T = √(a³ ÷ M)',
      'T: orbital period in years, a: semi-major axis in AU, M: central mass in solar masses',
    ],
    body: [
      "Kepler's third law says the square of an orbital period is proportional to the cube of the orbit's semi-major axis. In units of years, AU and solar masses the constant works out to 1, so the formula is a short square root.",
      'It works for planets around the Sun, planets around other stars and moons around planets once you convert units, as long as the orbiting body is much lighter than what it circles. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How long is a year on Mars?', a: 'With a = 1.524 AU and M = 1, T = √(1.524³) = 1.8814 years, which is about 687.2 days.' },
      { q: 'How long is a year on Jupiter?', a: 'With a = 5.2044 AU, T = √(5.2044³) = 11.8729 years, about 4,336.6 days.' },
      { q: 'What changes around a lighter or heavier star?', a: 'With a = 1 AU around a star of 0.5 solar masses, T = √(1 ÷ 0.5) = 1.4142 years. Less mass means weaker gravity and a slower orbit.' },
      { q: 'Why is a = 1 AU around the Sun exactly one year?', a: 'The units are chosen that way: T = √(1³ ÷ 1) = 1 year (365.25 days here).' },
    ],
    sources: [{ label: "Wikipedia, Kepler's laws of planetary motion", url: 'https://en.wikipedia.org/wiki/Kepler%27s_laws_of_planetary_motion' }],
  },
  related: ['gravitational-force', 'escape-velocity', 'pendulum-period'],
  examples: [
    { values: { a: 1, m: 1 }, expect: { years: 1, days: 365.25 }, tolerance: 1e-6 },
    // sqrt(1.524^3) = 1.88138
    { values: { a: 1.524, m: 1 }, expect: { years: 1.8814, days: 687.18 }, tolerance: 1e-2 },
    // sqrt(5.2044^3) = 11.87288
    { values: { a: 5.2044, m: 1 }, expect: { years: 11.8729 }, tolerance: 1e-3 },
    // sqrt(1/0.5) = 1.41421
    { values: { a: 1, m: 0.5 }, expect: { years: 1.4142 }, tolerance: 1e-3 },
  ],
});
