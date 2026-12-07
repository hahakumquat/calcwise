import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'pipe-water-volume',
  title: 'Water in a Pipe Calculator',
  category: 'construction',
  description: 'Find how many gallons and litres of water a run of pipe holds from its inside diameter and length, for draining, flushing and winterising.',
  keywords: ['how many gallons in a pipe', 'water in 100 feet of pipe', 'pipe volume calculator', 'gallons per foot of pipe', 'winterize pipe water volume'],
  updated: '2026-12-01',
  inputs: [
    { id: 'diameter', label: 'Inside diameter', type: 'number', suffix: 'in', default: 1, min: 0, step: 0.125, help: 'Inside, not nominal, size.', info: 'The inside diameter of the pipe in inches. Nominal sizes such as "1 inch" are not the true inside diameter, and it varies by pipe material and schedule. Check the pipe markings or the maker’s table.' },
    { id: 'length', label: 'Pipe length', type: 'number', suffix: 'ft', default: 100, min: 0, step: 1, info: 'Length of one run of pipe in feet.' },
    { id: 'runs', label: 'Number of runs', type: 'number', default: 1, min: 0, step: 1, info: 'How many identical runs of this pipe. Use 1 for a single pipe.' },
  ],
  outputs: [
    { id: 'gallons', label: 'Water held', format: 'number', precision: 2, suffix: 'US gal', primary: true, info: 'Volume in cubic inches ÷ 231, since one US gallon is 231 cubic inches.' },
    { id: 'litres', label: 'Water held', format: 'number', precision: 1, suffix: 'L', info: 'US gallons × 3.78541.' },
    { id: 'cubicInches', label: 'Volume', format: 'number', precision: 1, suffix: 'in³', info: 'π × (diameter ÷ 2)² × length in inches × runs.' },
  ],
  compute: (v) => {
    const d = num(v.diameter);
    const len = num(v.length);
    const runs = num(v.runs);
    if (d === null || len === null || runs === null) return { gallons: null };
    if (d < 0 || len < 0 || runs < 0) return { gallons: null, error: 'Enter values of 0 or more.' };
    const cubicInches = Math.PI * (d / 2) ** 2 * len * 12 * runs;
    const gallons = cubicInches / 231;
    const litres = gallons * 3.78541;
    const perFoot = len > 0 && runs > 0 ? gallons / (len * runs) : 0;
    return {
      gallons,
      litres,
      cubicInches,
      tone: 'ok',
      badge: `${fmt(+gallons.toFixed(2))} gal`,
      chart: {
        type: 'bar',
        title: 'Water held by the pipe',
        categories: ['US gallons', 'Litres'],
        series: [{ name: 'Volume', values: [+gallons.toFixed(2), +litres.toFixed(1)] }],
        format: { format: 'number' },
      },
      steps: [
        `Volume = π × (${fmt(d)} ÷ 2)² × ${fmt(len)} × 12 × ${fmt(runs)} = ${fmt(+cubicInches.toFixed(2))} in³`,
        `Gallons = ${fmt(+cubicInches.toFixed(2))} ÷ 231 = ${fmt(+gallons.toFixed(3))}`,
        `Litres = ${fmt(+gallons.toFixed(3))} × 3.78541 = ${fmt(+litres.toFixed(2))}`,
      ],
      note: `Uses the inside diameter you enter${perFoot ? ` (about ${fmt(+perFoot.toFixed(4))} gal per foot)` : ''}. Inside diameter varies by pipe material and schedule, so check your pipe.`,
    };
  },
  content: {
    formula: ['Volume (in³) = π × (inside diameter ÷ 2)² × length (ft) × 12 × runs', 'US gallons = volume ÷ 231', 'Litres = US gallons × 3.78541'],
    body: [
      'A pipe is a long cylinder, so the water it holds is the area of its circular opening times its length. The key input is the inside diameter. A pipe sold as 1 inch is rarely exactly 1 inch inside, and the wall thickness changes with the pipe material and schedule, so look up the inside diameter for your pipe.',
      'For the default 1 inch inside diameter and 100 ft, the volume is π × 0.25 × 1,200 = 942.48 cubic inches, which is 4.08 US gallons or about 15.4 litres. A 2 inch inside diameter over 50 ft holds 8.16 gallons, because doubling the diameter quadruples the volume.',
      'Use it to estimate how much water will drain from a line, how long a flush will take, or how much water sits in a run that might freeze. For the cost of filling a pool or tank, see the pool volume calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How many gallons are in 100 feet of 1 inch pipe?', a: 'With a 1 inch inside diameter, 100 ft holds 4.08 US gallons, about 15.4 litres. Real pipe often has a slightly different inside diameter, so check yours.' },
      { q: 'Do I use nominal or inside diameter?', a: 'Use the inside diameter. The nominal size is a label and can be quite different from the true bore, which also changes with pipe schedule and material.' },
      { q: 'How much water is in 50 feet of 2 inch pipe?', a: 'With a 2 inch inside diameter, 50 ft holds 8.16 US gallons, about 30.9 litres.' },
      { q: 'Why does doubling the diameter quadruple the volume?', a: 'The opening’s area grows with the square of the diameter, so a pipe twice as wide holds four times the water per foot.' },
    ],
    sources: [],
  },
  related: ['pool-volume', 'pipe-insulation-sleeves', 'rainwater-harvest', 'epoxy-pour-volume'],
  examples: [
    // pi x 0.5^2 x 100 x 12 = 942.477796 in3; /231 = 4.079990; x 3.78541 = 15.444437
    { values: { diameter: 1, length: 100, runs: 1 }, expect: { gallons: 4.07999, litres: 15.444437, cubicInches: 942.477796 }, tolerance: 1e-4 },
    // pi x 1 x 50 x 12 = 1884.955592 in3; /231 = 8.159981
    { values: { diameter: 2, length: 50, runs: 1 }, expect: { gallons: 8.159981, cubicInches: 1884.955592 }, tolerance: 1e-4 },
    // pi x 0.25^2 x 30 x 12 x 3 = 212.057504 in3; /231 = 0.917998
    { values: { diameter: 0.5, length: 30, runs: 3 }, expect: { gallons: 0.917998, cubicInches: 212.057504 }, tolerance: 1e-4 },
  ],
});
