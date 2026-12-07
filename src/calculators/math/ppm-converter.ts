import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const DIV: Record<string, number> = { ppm: 1e6, ppb: 1e9, percent: 100 };
const fmt = (n: number, d = 6) => (+n.toPrecision(d)).toLocaleString('en-US', { maximumFractionDigits: 12 });

export default defineCalculator({
  slug: 'ppm-converter',
  title: 'PPM Converter',
  seoTitle: 'PPM Converter: ppm, ppb, Percent',
  metaDescription: 'Convert parts per million to percent, parts per billion and 1 in N, or any of them back to ppm. Includes the mg/L rule of thumb for dilute water.',
  updated: '2026-11-30',
  category: 'math',
  description: 'Convert between parts per million (ppm), parts per billion (ppb), percent and "1 part in N", with the mg/L equivalent for dilute water.',
  keywords: ['ppm converter', 'ppm to percent', 'parts per million to percent', 'ppm to ppb', 'ppm to mg/l', 'percent to ppm'],
  inputs: [
    { id: 'value', label: 'Value', type: 'number', default: 50, min: 0, step: 1, info: 'The amount to convert. Pick its unit next to it. It must be above zero.' },
    {
      id: 'unit', label: 'Unit', type: 'select', default: 'ppm', segmented: true,
      options: [{ value: 'ppm', label: 'ppm' }, { value: 'ppb', label: 'ppb' }, { value: 'percent', label: 'percent' }],
      info: 'ppm is parts per million, ppb is parts per billion.',
    },
  ],
  outputs: [
    { id: 'ppm', label: 'Parts per million (ppm)', format: 'number', precision: 6, primary: true, info: 'The fraction × 1,000,000.' },
    { id: 'ppb', label: 'Parts per billion (ppb)', format: 'number', precision: 6, info: 'The fraction × 1,000,000,000.' },
    { id: 'percent', label: 'Percent', format: 'number', precision: 9, suffix: '%', info: 'The fraction × 100.' },
    { id: 'oneIn', label: 'One part in', format: 'number', precision: 2, info: '1 ÷ fraction: one part in this many.' },
    { id: 'mgL', label: 'About mg/L in dilute water', format: 'number', precision: 6, suffix: 'mg/L', info: 'About, for water near 1 kg/L, where 1 ppm is 1 mg per litre. Not valid for other liquids.' },
  ],
  compute: (v) => {
    const value = num(v.value);
    const div = DIV[String(v.unit ?? 'ppm')];
    if (value === null || !div) return { ppm: null };
    if (value <= 0) return { ppm: null, error: 'Enter a value above zero.' };
    const fraction = value / div;
    const ppm = fraction * 1e6;
    const ppb = fraction * 1e9;
    const percent = fraction * 100;
    const oneIn = 1 / fraction;
    // Position on a log10(ppm) axis for the picture.
    const pos = Math.min(6, Math.max(-3, Math.log10(ppm)));
    return {
      ppm, ppb, percent, oneIn, mgL: ppm,
      tone: 'ok',
      badge: `1 in ${oneIn.toLocaleString('en-US', { maximumFractionDigits: 0 })}`,
      note: 'Parts per million is a ratio, so 1 ppm is 0.0001%. The mg/L figure only holds for dilute water.',
      chart: {
        type: 'scale' as const,
        title: 'Where it sits (axis is the power of ten, ppm = 10^x)',
        min: -3, max: 6, value: pos,
        valueLabel: `${fmt(ppm)} ppm`,
        bands: [
          { from: -3, to: 0, label: 'ppb range', tone: 'neutral' },
          { from: 0, to: 2, label: 'Trace', tone: 'good' },
          { from: 2, to: 4, label: 'Hundreds to thousands', tone: 'ok' },
          { from: 4, to: 6, label: 'Percent range', tone: 'warn' },
        ],
        format: { format: 'number' as const },
      },
      steps: [
        `Fraction = ${fmt(value)} ÷ ${div.toLocaleString('en-US')} = ${fmt(fraction)}`,
        `ppm = ${fmt(fraction)} × 1,000,000 = ${fmt(ppm)}`,
        `Percent = ${fmt(fraction)} × 100 = ${fmt(percent)}%`,
        `One part in ${fmt(oneIn)}`,
      ],
    };
  },
  content: {
    formula: ['fraction = value ÷ 1,000,000 (ppm), ÷ 1,000,000,000 (ppb) or ÷ 100 (percent)', 'ppm = fraction × 10⁶; ppb = fraction × 10⁹; percent = fraction × 100', '1 ppm = 0.0001% = 1,000 ppb'],
    body: [
      'Parts per million is a way to write a very small fraction. One ppm means one part in a million, so 50 ppm is 50 parts in every million, which is 0.005% or one part in 20,000.',
      'To go to percent, divide ppm by 10,000. To go to parts per billion, multiply ppm by 1,000. Percent to ppm is the reverse: multiply by 10,000, so 2.5% is 25,000 ppm.',
      'In dilute water, which weighs about 1 kg per litre, 1 ppm is about 1 mg per litre, which is why water test results use the two interchangeably. That shortcut does not hold for other liquids or for gases, where ppm usually means a volume ratio.',
    ],
    faq: [
      { q: 'How do I convert ppm to percent?', a: 'Divide by 10,000. 50 ppm is 50 ÷ 10,000 = 0.005%.' },
      { q: 'How many ppb is 50 ppm?', a: 'Multiply by 1,000: 50 ppm is 50,000 ppb.' },
      { q: 'How do I convert percent to ppm?', a: 'Multiply by 10,000. 2.5% is 25,000 ppm.' },
      { q: 'Is 1 ppm the same as 1 mg/L?', a: 'About, in dilute water near 1 kg per litre. For other liquids the density changes the answer.' },
    ],
    sources: [],
  },
  related: ['percentage', 'scientific-notation', 'ratio', 'percentage-change', 'scale-drawing-converter'],
  examples: [
    // 50 ppm: fraction 5e-5; percent 5e-5 x 100 = 0.005; ppb 50,000; one in 20,000
    { values: { value: 50, unit: 'ppm' }, expect: { ppm: 50, percent: 0.005, ppb: 50000, oneIn: 20000, mgL: 50 }, tolerance: 1e-9 },
    // 2.5 percent: fraction 0.025; ppm 25,000; ppb 25,000,000; one in 40
    { values: { value: 2.5, unit: 'percent' }, expect: { ppm: 25000, ppb: 25000000, percent: 2.5, oneIn: 40 }, tolerance: 1e-9 },
  ],
});
