import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

/** Up to 4 decimals, trailing zeros removed. */
const t = (n: number) => String(+n.toFixed(4));

export default defineCalculator({
  slug: 'css-clamp-fluid-type',
  title: 'CSS clamp() Fluid Type Generator',
  category: 'developer',
  description: 'Generate a CSS clamp() value for fluid typography from a min and max font size and viewport width, with slope, intercept and a size preview.',
  keywords: ['css clamp generator', 'fluid typography calculator', 'clamp font size', 'responsive font size css', 'clamp() calculator', 'fluid type'],
  updated: '2026-11-29',
  layout: 'wide',
  inputs: [
    { id: 'minSize', label: 'Minimum font size', type: 'number', default: 16, min: 0.01, max: 1000, step: 0.5, suffix: 'px', info: 'The smallest size the text should be, used at and below the minimum viewport.' },
    { id: 'maxSize', label: 'Maximum font size', type: 'number', default: 24, min: 0.01, max: 1000, step: 0.5, suffix: 'px', info: 'The largest size the text should be, used at and above the maximum viewport.' },
    { id: 'minVp', label: 'Minimum viewport width', type: 'number', default: 320, min: 1, max: 10000, step: 10, suffix: 'px', info: 'The viewport width where scaling starts. 320 px is a common small phone width.' },
    { id: 'maxVp', label: 'Maximum viewport width', type: 'number', default: 1280, min: 1, max: 10000, step: 10, suffix: 'px', info: 'The viewport width where scaling stops.' },
    { id: 'root', label: 'Root font size', type: 'number', default: 16, min: 1, max: 100, step: 1, suffix: 'px', info: 'The html font size that rem is relative to. Browsers default to 16 px.' },
    { id: 'test', label: 'Preview viewport width', type: 'number', default: 800, min: 0, max: 10000, step: 10, suffix: 'px', info: 'A width to preview the resulting font size at.' },
  ],
  outputs: [
    { id: 'css', label: 'CSS value', format: 'code', primary: true, info: 'Paste this as the font-size value. The middle term scales with the viewport.' },
    { id: 'slope', label: 'Slope', format: 'number', precision: 4, suffix: 'vw', info: '(max size − min size) ÷ (max viewport − min viewport) × 100.' },
    { id: 'interPx', label: 'Intercept', format: 'number', precision: 4, suffix: 'px', info: 'min size − slope × min viewport, in pixels.' },
    { id: 'interRem', label: 'Intercept', format: 'number', precision: 4, suffix: 'rem', info: 'The intercept divided by the root font size.' },
    { id: 'size', label: 'Size at preview viewport', format: 'number', precision: 3, suffix: 'px', info: 'Intercept + slope × preview width, held between the min and max sizes.' },
  ],
  compute: (v) => {
    const minS = num(v.minSize), maxS = num(v.maxSize), minV = num(v.minVp), maxV = num(v.maxVp), root = num(v.root), test = num(v.test);
    if (minS === null || maxS === null || minV === null || maxV === null || root === null) return { css: null };
    if (minS <= 0 || maxS <= 0) return { css: null, error: 'Font sizes must be above zero.' };
    if (minV <= 0 || maxV <= 0 || root <= 0) return { css: null, error: 'Viewport widths and the root font size must be above zero.' };
    if (maxS <= minS) return { css: null, error: 'The maximum size must be larger than the minimum size.' };
    if (maxV <= minV) return { css: null, error: 'The maximum viewport must be wider than the minimum viewport.' };
    const slopePx = (maxS - minS) / (maxV - minV); // px per px of viewport
    const slope = slopePx * 100; // vw
    const interPx = minS - slopePx * minV;
    const interRem = interPx / root;
    const css = `clamp(${t(minS / root)}rem, ${t(interRem)}rem + ${t(slope)}vw, ${t(maxS / root)}rem)`;
    const out: Record<string, unknown> = {};
    let size: number | undefined;
    if (test !== null && test >= 0) {
      size = Math.min(maxS, Math.max(minS, interPx + slopePx * test));
      out.size = size;
    }
    const steps = [
      `Slope = (${t(maxS)} − ${t(minS)}) ÷ (${t(maxV)} − ${t(minV)}) = ${t(slopePx)} px per px = ${t(slope)}vw`,
      `Intercept = ${t(minS)} − ${t(slopePx)} × ${t(minV)} = ${t(interPx)} px = ${t(interRem)}rem`,
      `Min and max in rem = ${t(minS)} ÷ ${t(root)} and ${t(maxS)} ÷ ${t(root)} = ${t(minS / root)}rem and ${t(maxS / root)}rem`,
    ];
    if (size !== undefined) steps.push(`At ${t(test as number)} px wide: ${t(interPx)} + ${t(slopePx)} × ${t(test as number)} = ${t(size)} px`);
    const xs = [0, minV, (minV + maxV) / 2, maxV, maxV * 1.25].map((x) => Math.round(x));
    return {
      css,
      slope,
      interPx,
      interRem,
      ...out,
      tone: 'good',
      badge: 'Ready to paste',
      note: `Use font-size: ${css}; the text is ${t(minS)} px up to ${t(minV)} px wide and ${t(maxS)} px from ${t(maxV)} px wide, scaling smoothly in between.`,
      steps,
      chart: {
        type: 'line',
        title: 'Font size across viewport widths (px)',
        x: xs,
        xLabel: 'Viewport width (px)',
        yLabel: 'Font size (px)',
        series: [{ name: 'Font size', values: xs.map((x) => Math.min(maxS, Math.max(minS, interPx + slopePx * x))) }],
      },
    };
  },
  content: {
    formula: [
      'slope (vw) = (max size − min size) ÷ (max viewport − min viewport) × 100',
      'intercept = min size − slope × min viewport ÷ 100',
      'font-size: clamp(min rem, intercept rem + slope vw, max rem)',
    ],
    body: [
      'Fluid typography lets text grow smoothly with the screen instead of jumping at breakpoints. The CSS clamp() function takes a minimum, a preferred value and a maximum. The preferred value is a straight line through your two chosen points: the minimum size at the minimum viewport and the maximum size at the maximum viewport.',
      'Example: 16 px at 320 px wide growing to 24 px at 1280 px wide. The slope is 8 ÷ 960 = 0.8333vw and the intercept is 16 − 0.008333 × 320 = 13.3333 px, or 0.8333rem at a 16 px root. The result is clamp(1rem, 0.8333rem + 0.8333vw, 1.5rem). At an 800 px viewport that is 13.3333 + 6.6667 = 20 px.',
      'Writing the bounds and intercept in rem keeps the text responsive to the visitor\'s browser font size, which helps accessibility. Avoid pure vw font sizes, because they can ignore zoom. Check that text can still be enlarged to 200% on your pages. Everything runs in your browser and nothing is stored.',
    ],
    faq: [
      { q: 'What does clamp(1rem, 0.8333rem + 0.8333vw, 1.5rem) mean?', a: 'The font size is 0.8333rem plus 0.8333% of the viewport width, but never below 1rem (16 px) and never above 1.5rem (24 px).' },
      { q: 'How do I calculate the vw value?', a: 'Divide the size range by the viewport range and multiply by 100. For 16 to 24 px between 320 and 1280 px that is 8 ÷ 960 × 100 = 0.8333vw.' },
      { q: 'What size is it at an 800 px viewport?', a: 'For the default settings it is 13.3333 + 0.008333 × 800 = 20 px, halfway between 16 and 24 px because 800 is halfway between 320 and 1280.' },
      { q: 'Why use rem in the intercept?', a: 'Rem follows the user\'s browser font size setting, so text still respects their preferences. The calculator divides the pixel intercept by your root font size.' },
      { q: 'Can I use this for spacing too?', a: 'Yes. clamp() works for padding, margin, gap and widths. Enter the min and max in pixels and use the value in any length property.' },
    ],
    sources: [
      { label: 'MDN: clamp()', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/clamp' },
    ],
  },
  related: ['px-to-rem', 'aspect-ratio', 'screen-ppi'],
  examples: [
    // slope 8/960 = 0.0083333 -> 0.833333 vw; intercept 16 - 0.0083333*320 = 13.33333 px = 0.833333 rem; at 800: 13.33333+6.66667 = 20
    { values: { minSize: 16, maxSize: 24, minVp: 320, maxVp: 1280, root: 16, test: 800 }, expect: { css: 'clamp(1rem, 0.8333rem + 0.8333vw, 1.5rem)', slope: 0.833333, interPx: 13.333333, interRem: 0.833333, size: 20 }, tolerance: 1e-5 },
    // slope 6/800 = 0.0075 -> 0.75 vw; intercept 14 - 0.0075*400 = 11 px = 0.6875 rem; at 800: 11+6 = 17; min 0.875rem, max 1.25rem
    { values: { minSize: 14, maxSize: 20, minVp: 400, maxVp: 1200, root: 16, test: 800 }, expect: { css: 'clamp(0.875rem, 0.6875rem + 0.75vw, 1.25rem)', slope: 0.75, interPx: 11, interRem: 0.6875, size: 17 }, tolerance: 1e-9 },
  ],
});
