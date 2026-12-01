import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'bolt-pattern-pcd',
  title: 'Bolt Pattern (PCD) Calculator',
  category: 'other',
  description: 'Work out a wheel bolt pattern (pitch circle diameter) for 4, 5, 6 or 8 lugs from the distance between two adjacent stud centres, in mm and inches.',
  keywords: ['how to measure bolt pattern', 'bolt pattern calculator', 'PCD calculator', 'pitch circle diameter', 'wheel bolt pattern 5x114.3', 'lug pattern measurement'],
  updated: '2026-12-01',
  inputs: [
    {
      id: 'lugs',
      label: 'Number of lugs',
      type: 'select',
      segmented: true,
      default: '5',
      info: 'How many wheel studs or bolts the hub has. Count them on the hub.',
      options: [
        { value: '4', label: '4' },
        { value: '5', label: '5' },
        { value: '6', label: '6' },
        { value: '8', label: '8' },
      ],
    },
    { id: 'd', label: 'Distance between adjacent stud centres', type: 'number', unit: 'length', units: ['mm', 'in'], defaultUnit: 'mm', default: 0.06718, min: 0, info: 'Measure from the centre of one stud to the centre of the stud next to it. Centre to centre is hard to eyeball, so measure carefully, or use the far edge of one to the near edge of the next and add one stud diameter.' },
  ],
  outputs: [
    { id: 'pcdMm', label: 'Pitch circle diameter', format: 'number', precision: 1, suffix: 'mm', primary: true, info: 'The diameter of the circle through all stud centres: adjacent distance ÷ sin(180° ÷ lugs).' },
    { id: 'pcdIn', label: 'Pitch circle diameter (inches)', format: 'number', precision: 2, suffix: 'in', info: 'The same diameter in inches (mm ÷ 25.4).' },
    { id: 'label', label: 'Pattern', format: 'text', info: 'Lug count and diameter in the usual wheel notation, for example 5×114.3.' },
  ],
  compute: (v) => {
    const n = Number(v.lugs);
    const d = num(v.d);
    if (d === null) return { pcdMm: null };
    if (![4, 5, 6, 8].includes(n)) return { pcdMm: null, error: 'Choose 4, 5, 6 or 8 lugs.' };
    if (d <= 0) return { pcdMm: null, error: 'Enter a distance greater than 0.' };
    const pcd = d / Math.sin(Math.PI / n); // metres
    const mm = pcd * 1000;
    const inch = pcd / 0.0254;
    const dMm = d * 1000;
    return {
      pcdMm: mm,
      pcdIn: inch,
      label: `${n}×${fmt(+mm.toFixed(1))} mm (${n}×${fmt(+inch.toFixed(2))} in)`,
      tone: 'ok',
      chart: {
        type: 'bar',
        title: 'PCD (mm) for the same stud spacing',
        categories: ['4 lugs', '5 lugs', '6 lugs', '8 lugs'],
        series: [{ name: 'mm', values: [4, 5, 6, 8].map((k) => +((dMm / Math.sin(Math.PI / k))).toFixed(1)) }],
        format: { format: 'number' },
      },
      badge: `${n}×${fmt(+mm.toFixed(1))}`,
      steps: [
        `Adjacent stud distance = ${fmt(+dMm.toFixed(2))} mm`,
        `sin(180° ÷ ${n}) = sin(${fmt(180 / n)}°) = ${fmt(+Math.sin(Math.PI / n).toFixed(6))}`,
        `PCD = ${fmt(+dMm.toFixed(2))} ÷ ${fmt(+Math.sin(Math.PI / n).toFixed(6))} = ${fmt(+mm.toFixed(2))} mm = ${fmt(+inch.toFixed(3))} in`,
      ],
      note: 'This is arithmetic from your measurement, not fitment advice. Measurement error of a millimetre matters, so confirm the pattern with your vehicle manual or a tyre shop before buying wheels.',
    };
  },
  content: {
    formula: ['PCD = d ÷ sin(180° ÷ n)', 'd = distance between adjacent stud centres, n = number of lugs', 'inches = mm ÷ 25.4'],
    body: [
      'The bolt pattern, or pitch circle diameter (PCD), is the diameter of the circle that passes through the centre of every wheel stud. It is written as lug count × diameter, such as 5×114.3 mm. The studs sit evenly around the circle, so the straight-line distance between two neighbouring studs fixes the diameter: PCD = d ÷ sin(180° ÷ n).',
      'For a 5-lug hub where adjacent studs are 67.18 mm apart, sin 36° is 0.587785, so the PCD is 67.18 ÷ 0.587785 = 114.29 mm, which is 4.50 inches. That matches the common 5×114.3 pattern, and the result is shown as 114.3 mm rounded to one decimal.',
      'This calculator uses adjacent studs only. On a 5-lug hub that is the only practical measurement, since no stud sits directly opposite another. Always confirm the pattern with your vehicle manual or a tyre shop, because this tool only does the arithmetic and does not tell you whether a wheel will fit.',
    ],
    sections: [],
    faq: [
      { q: 'How do I measure a 5-lug bolt pattern?', a: 'Measure the distance between the centres of two adjacent studs, enter it here and choose 5 lugs. With 67.18 mm the result is 114.3 mm (4.50 in).' },
      { q: 'What is 5x114.3 in inches?', a: '114.3 mm is 4.5 inches, so a 5×114.3 pattern is also written 5×4.5 in.' },
      { q: 'What does PCD stand for?', a: 'Pitch circle diameter: the diameter of the circle through the centres of all the wheel studs or bolts.' },
      { q: 'Can I use this to check that a wheel fits my car?', a: 'No. It only converts a stud measurement to a pattern. Fitment also depends on centre bore, offset and more, so confirm with your vehicle manual or a shop.' },
    ],
    sources: [],
  },
  related: ['tire-size-comparison', 'pythagorean-theorem', 'circle'],
  examples: [
    // n=5, d=67.18 mm: sin 36° = 0.5877853; 0.06718/0.5877853 = 0.1142934 m = 114.2934 mm = 4.49974 in
    { values: { lugs: '5', d: 0.06718 }, expect: { pcdMm: 114.29344, pcdIn: 4.499742 }, tolerance: 1e-4 },
    // n=4: d = 100·sin 45° = 70.7107 mm -> PCD 100 mm = 3.937008 in
    { values: { lugs: '4', d: 0.0707107 }, expect: { pcdMm: 100.0000, pcdIn: 3.937008 }, tolerance: 1e-3 },
    // n=6: sin 30° = 0.5, so PCD = 2 × 50 mm = 100 mm
    { values: { lugs: '6', d: 0.05 }, expect: { pcdMm: 100, pcdIn: 3.937008 }, tolerance: 1e-4 },
  ],
});
