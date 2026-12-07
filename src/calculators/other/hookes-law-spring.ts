import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'hookes-law-spring',
  title: 'Hooke\'s Law Calculator (Spring Force & Energy)',
  category: 'other',
  description: 'Use Hooke\'s law to find spring force, stored energy, spring constant or extension, and combine two springs in parallel or series.',
  metaDescription: 'Hooke\'s law calculator: solve for force, extension or spring constant (F = kx), get stored energy in joules, and combine springs in series or parallel.',
  updated: '2026-11-29',
  keywords: ['hooke\'s law calculator', 'spring constant calculator', 'spring force calculator', 'spring potential energy', 'springs in series and parallel', 'F = kx'],
  inputs: [
    { id: 'solve', label: 'Solve for', type: 'select', default: 'force', options: [
      { value: 'force', label: 'Force and energy (know k and x)' },
      { value: 'k', label: 'Spring constant (know F and x)' },
      { value: 'x', label: 'Extension (know F and k)' },
    ], info: 'Pick the quantity you want. The fields you need will show below.' },
    { id: 'k', label: 'Spring constant k (N/m)', type: 'number', default: 2000, min: 0, step: 50, showWhen: { input: 'solve', is: ['force', 'x'] }, info: 'Stiffness of the spring in newtons per metre. Must be above 0.' },
    { id: 'xUnit', label: 'Extension unit', type: 'select', segmented: true, default: 'm', showWhen: { input: 'solve', is: ['force', 'k'] }, options: [{ value: 'm', label: 'm' }, { value: 'cm', label: 'cm' }], info: 'Unit for the extension or compression.' },
    { id: 'x', label: 'Extension x', type: 'number', default: 0.1, step: 0.01, showWhen: { input: 'solve', is: ['force', 'k'] }, info: 'How far the spring is stretched or compressed from its natural length, in the unit above.' },
    { id: 'f', label: 'Force F (N)', type: 'number', default: 50, step: 1, showWhen: { input: 'solve', is: ['k', 'x'] }, info: 'The force applied to the spring, in newtons.' },
  ],
  outputs: [
    { id: 'force', label: 'Spring force (N)', format: 'number', precision: 4, primary: true, showWhen: { input: 'solve', is: 'force' }, info: 'F = k x, the force the spring exerts (or needs) at that extension.' },
    { id: 'kOut', label: 'Spring constant (N/m)', format: 'number', precision: 4, primary: true, showWhen: { input: 'solve', is: 'k' }, info: 'The stiffness of the spring: k = F ÷ x, in newtons per metre.' },
    { id: 'xOut', label: 'Extension (m)', format: 'number', precision: 5, primary: true, showWhen: { input: 'solve', is: 'x' }, info: 'How far the spring stretches under that force: x = F ÷ k, in metres.' },
    { id: 'energy', label: 'Stored energy (J)', format: 'number', precision: 4, info: 'Elastic energy E = ½ k x² held in the spring at that extension.' },
    { id: 'series2', label: 'Two identical springs in series (N/m)', format: 'number', precision: 4, showWhen: { input: 'solve', is: ['k', 'force'] }, info: 'Two springs of this stiffness end to end: 1 ÷ (1/k + 1/k) = k ÷ 2. Softer than one spring.' },
    { id: 'parallel2', label: 'Two identical springs in parallel (N/m)', format: 'number', precision: 4, showWhen: { input: 'solve', is: ['k', 'force'] }, info: 'Two springs side by side: k + k = 2k. Stiffer than one spring.' },
  ],
  compute: (v) => {
    const mode = typeof v.solve === 'string' ? v.solve : 'force';
    const cm = v.xUnit === 'cm';
    if (mode === 'x') {
      const k = num(v.k), f = num(v.f);
      if (k === null || f === null) return { xOut: null };
      if (k <= 0) return { xOut: null, error: 'Enter a spring constant above 0.' };
      const xm = f / k;
      const e = 0.5 * k * xm * xm;
      return {
        xOut: xm, energy: e, tone: 'ok', badge: `${fmt(xm * 100, 4)} cm of stretch`,
        steps: [`x = F ÷ k = ${fmt(f)} ÷ ${fmt(k)} = ${fmt(xm, 5)} m`, `E = ½ × ${fmt(k)} × ${fmt(xm, 5)}² = ${fmt(e, 5)} J`],
        note: 'Valid within the spring\'s elastic limit. Past it, the spring deforms and F = k x no longer holds.',
      };
    }
    const xin = num(v.x);
    if (xin === null) return { force: null, kOut: null };
    const xm = cm ? xin / 100 : xin;
    if (mode === 'k') {
      const f = num(v.f);
      if (f === null) return { kOut: null };
      if (xm === 0) return { kOut: null, error: 'Enter an extension that is not 0.' };
      const k = f / xm;
      if (k <= 0) return { kOut: null, error: 'Force and extension must have the same sign, so k is above 0.' };
      const e = 0.5 * k * xm * xm;
      return {
        kOut: k, energy: e, series2: k / 2, parallel2: 2 * k, tone: 'ok', badge: `${fmt(k, 5)} N/m`,
        steps: [`k = F ÷ x = ${fmt(f)} ÷ ${fmt(xm, 5)} = ${fmt(k, 5)} N/m`, `Two in series: 1 ÷ (1/${fmt(k, 5)} + 1/${fmt(k, 5)}) = ${fmt(k / 2, 5)} N/m`, `Two in parallel: ${fmt(2 * k, 5)} N/m`],
        note: 'Stiffer springs have a higher k. Series springs share the stretch and are softer, parallel springs share the load and are stiffer.',
      };
    }
    const k = num(v.k);
    if (k === null) return { force: null };
    if (k <= 0) return { force: null, error: 'Enter a spring constant above 0.' };
    const f = k * xm;
    const e = 0.5 * k * xm * xm;
    const mults = [0.25, 0.5, 0.75, 1, 1.25, 1.5];
    return {
      force: f, energy: e, series2: k / 2, parallel2: 2 * k, tone: 'ok', badge: `${fmt(e, 4)} J stored`,
      chart: {
        type: 'line',
        title: 'Stored energy at other extensions (J)',
        x: mults.map((m) => +(Math.abs(xin) * m).toPrecision(6)),
        xLabel: `Extension (${cm ? 'cm' : 'm'})`,
        yLabel: 'Energy (J)',
        series: [{ name: 'Energy', values: mults.map((m) => 0.5 * k * (xm * m) ** 2) }],
      },
      steps: [`x = ${fmt(xm, 5)} m`, `F = k × x = ${fmt(k)} × ${fmt(xm, 5)} = ${fmt(f, 5)} N`, `E = ½ × k × x² = 0.5 × ${fmt(k)} × ${fmt(xm * xm, 5)} = ${fmt(e, 5)} J`],
      note: 'Doubling the extension doubles the force but quadruples the stored energy. Valid within the spring\'s elastic limit.',
    };
  },
  content: {
    formula: ['F = k × x', 'E = ½ × k × x²', 'Parallel: k = k₁ + k₂; series: 1 ÷ k = 1 ÷ k₁ + 1 ÷ k₂'],
    body: [
      'Hooke\'s law says the force a spring exerts is proportional to how far it is stretched or compressed: F = k x, where k is the spring constant in newtons per metre. A bigger k means a stiffer spring.',
      'A spring with k = 2,000 N/m stretched 0.1 m gives F = 2,000 × 0.1 = 200 N, and stores E = ½ × 2,000 × 0.1² = 10 J of elastic energy.',
      'To find k from a measurement, divide force by extension. If 50 N stretches a spring 4 cm (0.04 m), k = 50 ÷ 0.04 = 1,250 N/m. Two of those springs in series give 1 ÷ (1/1,250 + 1/1,250) = 625 N/m, while in parallel they give 2,500 N/m.',
      'The law works only within the elastic limit. Beyond it the spring stays deformed and the straight-line relationship breaks.',
    ],
    faq: [
      { q: 'What is Hooke\'s law?', a: 'F = k x. The force from a spring equals its spring constant k (N/m) times its extension x (m) from natural length.' },
      { q: 'How much energy does a spring store?', a: 'E = ½ k x². With k = 2,000 N/m and x = 0.1 m, that is 10 J.' },
      { q: 'What is k if 50 N stretches a spring 4 cm?', a: 'k = 50 ÷ 0.04 = 1,250 N/m.' },
      { q: 'What is the combined k of two 1,250 N/m springs in series?', a: '625 N/m, from 1 ÷ (1/1,250 + 1/1,250). In parallel they would add to 2,500 N/m.' },
      { q: 'Why does the calculator reject k of zero or less?', a: 'A spring constant must be above 0, and with k = 0 you cannot solve x = F ÷ k.' },
    ],
    sources: [],
  },
  related: ['kinetic-energy', 'work-and-power', 'pendulum-period', 'wien-displacement-law'],
  examples: [
    // F = 2000 × 0.1 = 200 N; E = 0.5 × 2000 × 0.01 = 10 J; series 1000, parallel 4000
    { values: { solve: 'force', k: 2000, xUnit: 'm', x: 0.1 }, expect: { force: 200, energy: 10, series2: 1000, parallel2: 4000 } },
    // k = 50 ÷ 0.04 = 1250 N/m; series 625; E = 0.5 × 1250 × 0.0016 = 1 J
    { values: { solve: 'k', f: 50, xUnit: 'cm', x: 4 }, expect: { kOut: 1250, series2: 625, energy: 1 } },
    // x = 50 ÷ 1250 = 0.04 m; E = 1 J
    { values: { solve: 'x', k: 1250, f: 50 }, expect: { xOut: 0.04, energy: 1 } },
  ],
});
