import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'iv-drip-rate',
  title: 'IV Drip Rate Calculator (Drops per Minute)',
  category: 'health',
  description: 'Calculate an IV gravity drip rate in drops per minute and mL per hour from volume, time and drop factor. A study aid only, not medical advice.',
  keywords: ['iv drip rate calculator', 'drops per minute calculator', 'gtt per minute', 'iv flow rate formula', 'drop factor calculator', 'nursing iv calculation'],
  updated: '2026-12-06',
  inputs: [
    { id: 'volume', label: 'Total volume', type: 'number', suffix: 'mL', default: 1000, min: 0, step: 10, info: 'The total volume to infuse, in millilitres.' },
    { id: 'hours', label: 'Time (hours)', type: 'number', suffix: 'h', default: 8, min: 0, step: 1, info: 'Whole hours of the infusion. Add minutes below if needed.' },
    { id: 'minutes', label: 'Time (minutes)', type: 'number', suffix: 'min', default: 0, min: 0, step: 5, info: 'Extra minutes on top of the hours.' },
    {
      id: 'factor',
      label: 'Drop factor',
      type: 'select',
      default: '15',
      options: [
        { value: '10', label: '10 gtt/mL' },
        { value: '15', label: '15 gtt/mL' },
        { value: '20', label: '20 gtt/mL' },
        { value: '60', label: '60 gtt/mL (micro-drip)' },
      ],
      info: 'Drops per millilitre of the tubing set. It is printed on the tubing package.',
    },
  ],
  outputs: [
    { id: 'gtt', label: 'Drip rate', suffix: 'gtt/min', precision: 1, primary: true, info: 'Drops per minute = volume × drop factor ÷ minutes.' },
    { id: 'mlh', label: 'Flow rate', suffix: 'mL/h', precision: 1, info: 'Volume divided by hours.' },
    { id: 'total', label: 'Total time', suffix: 'min', precision: 0, info: 'Hours × 60 plus minutes.' },
  ],
  compute: (v) => {
    const vol = num(v.volume);
    const h = num(v.hours) ?? 0;
    const m = num(v.minutes) ?? 0;
    const f = Number(v.factor);
    if (vol === null) return { gtt: null, mlh: null, total: null };
    if (vol <= 0 || h < 0 || m < 0 || !(f > 0)) return { gtt: null, mlh: null, total: null, error: 'Volume must be above 0 and time cannot be negative.' };
    const mins = h * 60 + m;
    if (mins <= 0) return { gtt: null, mlh: null, total: null, error: 'Enter an infusion time above 0.' };
    const gtt = (vol * f) / mins;
    const mlh = (vol / mins) * 60;
    return {
      gtt,
      mlh,
      total: mins,
      note: 'Study aid only, not medical advice. Always follow the prescriber’s order, your facility’s policy and the pump settings. In practice drops are counted as whole drops.',
      chart: {
        type: 'bar',
        title: 'Drip rate by drop factor (gtt/min)',
        categories: ['10 gtt/mL', '15 gtt/mL', '20 gtt/mL', '60 gtt/mL'],
        series: [{ name: 'gtt/min', values: [10, 15, 20, 60].map((x) => (vol * x) / mins) }],
        highlight: [10, 15, 20, 60].indexOf(f),
        format: { format: 'number' },
      },
      steps: [
        `Time = ${h} × 60 + ${m} = ${mins} min`,
        `Flow = ${vol} ÷ ${mins} × 60 = ${mlh.toFixed(1)} mL/h`,
        `Drip = ${vol} × ${f} ÷ ${mins} = ${gtt.toFixed(2)} gtt/min`,
      ],
    };
  },
  content: {
    formula: ['Drops per minute = volume (mL) × drop factor (gtt/mL) ÷ time (min)', 'Flow rate (mL/h) = volume ÷ hours'],
    body: [
      'A gravity IV drip is set by counting drops falling in the drip chamber. The drop factor, printed on the tubing package, tells you how many drops make up one millilitre: usually 10, 15 or 20 for standard sets and 60 for micro-drip sets.',
      'Multiply the volume by the drop factor, then divide by the infusion time in minutes. This calculator also shows the flow in mL per hour, which is the number an infusion pump uses.',
      'This is a study aid for learning the arithmetic, not medical advice. Real infusions follow a prescriber’s order and local policy, and are checked by a trained professional.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['1000 mL over 8 hours with a 15 gtt/mL set: flow = 1000 ÷ 8 = 125 mL/h. Drops per minute = 1000 × 15 ÷ 480 = 31.25, about 31 gtt/min.'] },
    ],
    faq: [
      { q: 'How do you calculate drops per minute for an IV?', a: 'Volume in mL times the drop factor in gtt/mL, divided by the time in minutes. For 1000 mL over 8 hours at 15 gtt/mL that is 1000 × 15 ÷ 480 = 31.25 gtt/min.' },
      { q: 'What is the drop factor?', a: 'The number of drops that make one millilitre for a given tubing set. Common values are 10, 15 and 20 gtt/mL for macro-drip sets and 60 gtt/mL for micro-drip sets.' },
      { q: 'Why is a micro-drip rate the same as mL per hour?', a: 'With a 60 gtt/mL set, volume × 60 ÷ (hours × 60) simplifies to volume ÷ hours, so drops per minute equal mL per hour.' },
      { q: 'Is this medical advice?', a: 'No. It is arithmetic for learning. Follow the order, pump settings and policy where you work.' },
    ],
    sources: [
      { label: 'Standard clinical dosage calculation formula (volume × drop factor ÷ time in minutes), as taught in nursing mathematics texts' },
    ],
  },
  related: ['body-surface-area', 'mean-arterial-pressure', 'anion-gap'],
  examples: [
    // 1000 × 15 / 480 = 31.25; 1000/8 = 125
    { values: { volume: 1000, hours: 8, minutes: 0, factor: '15' }, expect: { gtt: 31.25, mlh: 125, total: 480 }, tolerance: 1e-9 },
    // 4 h 30 = 270 min; 500 × 20 / 270 = 37.037037; 500/270 × 60 = 111.1111
    { values: { volume: 500, hours: 4, minutes: 30, factor: '20' }, expect: { gtt: 37.037037, mlh: 111.111111 }, tolerance: 1e-5 },
    // micro-drip: 100 × 60 / 30 = 200 gtt/min = 200 mL/h
    { values: { volume: 100, hours: 0, minutes: 30, factor: '60' }, expect: { gtt: 200, mlh: 200 }, tolerance: 1e-9 },
  ],
});
