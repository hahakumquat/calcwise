import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'rectifier-smoothing-capacitor',
  title: 'Rectifier Smoothing Capacitor Calculator',
  category: 'construction',
  description: 'Find the smoothing capacitor a rectifier needs to keep ripple voltage under a limit for a given load current and mains frequency.',
  keywords: ['smoothing capacitor calculator', 'ripple voltage calculator', 'filter capacitor rectifier', 'power supply capacitor size', 'full wave rectifier capacitor'],
  updated: '2026-12-09',
  inputs: [
    { id: 'i', label: 'Load current', type: 'number', default: 0.5, min: 0, step: 0.01, suffix: 'A', info: 'The steady current the supply delivers.' },
    { id: 'ripple', label: 'Allowed ripple (peak to peak)', type: 'number', default: 1, min: 0, step: 0.1, suffix: 'V', info: 'How much the output voltage may sag between charging peaks.' },
    { id: 'f', label: 'Mains frequency', type: 'select', segmented: true, default: '50', options: [{ value: '50', label: '50 Hz' }, { value: '60', label: '60 Hz' }], info: '50 Hz in most of the world, 60 Hz in North America.' },
    { id: 'type', label: 'Rectifier', type: 'select', segmented: true, default: 'full', options: [{ value: 'full', label: 'Full wave' }, { value: 'half', label: 'Half wave' }], info: 'A full-wave bridge recharges the capacitor twice per mains cycle, a half-wave rectifier once.' },
  ],
  outputs: [
    { id: 'c', label: 'Capacitor needed', format: 'number', precision: 0, suffix: ' µF', primary: true, info: 'C = I / (f × Vripple), where f is the ripple frequency.' },
    { id: 'fr', label: 'Ripple frequency', format: 'number', precision: 0, suffix: ' Hz', info: 'Twice the mains frequency for full wave, equal to it for half wave.' },
  ],
  compute: (v) => {
    const i = num(v.i), ripple = num(v.ripple), mains = Number(v.f);
    if (i === null || ripple === null || !Number.isFinite(mains)) return { c: null };
    if (i <= 0) return { c: null, error: 'Load current must be above 0 A.' };
    if (ripple <= 0) return { c: null, error: 'Allowed ripple must be above 0 V.' };
    const fr = v.type === 'half' ? mains : 2 * mains;
    const c = (i / (fr * ripple)) * 1e6;
    return {
      c, fr,
      note: 'This is a simple estimate that treats the load as constant current. Round up to the next standard value and allow for capacitor tolerance, often −20%.',
      chart: {
        type: 'bar',
        title: 'Capacitor needed at different ripple limits (µF)',
        categories: ['Half the ripple', 'Your ripple', 'Double the ripple'],
        series: [{ name: 'µF', values: [c * 2, c, c / 2] }],
        format: { format: 'number', precision: 0 },
      },
      steps: [
        `Ripple frequency = ${fmt(fr)} Hz`,
        `C = ${fmt(i)} / (${fmt(fr)} × ${fmt(ripple)}) = ${fmt(c / 1e6)} F`,
        `C = ${fmt(c)} µF`,
      ],
    };
  },
  content: {
    formula: ['C = I / (f × Vripple)', 'f = 2 × mains (full wave) or mains (half wave)'],
    body: [
      'A rectifier turns alternating current into a series of humps. A smoothing capacitor charges at each peak and supplies the load in between, so the output voltage sags a little before the next peak tops it up. That sag is the ripple.',
      'While the capacitor feeds the load, it loses charge at a rate equal to the load current. Over one gap between peaks, the voltage drop is about I / (f × C), which gives C = I / (f × Vripple).',
      'A full-wave bridge has two peaks per mains cycle, so it needs half the capacitance of a half-wave rectifier for the same ripple. A larger capacitor gives less ripple but draws sharper current pulses from the transformer.',
      'Pick a voltage rating above the peak voltage, which is the secondary RMS voltage times 1.414, and add margin.',
    ],
    faq: [
      { q: 'What capacitor do I need for 0.5 A at 1 V ripple on 50 Hz full wave?', a: 'The ripple frequency is 100 Hz, so C = 0.5 / (100 × 1) = 0.005 F, or 5000 µF.' },
      { q: 'Why does half wave need more capacitance?', a: 'It recharges only once per mains cycle, so the capacitor must supply the load for twice as long between peaks.' },
      { q: 'Does this account for the transformer?', a: 'No. It is a standard estimate that assumes a constant load current and a short charging time.' },
      { q: 'Can I just use a bigger capacitor?', a: 'More capacitance lowers ripple, but the charging current spikes get larger, which stresses the diodes and transformer.' },
      { q: 'What voltage rating should I choose?', a: 'At least the peak secondary voltage (RMS × 1.414), and preferably 25% or more above it.' },
    ],
    sources: [
      { label: 'Ripple (electrical) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Ripple_(electrical)' },
      { label: 'Rectifier (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Rectifier' },
    ],
  },
  related: ['capacitor-energy', 'linear-regulator-heat', 'rc-time-constant', 'ohms-law'],
  examples: [
    // fr 100; C = 0.5/(100*1) = 0.005 F = 5000 uF
    { values: { i: 0.5, ripple: 1, f: '50', type: 'full' }, expect: { c: 5000, fr: 100 }, tolerance: 1e-6 },
    // fr 60; C = 1/(60*2) = 0.008333.. F = 8333.333 uF
    { values: { i: 1, ripple: 2, f: '60', type: 'half' }, expect: { c: 8333.333333, fr: 60 }, tolerance: 1e-3 },
    // fr 120; C = 2/(120*0.5) = 0.033333 F = 33333.333 uF
    { values: { i: 2, ripple: 0.5, f: '60', type: 'full' }, expect: { c: 33333.333333, fr: 120 }, tolerance: 1e-3 },
  ],
});
