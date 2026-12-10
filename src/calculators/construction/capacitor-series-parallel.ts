import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const UNITS: Record<string, number> = { pF: 1e-12, nF: 1e-9, uF: 1e-6 };

export default defineCalculator({
  slug: 'capacitor-series-parallel',
  title: 'Capacitors in Series and Parallel Calculator',
  category: 'construction',
  description: 'Enter up to three capacitor values to get the total capacitance when they are wired in series and in parallel, in pF, nF or uF.',
  metaDescription: 'Find total capacitance for capacitors in series and in parallel from up to three values in pF, nF or uF. Free, instant, working shown.',
  keywords: ['capacitors in series and parallel', 'parallel capacitor calculator', 'series capacitor calculator', 'total capacitance calculator', 'equivalent capacitance'],
  updated: '2026-12-10',
  inputs: [
    { id: 'c1', label: 'Capacitor 1', type: 'number', default: 10, min: 0, step: 0.1, info: 'Value of the first capacitor, in the unit chosen below.' },
    { id: 'c2', label: 'Capacitor 2', type: 'number', default: 22, min: 0, step: 0.1, info: 'Value of the second capacitor.' },
    { id: 'c3', label: 'Capacitor 3 (optional)', type: 'number', default: 47, min: 0, step: 0.1, info: 'Leave at 0 to use just two capacitors.' },
    { id: 'unit', label: 'Unit', type: 'select', default: 'uF', segmented: true, options: [{ value: 'pF', label: 'pF' }, { value: 'nF', label: 'nF' }, { value: 'uF', label: 'uF' }], info: 'pF = 1e-12 F, nF = 1e-9 F, uF = 1e-6 F. All three values use this unit.' },
  ],
  outputs: [
    { id: 'parallel', label: 'Parallel total', format: 'number', precision: 3, primary: true, info: 'Capacitors side by side: the values simply add. Shown in the unit you chose.' },
    { id: 'series', label: 'Series total', format: 'number', precision: 3, info: 'Capacitors in a chain: 1 ÷ (1/C1 + 1/C2 + 1/C3). Always smaller than the smallest capacitor.' },
  ],
  compute: (v) => {
    const a = num(v.c1), b = num(v.c2), c = num(v.c3) ?? 0;
    if (a === null || b === null) return { parallel: null };
    if (a <= 0 || b <= 0 || c < 0) return { parallel: null, error: 'Enter capacitor values above 0 (the third may be 0 to skip it).' };
    const u = String(v.unit);
    const unit = UNITS[u] ? u : 'uF';
    const vals = c > 0 ? [a, b, c] : [a, b];
    const parallel = vals.reduce((s, x) => s + x, 0);
    const series = 1 / vals.reduce((s, x) => s + 1 / x, 0);
    return {
      parallel, series,
      tone: 'ok',
      badge: `${vals.length} capacitors`,
      note: 'Real capacitors have tolerance, and series capacitors share voltage unevenly, so check each voltage rating before building.',
      chart: {
        type: 'bar',
        title: `Total capacitance (${unit})`,
        categories: ['Parallel', 'Series'],
        series: [{ name: unit, values: [parallel, series] }],
      },
      steps: [
        `Parallel = ${vals.map((x) => fmt(x)).join(' + ')} = ${fmt(parallel, 3)} ${unit}`,
        `Series = 1 ÷ (${vals.map((x) => `1/${fmt(x)}`).join(' + ')}) = ${fmt(series, 3)} ${unit}`,
      ],
    };
  },
  content: {
    formula: ['C(parallel) = C1 + C2 + C3', '1 ÷ C(series) = 1 ÷ C1 + 1 ÷ C2 + 1 ÷ C3'],
    body: [
      'Capacitors are the opposite of resistors. Side by side (in parallel) their plate areas add up, so the capacitances simply add. In a chain (in series) the effective plate spacing grows, so the total drops below the smallest part.',
      'With 10, 22 and 47 µF the parallel total is 79 µF. In series it is 1 ÷ (0.1 + 0.04545 + 0.02128) = 5.998 µF.',
      'In a series chain the voltage splits unevenly: the smallest capacitor takes the biggest share. Always check each part’s voltage rating, and use balancing resistors for electrolytics.',
    ],
    faq: [
      { q: 'What is the total of 10, 22 and 47 µF in parallel?', a: '10 + 22 + 47 = 79 µF.' },
      { q: 'What is the same set in series?', a: 'About 5.998 µF, found as 1 ÷ (1/10 + 1/22 + 1/47).' },
      { q: 'What do two equal capacitors in series give?', a: 'Half of one. Two 100 µF capacitors in series make 50 µF.' },
      { q: 'How do I use only two capacitors?', a: 'Set the third to 0. It is then ignored.' },
      { q: 'Why does adding capacitors in series lower the total?', a: 'The same charge sits on each one, but the voltages add, so the combination stores less charge per volt than any single part.' },
    ],
    sources: [{ label: 'Capacitor, networks (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Capacitor#Capacitor_networks' }],
  },
  related: ['resistor-series-parallel', 'capacitor-charge-time', 'rc-time-constant', 'parallel-plate-capacitor'],
  examples: [
    // 10+22+47=79; 1/(0.1+0.0454545+0.0212766)=5.99772
    { values: { c1: 10, c2: 22, c3: 47, unit: 'uF' }, expect: { parallel: 79, series: 5.99772 }, tolerance: 1e-4 },
    // two 100 -> 200 and 50
    { values: { c1: 100, c2: 100, c3: 0, unit: 'nF' }, expect: { parallel: 200, series: 50 }, tolerance: 1e-4 },
    // 4.7 and 10: 14.7 and 47/14.7=3.197279
    { values: { c1: 4.7, c2: 10, c3: 0, unit: 'pF' }, expect: { parallel: 14.7, series: 3.197279 }, tolerance: 1e-4 },
  ],
});
