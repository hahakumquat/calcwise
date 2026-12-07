import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'hagen-poiseuille-flow',
  title: 'Hagen-Poiseuille Flow Calculator',
  category: 'other',
  description: 'Calculate laminar flow rate, mean velocity and flow resistance through a narrow tube from radius, length, pressure drop and viscosity (Poiseuille law).',
  keywords: ['hagen poiseuille calculator', 'poiseuille law flow rate', 'laminar flow in a tube', 'viscous flow capillary', 'flow resistance tube', 'poiseuille equation'],
  updated: '2026-12-07',
  inputs: [
    { id: 'r', label: 'Tube radius', type: 'number', default: 2, min: 0, step: 0.1, suffix: 'mm', info: 'Inner radius of the round tube, which is half the inner diameter.' },
    { id: 'l', label: 'Tube length', type: 'number', default: 1, min: 0, step: 0.1, suffix: 'm', info: 'Length of the tube over which the pressure drop acts.' },
    { id: 'dp', label: 'Pressure drop', type: 'number', default: 1000, min: 0, step: 10, suffix: 'Pa', info: 'Pressure difference between the two ends of the tube. 1 kPa = 1,000 Pa.' },
    { id: 'mu', label: 'Dynamic viscosity', type: 'number', default: 0.001, min: 0, step: 0.0005, suffix: 'Pa·s', info: 'Fluid viscosity. Water at about 20 °C is roughly 0.001 Pa·s (1 cP). Edit for other fluids or temperatures.' },
  ],
  outputs: [
    { id: 'q', label: 'Flow rate', suffix: 'mL/s', format: 'number', precision: 4, primary: true, info: 'Q = π r⁴ ΔP ÷ (8 μ L), shown in millilitres per second (1 mL = 10⁻⁶ m³).' },
    { id: 'v', label: 'Mean velocity', suffix: 'm/s', format: 'number', precision: 4, info: 'Flow rate divided by the cross-section area, π r². The centre-line speed is twice this.' },
    { id: 'res', label: 'Flow resistance', suffix: 'Pa·s/m³', format: 'number', precision: 0, info: '8 μ L ÷ (π r⁴): pressure drop per unit of flow rate.' },
  ],
  compute: (x) => {
    const rmm = num(x.r), L = num(x.l), dp = num(x.dp), mu = num(x.mu);
    if (rmm === null || L === null || dp === null || mu === null) return { q: null };
    if (rmm <= 0 || L <= 0 || dp <= 0 || mu <= 0) return { q: null, error: 'Every input must be above 0.' };
    const r = rmm / 1000;
    const q = (Math.PI * r ** 4 * dp) / (8 * mu * L);
    const vel = q / (Math.PI * r * r);
    const res = (8 * mu * L) / (Math.PI * r ** 4);
    const ks = [0.5, 0.75, 1, 1.25, 1.5];
    return {
      q: q * 1e6,
      v: vel,
      res,
      note: 'Valid for steady, laminar flow of a Newtonian fluid in a long, straight, round tube. Flow rate scales with the fourth power of the radius, so a tube twice as wide carries 16 times as much.',
      chart: {
        type: 'bar',
        title: 'Flow rate for other tube radii (mL/s)',
        categories: ks.map((k) => `${fmt(+(rmm * k).toFixed(3))} mm`),
        series: [{ name: 'Flow rate', values: ks.map((k) => (Math.PI * (r * k) ** 4 * dp) / (8 * mu * L) * 1e6) }],
        highlight: 2,
        format: { format: 'number' },
      },
      steps: [
        `r = ${fmt(rmm)} mm = ${fmt(r)} m`,
        `Q = π × r⁴ × ΔP ÷ (8 × μ × L) = ${q.toExponential(4)} m³/s`,
        `v = Q ÷ (π × r²) = ${fmt(+vel.toFixed(6))} m/s`,
        `R = 8 × μ × L ÷ (π × r⁴) = ${res.toExponential(4)} Pa·s/m³`,
      ],
    };
  },
  content: {
    formula: ['Q = π × r⁴ × ΔP ÷ (8 × μ × L)', 'v = Q ÷ (π r²), R = 8 μ L ÷ (π r⁴)', 'r = radius, ΔP = pressure drop, μ = dynamic viscosity, L = length'],
    body: [
      'The Hagen-Poiseuille equation gives how much of a viscous fluid flows through a narrow round tube when there is a pressure difference between its ends. It underlies blood flow in vessels, capillary tubes, IV lines and fine nozzles.',
      'The most striking part is the fourth power of the radius. Halve the radius and the flow drops sixteen-fold; double the length or the viscosity and it halves. The calculator also gives the mean velocity and the flow resistance.',
      'It only holds for steady, laminar flow of a Newtonian fluid in a long, straight tube. This calculator takes no density, so it cannot check whether the flow is really laminar. For fast flow in wide pipes use a turbulent pipe model instead.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['A 2 mm radius tube, 1 m long, with a 1,000 Pa pressure drop and water at 0.001 Pa·s: Q = π × (0.002)⁴ × 1000 ÷ (8 × 0.001 × 1) = 6.283 × 10⁻⁶ m³/s = 6.283 mL/s. Mean velocity is 0.5 m/s and resistance is 1.59 × 10⁸ Pa·s/m³.'],
      },
    ],
    faq: [
      { q: 'What is the flow rate for r = 2 mm, L = 1 m, 1,000 Pa and 0.001 Pa·s?', a: '6.283 mL/s (6.283 × 10⁻⁶ m³/s), with a mean velocity of 0.5 m/s.' },
      { q: 'What if the radius is 1 mm, length 0.5 m, 2,000 Pa and viscosity 0.0035 Pa·s?', a: 'Flow is about 0.4488 mL/s and mean velocity about 0.1429 m/s.' },
      { q: 'Why does radius matter so much?', a: 'Flow rate depends on r⁴, so doubling the radius gives 16 times the flow at the same pressure drop.' },
      { q: 'When does the equation stop working?', a: 'When flow turns turbulent, in short or tapered tubes, or for non-Newtonian fluids. This calculator does not check the flow regime.' },
      { q: 'What viscosity should I use for water?', a: 'About 0.001 Pa·s at 20 °C, which is the default. Warmer water is thinner and cooler water is thicker.' },
    ],
    sources: [
      { label: 'Poiseuille law (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Hagen%E2%80%93Poiseuille_equation' },
      { label: 'Batchelor, G. K. (1967). An Introduction to Fluid Dynamics. Cambridge University Press' },
    ],
  },
  related: ['reynolds-number', 'pipe-flow-rate', 'pipe-pressure-drop', 'pipe-water-volume'],
  examples: [
    // Q = pi*(2e-3)^4*1000/(8*0.001*1) = 6.2832e-6 m3/s = 6.2832 mL/s; v = Q/(pi r^2) = 0.5
    { values: { r: 2, l: 1, dp: 1000, mu: 0.001 }, expect: { q: 6.283185307179587, v: 0.5, res: 159154943.0918953 }, tolerance: 1e-6 },
    // Q = pi*(1e-3)^4*2000/(8*0.0035*0.5) = 4.48799e-7 m3/s
    { values: { r: 1, l: 0.5, dp: 2000, mu: 0.0035 }, expect: { q: 0.4487989505128277, v: 0.14285714285714288, res: 4456338406.573069 }, tolerance: 1e-6 },
  ],
});
