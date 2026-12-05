import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const dist = (L: number, n: number) => L * (1 - Math.pow(2, -n / 12));

export default defineCalculator({
  slug: 'guitar-fret-positions',
  title: 'Guitar Fret Position Calculator',
  category: 'math',
  description: 'Find how far each guitar fret sits from the nut for any scale length, using the 12-tone equal temperament formula. Works in inches or millimetres.',
  keywords: ['fret spacing calculator', 'guitar fret positions', 'fret distance chart', 'fret position calculator', 'scale length fret calculator'],
  updated: '2026-12-05',
  inputs: [
    { id: 'scale', label: 'Scale length', type: 'number', default: 25.5, min: 1, step: 0.125, info: 'Distance from the nut to the bridge saddle along the string. Fender-style guitars are often 25.5 in, Gibson-style 24.75 in.' },
    { id: 'unit', label: 'Unit', type: 'select', segmented: true, info: 'Use the same unit your scale length is measured in.', default: 'in', options: [{ value: 'in', label: 'Inches' }, { value: 'mm', label: 'Millimetres' }] },
    { id: 'fret', label: 'Fret number', type: 'number', default: 12, min: 1, max: 36, step: 1, info: 'The fret to measure to. Fret 12 is the octave, exactly half the scale length.' },
    { id: 'frets', label: 'Frets on the neck', type: 'number', default: 24, min: 1, max: 36, step: 1, info: 'Total frets, used for the spacing chart.' },
  ],
  outputs: [
    { id: 'pos', label: 'Nut to fret', format: 'number', precision: 2, primary: true, info: 'Scale length × (1 − 2^(−n/12)).' },
    { id: 'gap', label: 'Gap from previous fret', format: 'number', precision: 2, info: 'Distance from the previous fret (or the nut, for fret 1) to this fret.' },
    { id: 'toBridge', label: 'Fret to bridge', format: 'number', precision: 2, info: 'Scale length minus the nut-to-fret distance.' },
  ],
  compute: (v) => {
    const L = num(v.scale), n = num(v.fret), total = num(v.frets);
    if (L === null || n === null || total === null) return { pos: null };
    if (L <= 0 || n < 1 || n > 36 || total < 1 || total > 36 || !Number.isInteger(n) || !Number.isInteger(total)) {
      return { pos: null, error: 'Enter a scale length above 0 and whole fret numbers from 1 to 36.' };
    }
    const u = v.unit === 'mm' ? 'mm' : 'in';
    const pos = dist(L, n);
    const gap = pos - dist(L, n - 1);
    const count = Math.max(total, n);
    const cats: string[] = [], gaps: number[] = [];
    for (let i = 1; i <= count; i++) { cats.push(String(i)); gaps.push(+(dist(L, i) - dist(L, i - 1)).toFixed(3)); }
    return {
      pos, gap, toBridge: L - pos,
      badge: `Fret ${n}`,
      chart: { type: 'bar' as const, title: `Gap between frets (${u})`, categories: cats, series: [{ name: 'Gap', values: gaps }], highlight: n - 1 },
      note: 'Measure from the nut. Compensation for the bridge saddle is not included, so set the saddle with a tuner.',
      steps: [
        `Scale length L = ${fmt(L)} ${u}`,
        `Nut to fret ${n} = L × (1 − 2^(−${n}/12)) = ${fmt(pos)} ${u}`,
        `Previous fret = ${fmt(dist(L, n - 1))} ${u}, so the gap is ${fmt(gap)} ${u}`,
      ],
    };
  },
  content: {
    formula: [
      'Distance from nut to fret n = L × (1 − 2^(−n/12))',
      'Each fret raises the pitch by one semitone, so every fret shortens the sounding string by a factor of 2^(−1/12).',
    ],
    body: [
      'In 12-tone equal temperament each fret shortens the vibrating string so the pitch rises by one semitone, a frequency ratio of the 12th root of 2. Because string length is inversely proportional to frequency, the distance from the nut to fret n is the scale length times one minus 2 to the power of minus n over 12.',
      'Frets get closer together up the neck. Fret 12 lands at exactly half the scale length, one octave above the open string. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How do you calculate fret spacing?', a: 'Multiply the scale length by (1 − 2^(−n/12)) for fret n. For a 648 mm scale, fret 1 is 36.37 mm from the nut and fret 5 is 162.55 mm.' },
      { q: 'Where is the 12th fret?', a: 'Exactly halfway along the scale length. On a 648 mm scale that is 324.00 mm from the nut, and on a 25.5 in scale it is 12.75 in.' },
      { q: 'Does this include saddle compensation?', a: 'No. It gives the theoretical fret positions from the nut. The bridge saddle is set slightly longer than the scale length so the guitar plays in tune, and that is adjusted by ear or with a tuner.' },
    ],
    sources: [{ label: 'Equal temperament, Wikipedia (12th root of 2 and string length ratios)', url: 'https://en.wikipedia.org/wiki/Equal_temperament' }],
  },
  related: ['pendulum-period', 'decibel-sum', 'linear-interpolation'],
  examples: [
    // 648 mm: 648 * (1 - 2^(-1/12)) = 36.3694
    { values: { scale: 648, unit: 'mm', fret: 1, frets: 24 }, expect: { pos: 36.36945, gap: 36.36945 }, tolerance: 1e-3 },
    // fret 5 = 162.55
    { values: { scale: 648, unit: 'mm', fret: 5, frets: 24 }, expect: { pos: 162.54851 }, tolerance: 1e-3 },
    // octave: half the scale length
    { values: { scale: 25.5, unit: 'in', fret: 12, frets: 24 }, expect: { pos: 12.75, toBridge: 12.75 }, tolerance: 1e-9 },
  ],
});
