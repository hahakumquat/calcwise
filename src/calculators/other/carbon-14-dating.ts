import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const LIMIT = 50000;

export default defineCalculator({
  slug: 'carbon-14-dating',
  title: 'Carbon-14 Dating Calculator',
  category: 'other',
  description: 'Find the age of a sample from the percent of carbon-14 left, or the percent left after a given age, using the 5,730-year half-life.',
  metaDescription: 'Carbon-14 dating calculator: age = half-life × log2(100 ÷ percent left). Default half-life 5,730 years, works both ways. Free and instant.',
  updated: '2026-12-08',
  keywords: ['carbon 14 dating calculator', 'radiocarbon dating calculator', 'c14 age calculator', 'carbon dating formula', 'how old is a sample carbon 14', 'carbon-14 half-life 5730'],
  inputs: [
    {
      id: 'mode',
      label: 'What do you want to find?',
      type: 'select',
      default: 'age',
      options: [
        { value: 'age', label: 'Age, from percent of C-14 remaining' },
        { value: 'percent', label: 'Percent remaining, from age' },
      ],
      info: 'Pick the direction. Most classwork asks for the age of a sample.',
    },
    { id: 'pct', label: 'Carbon-14 remaining', type: 'number', suffix: '%', default: 25, min: 0, max: 100, step: 1, showWhen: { input: 'mode', is: 'age' }, info: 'The share of the original carbon-14 still in the sample, above 0 and up to 100. Compare it with a living sample.' },
    { id: 'age', label: 'Age of sample', type: 'number', suffix: 'years', default: 11460, min: 0, step: 100, showWhen: { input: 'mode', is: 'percent' }, info: 'How long ago the organism died, in years.' },
    { id: 'half', label: 'Half-life', type: 'number', suffix: 'years', default: 5730, min: 0, step: 10, info: 'The accepted half-life of carbon-14 is 5,730 years. Some textbooks round it to 5,700. Use whichever your course specifies.' },
  ],
  outputs: [
    { id: 'ageOut', label: 'Age of the sample', suffix: 'years', format: 'number', precision: 0, primary: true, showWhen: { input: 'mode', is: 'age' }, info: 'half-life × log2(100 ÷ percent remaining).' },
    { id: 'pctOut', label: 'Carbon-14 remaining', suffix: '%', format: 'number', precision: 3, primary: true, showWhen: { input: 'mode', is: 'percent' }, info: '100 × 0.5^(age ÷ half-life).' },
    { id: 'halves', label: 'Half-lives elapsed', format: 'number', precision: 3, info: 'Age divided by the half-life. Each half-life halves the carbon-14.' },
  ],
  compute: (v) => {
    const h = num(v.half);
    const age = v.mode === 'percent';
    if (h === null) return { ageOut: null, pctOut: null };
    if (h <= 0) return { ageOut: null, pctOut: null, error: 'Enter a half-life above 0.' };
    let years: number;
    let pct: number;
    if (age) {
      const a = num(v.age);
      if (a === null) return { pctOut: null };
      if (a < 0) return { pctOut: null, error: 'Enter an age of 0 or more.' };
      years = a;
      pct = 100 * Math.pow(0.5, a / h);
    } else {
      const p = num(v.pct);
      if (p === null) return { ageOut: null };
      if (!(p > 0) || p > 100) return { ageOut: null, error: 'Enter a percent above 0 and up to 100.' };
      pct = p;
      years = (h * Math.log(100 / p)) / Math.LN2;
    }
    const n = years / h;
    const over = years > LIMIT;
    const pts = [0, 1, 2, 3, 4, 5, 6];
    return {
      ageOut: years,
      pctOut: pct,
      halves: n,
      tone: over ? 'warn' : 'ok',
      badge: over ? 'Beyond about 50,000 years' : `${fmt(n, 4)} half-lives`,
      note: over
        ? 'Radiocarbon dating is generally reliable only to about 50,000 years. So little carbon-14 is left that measurement error dominates, so treat this as a rough figure.'
        : 'Assumes the sample started with the same carbon-14 level as living matter and has stayed sealed from new carbon.',
      chart: {
        type: 'bar',
        title: 'Carbon-14 left after each half-life (%)',
        categories: pts.map((p) => `${fmt(p * h, 6).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} y`),
        series: [{ name: 'Remaining', values: pts.map((p) => 100 * Math.pow(0.5, p)) }],
        format: { format: 'number' },
      },
      steps: age
        ? [`Half-lives = ${fmt(years)} ÷ ${fmt(h)} = ${fmt(n, 6)}`, `Remaining = 100 × 0.5^${fmt(n, 6)} = ${fmt(pct, 6)}%`]
        : [`Half-lives = log2(100 ÷ ${fmt(pct)}) = ${fmt(n, 6)}`, `Age = ${fmt(h)} × ${fmt(n, 6)} = ${fmt(years, 8)} years`],
    };
  },
  content: {
    formula: ['age = half-life × log2(100 ÷ percent remaining)', 'age = half-life × ln(100 ÷ percent) ÷ ln 2', 'percent remaining = 100 × 0.5^(age ÷ half-life)'],
    body: [
      'Living things take in carbon-14 from the air or their food, so the level inside them matches the level in the atmosphere. When an organism dies it stops taking carbon in, and the carbon-14 it holds slowly decays. Measuring how much is left tells you how long ago it died.',
      'Carbon-14 has a half-life of about 5,730 years, the time for half of it to decay. Enter the percent still remaining and the calculator returns the age. Or switch the mode, enter an age, and see what percent should be left. Some textbooks round the half-life to 5,700 years, so the half-life is editable.',
      'The method suits organic material such as wood, bone, charcoal and cloth, up to about 50,000 years old. Beyond that very little carbon-14 remains and the result is unreliable.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['A bone has 25% of its original carbon-14. That is 100 ÷ 25 = 4, and log2(4) = 2 half-lives, so the age is 2 × 5,730 = 11,460 years. If exactly 50% is left, one half-life has passed: 5,730 years.'],
      },
      {
        heading: 'Limits of radiocarbon dating',
        paragraphs: [
          'The simple formula assumes the atmosphere always had the same carbon-14 level. In reality it has varied, so laboratories calibrate raw results against tree rings and other records. A calibrated date can differ from the simple calculation by hundreds of years.',
          'Samples contaminated with newer or older carbon, and animals that eat marine food, can also give dates that are off. Use this calculator for learning and estimates, not for formal dating.',
        ],
      },
    ],
    faq: [
      { q: 'How do you calculate age from carbon-14?', a: 'Age = half-life × log2(100 ÷ percent remaining). With 25% left and a half-life of 5,730 years, that gives 2 × 5,730 = 11,460 years.' },
      { q: 'How old is a sample with 50% carbon-14 left?', a: 'Exactly one half-life: 5,730 years with the standard half-life.' },
      { q: 'What is the half-life of carbon-14?', a: 'About 5,730 years. Some textbooks use the rounded value 5,700 years, which you can enter in the half-life box.' },
      { q: 'How much carbon-14 is left after 11,460 years?', a: 'That is two half-lives, so 25% remains.' },
      { q: 'How far back does carbon dating work?', a: 'Up to roughly 50,000 years. The calculator shows a warning when the result is older than that.' },
    ],
    sources: [
      { label: 'Libby, W. F. (1955). Radiocarbon Dating, 2nd ed., University of Chicago Press' },
      { label: 'Godwin, H. (1962). Half-life of radiocarbon. Nature 195, 984 (5,730 ± 40 years)' },
      { label: 'Reimer, P. et al. (2020). The IntCal20 calibration curve. Radiocarbon 62(4)' },
    ],
  },
  related: ['exponential-decay', 'caffeine-half-life', 'log', 'percentage-change'],
  examples: [
    // 100/25 = 4, log2(4) = 2 half-lives, 2 × 5730 = 11460
    { values: { mode: 'age', pct: 25, half: 5730 }, expect: { ageOut: 11460, halves: 2 }, tolerance: 0.001 },
    // 100/50 = 2, log2(2) = 1, 1 × 5730 = 5730
    { values: { mode: 'age', pct: 50, half: 5730 }, expect: { ageOut: 5730, halves: 1 }, tolerance: 0.001 },
    // 100/100 = 1, log2(1) = 0
    { values: { mode: 'age', pct: 100, half: 5730 }, expect: { ageOut: 0 }, tolerance: 0.001 },
    // 10%: log2(10) = 3.3219281, × 5730 = 19034.65
    { values: { mode: 'age', pct: 10, half: 5730 }, expect: { ageOut: 19034.65 }, tolerance: 0.5 },
    // 25% with the rounded 5700 half-life: 2 × 5700 = 11400
    { values: { mode: 'age', pct: 25, half: 5700 }, expect: { ageOut: 11400 }, tolerance: 0.001 },
    // reverse: 11460 / 5730 = 2 half-lives, 100 × 0.5^2 = 25
    { values: { mode: 'percent', age: 11460, half: 5730 }, expect: { pctOut: 25, halves: 2 }, tolerance: 0.001 },
  ],
});
