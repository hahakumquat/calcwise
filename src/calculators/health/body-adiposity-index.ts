import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'body-adiposity-index',
  title: 'Body Adiposity Index (BAI) Calculator',
  category: 'health',
  description: 'Calculate the Body Adiposity Index (BAI) from hip circumference and height, a simple hip-based estimate of body fat percentage that needs no scale.',
  keywords: ['body adiposity index calculator', 'bai calculator', 'bai formula', 'body fat from hip circumference', 'hip and height body fat estimate', 'bai vs bmi'],
  updated: '2026-12-07',
  inputs: [
    { id: 'hip', label: 'Hip circumference', type: 'number', default: 100, min: 0, step: 0.5, suffix: 'cm', info: 'Measure around the widest part of the hips and buttocks, tape level and snug.' },
    { id: 'height', label: 'Height', type: 'number', default: 170, min: 0, step: 0.5, suffix: 'cm', info: 'Standing height without shoes.' },
  ],
  outputs: [
    { id: 'bai', label: 'Body Adiposity Index', suffix: '%', format: 'number', precision: 1, primary: true, info: 'hip (cm) ÷ height (m)^1.5 − 18. Intended as a rough estimate of body fat percentage.' },
    { id: 'ratio', label: 'Hip ÷ height^1.5', format: 'number', precision: 2, info: 'The raw ratio before subtracting 18.' },
  ],
  compute: (v) => {
    const hip = num(v.hip), h = num(v.height);
    if (hip === null || h === null) return { bai: null };
    if (hip <= 0 || h <= 0) return { bai: null, error: 'Both measurements must be above 0.' };
    if (hip < 40 || hip > 250) return { bai: null, error: 'Enter a hip circumference between 40 and 250 cm.' };
    if (h < 100 || h > 250) return { bai: null, error: 'Enter a height between 100 and 250 cm.' };
    const hm = h / 100;
    const ratio = hip / hm ** 1.5;
    const bai = ratio - 18;
    const xs: number[] = [];
    const ys: number[] = [];
    for (let x = Math.max(40, Math.round(hip - 20)); x <= Math.min(250, Math.round(hip + 20)); x += 2) {
      xs.push(x);
      ys.push(+(x / hm ** 1.5 - 18).toFixed(4));
    }
    return {
      bai,
      ratio,
      tone: 'ok',
      badge: 'Estimate only',
      note: `For your height, each extra centimetre of hip adds ${fmt(+(1 / hm ** 1.5).toFixed(3))} points. BAI is a rough estimate whose accuracy is debated, not a diagnosis.`,
      chart: {
        type: 'line',
        title: `BAI at your height (${fmt(h)} cm) for nearby hip sizes`,
        x: xs,
        xLabel: 'Hip circumference (cm)',
        yLabel: 'BAI (%)',
        yFormat: { format: 'number' },
        series: [{ name: 'BAI', values: ys }],
        markers: [{ x: Math.round(hip), label: 'You' }],
      },
      steps: [
        `Height in metres = ${fmt(h)} ÷ 100 = ${fmt(hm)}; ${fmt(hm)}^1.5 = ${fmt(+(hm ** 1.5).toFixed(6))}`,
        `Ratio = ${fmt(hip)} ÷ ${fmt(+(hm ** 1.5).toFixed(6))} = ${fmt(+ratio.toFixed(6))}`,
        `BAI = ${fmt(+ratio.toFixed(6))} − 18 = ${fmt(+bai.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['BAI = hip circumference (cm) ÷ height (m)^1.5 − 18'],
    body: [
      'The Body Adiposity Index was proposed in 2011 as a way to estimate body fat percentage from two tape measurements, hip circumference and height, without needing a scale. The idea is that hip size relative to height tracks body fat. The result is read directly as an estimated percentage.',
      'Later studies found that BAI can differ noticeably from other body fat methods, especially across sexes, ages and body types, so treat it as a rough guide. It can help you follow your own trend with the same measuring technique, but it does not replace a clinical assessment, and this page does not classify results into health categories.',
      'For best consistency measure at the widest point of the hips, with the tape level, over thin clothing, and at a similar time of day.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['A hip of 100 cm and a height of 170 cm: 1.7^1.5 = 2.2165, so the ratio is 100 ÷ 2.2165 = 45.12, and BAI = 45.12 − 18 = 27.1.'],
      },
    ],
    faq: [
      { q: 'What is the BAI for a 100 cm hip and 170 cm height?', a: '27.1. 1.7^1.5 = 2.2165, 100 ÷ 2.2165 = 45.12, and 45.12 − 18 = 27.1.' },
      { q: 'What is the BAI for a 95 cm hip and 160 cm height?', a: '28.9. 1.6^1.5 = 2.0239, 95 ÷ 2.0239 = 46.94, and 46.94 − 18 = 28.9.' },
      { q: 'Is the BAI result a body fat percentage?', a: 'It is meant as an estimate of one, but it is less reliable than direct methods. Use it for your own trend, not as a diagnosis.' },
      { q: 'Does BAI use weight?', a: 'No. Only hip circumference and height.' },
      { q: 'Can I enter inches?', a: 'Convert first: multiply inches by 2.54 to get centimetres.' },
    ],
    sources: [
      { label: 'Bergman, R. N. et al. (2011). A better index of body adiposity. Obesity 19(5):1083-1089' },
      { label: 'Body adiposity index (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Body_adiposity_index' },
    ],
  },
  related: ['body-fat', 'bmi', 'waist-hip-ratio', 'waist-to-height-ratio', 'body-roundness-index', 'ponderal-index'],
  examples: [
    // 1.7^1.5 = 2.216528818; 100/2.216528818 = 45.11558758; - 18 = 27.11558758
    { values: { hip: 100, height: 170 }, expect: { bai: 27.1155875793, ratio: 45.1155875793 }, tolerance: 1e-7 },
    // 1.6^1.5 = 2.023857; 95/2.023857 = 46.94006; -18 = 28.94006
    { values: { hip: 95, height: 160 }, expect: { bai: 28.9400590182 }, tolerance: 1e-7 },
  ],
});
