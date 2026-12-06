import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const G0 = 9.80665;

export default defineCalculator({
  slug: 'rocket-equation',
  title: 'Rocket Equation (Delta-v) Calculator',
  category: 'other',
  description: 'Calculate rocket delta-v with the Tsiolkovsky equation from specific impulse, wet mass and dry mass. Also shows mass ratio and propellant fraction.',
  keywords: ['rocket equation calculator', 'tsiolkovsky rocket equation', 'delta v calculator', 'specific impulse calculator', 'mass ratio rocket', 'propellant fraction'],
  updated: '2026-12-06',
  inputs: [
    { id: 'isp', label: 'Specific impulse (Isp)', type: 'number', suffix: 's', default: 450, min: 0, step: 5, info: 'Engine efficiency in seconds. Typical values: about 250 to 300 s for solid motors, 300 to 360 s for kerosene engines, 350 to 465 s for hydrogen engines.' },
    { id: 'm0', label: 'Initial (wet) mass', type: 'number', unit: 'mass', units: ['kg', 'lb'], defaultUnit: 'kg', default: 100000, min: 0, info: 'Total mass at ignition: structure, payload and propellant.' },
    { id: 'mf', label: 'Final (dry) mass', type: 'number', unit: 'mass', units: ['kg', 'lb'], defaultUnit: 'kg', default: 20000, min: 0, info: 'Mass after all the propellant is burned. It must be below the wet mass.' },
  ],
  outputs: [
    { id: 'dv', label: 'Delta-v', suffix: 'm/s', precision: 1, primary: true, info: 'Isp × g₀ × ln(wet mass ÷ dry mass), with g₀ = 9.80665 m/s².' },
    { id: 'ratio', label: 'Mass ratio', precision: 3, info: 'Wet mass divided by dry mass.' },
    { id: 'frac', label: 'Propellant fraction', format: 'percent', precision: 1, info: 'Share of the starting mass that is propellant.' },
    { id: 've', label: 'Exhaust velocity', suffix: 'm/s', precision: 1, info: 'Effective exhaust speed, Isp × g₀.' },
  ],
  compute: (v) => {
    const isp = num(v.isp), m0 = num(v.m0), mf = num(v.mf);
    if (isp === null || m0 === null || mf === null) return { dv: null };
    if (isp <= 0 || m0 <= 0 || mf <= 0) return { dv: null, error: 'Specific impulse and both masses must be above 0.' };
    if (mf >= m0) return { dv: null, error: 'Dry mass must be lower than wet mass.' };
    const ve = isp * G0;
    const ratio = m0 / mf;
    const dv = ve * Math.log(ratio);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let r = 1.5; r <= 10.01; r += 0.5) {
      xs.push(r);
      ys.push(ve * Math.log(r));
    }
    return {
      dv,
      ratio,
      frac: 1 - mf / m0,
      ve,
      note: 'Single stage, no gravity or drag losses. Reaching low Earth orbit takes roughly 9,400 m/s of delta-v once those losses are included.',
      chart: {
        type: 'line',
        title: 'Delta-v vs mass ratio',
        x: xs,
        xLabel: 'Mass ratio',
        yLabel: 'Delta-v (m/s)',
        series: [{ name: 'Delta-v', values: ys }],
      },
      steps: [
        `Exhaust velocity = ${isp} × ${G0} = ${ve.toFixed(1)} m/s`,
        `Mass ratio = ${m0} ÷ ${mf} = ${ratio.toFixed(3)}`,
        `Δv = ${ve.toFixed(1)} × ln(${ratio.toFixed(3)}) = ${dv.toFixed(1)} m/s`,
      ],
    };
  },
  content: {
    formula: ['Δv = Isp × g₀ × ln(m₀ ÷ m_f)', 'Propellant fraction = 1 − m_f ÷ m₀'],
    body: [
      'The Tsiolkovsky rocket equation links how fast a rocket can change its speed to how efficient its engine is and how much of its mass is propellant. Delta-v is the total change in velocity available once all propellant is burned.',
      'Enter the specific impulse in seconds and the masses before and after burning. Because delta-v depends on the logarithm of the mass ratio, doubling the propellant does not double the speed change, which is why staging is used.',
      'The result is for a single stage in free space. Gravity and air drag during launch cost a lot of delta-v, which is why low Earth orbit needs about 9,400 m/s even though orbital speed is around 7,800 m/s.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Isp 450 s, wet mass 100,000 kg and dry mass 20,000 kg. Exhaust velocity = 450 × 9.80665 = 4,413.0 m/s. Mass ratio 5, so Δv = 4,413.0 × ln 5 = 7,102.4 m/s, with 80% of the mass as propellant.'] },
    ],
    faq: [
      { q: 'What is the rocket equation?', a: 'Δv = Isp × g₀ × ln(m₀ ÷ m_f): delta-v equals exhaust velocity times the natural log of the wet-to-dry mass ratio.' },
      { q: 'What delta-v does Isp 450 s and a mass ratio of 5 give?', a: 'About 7,102 m/s: 450 × 9.80665 × ln 5.' },
      { q: 'Why does a rocket need stages?', a: 'Delta-v grows only with the logarithm of the mass ratio, and dead tank mass slows the rocket. Dropping empty stages raises the ratio for the remaining burn.' },
      { q: 'How much delta-v does it take to reach orbit?', a: 'Roughly 9,400 m/s to low Earth orbit including gravity and drag losses.' },
    ],
    sources: [
      { label: 'Standard gravity g₀ = 9.80665 m/s² (CGPM, 1901; exact by definition)' },
      { label: 'Tsiolkovsky, K. E. (1903). Exploration of Outer Space by Means of Reaction Devices' },
    ],
  },
  related: ['escape-velocity', 'orbital-velocity'],
  examples: [
    // 450 × 9.80665 = 4412.9925; ln 5 = 1.6094379; product = 7102.4374
    { values: { isp: 450, m0: 100000, mf: 20000 }, expect: { dv: 7102.437437, ratio: 5, frac: 0.8, ve: 4412.9925 }, tolerance: 1e-4 },
    // 300 × 9.80665 × ln 2 = 2039.2355
    { values: { isp: 300, m0: 10000, mf: 5000 }, expect: { dv: 2039.235539, ratio: 2, frac: 0.5 }, tolerance: 1e-4 },
  ],
});
