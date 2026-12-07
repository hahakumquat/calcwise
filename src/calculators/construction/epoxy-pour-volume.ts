import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const IN3_ML = 16.387064;
const FLOZ_ML = 29.5735295625;
const f2 = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'epoxy-pour-volume',
  title: 'Epoxy Resin Pour Volume Calculator',
  category: 'construction',
  description: 'Work out how much epoxy resin to mix for a rectangular pour. Enter length, width, depth and waste to get cubic inches, milliliters and fluid ounces.',
  keywords: ['how much epoxy resin do I need', 'epoxy pour calculator', 'resin volume calculator', 'river table resin calculator', 'epoxy resin amount', 'resin cubic inches to ounces'],
  updated: '2026-12-01',
  inputs: [
    { id: 'len', label: 'Length', type: 'number', default: 24, min: 0.01, max: 10000, step: 0.5, suffix: 'in', info: 'Length of the mold or pour area in inches.' },
    { id: 'wid', label: 'Width', type: 'number', default: 12, min: 0.01, max: 10000, step: 0.5, suffix: 'in', info: 'Width of the mold or pour area in inches.' },
    { id: 'dep', label: 'Depth', type: 'number', default: 0.25, min: 0.001, max: 1000, step: 0.05, suffix: 'in', info: 'Depth of resin in inches. Check the maximum pour depth on your product label.' },
    { id: 'waste', label: 'Extra for waste', type: 'number', default: 10, min: 0, max: 200, step: 1, suffix: '%', info: 'A buffer for resin left in the cup, spills and uneven surfaces. 10% is a common starting point.' },
  ],
  outputs: [
    { id: 'floz', label: 'Mix this much (with waste)', format: 'number', precision: 2, suffix: ' fl oz', primary: true, info: 'Volume with the waste buffer, in US fluid ounces.' },
    { id: 'ml', label: 'Mix this much (with waste)', format: 'number', precision: 2, suffix: ' mL', info: 'The same volume in milliliters.' },
    { id: 'in3', label: 'Volume with waste', format: 'number', precision: 2, suffix: ' in³', info: 'Length times width times depth, plus the waste percentage.' },
    { id: 'rawFloz', label: 'Exact volume, no waste', format: 'number', precision: 2, suffix: ' fl oz', info: 'The volume of the pour area with no buffer.' },
    { id: 'rawMl', label: 'Exact volume, no waste', format: 'number', precision: 2, suffix: ' mL', info: 'The no-waste volume in milliliters.' },
  ],
  compute: (v) => {
    const l = num(v.len), w = num(v.wid), d = num(v.dep), wp = num(v.waste);
    if (l === null || w === null || d === null || wp === null) return { floz: null, note: 'Fill in every field.' };
    if (l <= 0 || w <= 0 || d <= 0) return { floz: null, error: 'Length, width and depth must be above 0.' };
    if (wp < 0) return { floz: null, error: 'Waste cannot be negative.' };
    const raw = l * w * d;
    const tot = raw * (1 + wp / 100);
    return {
      floz: (tot * IN3_ML) / FLOZ_ML, ml: tot * IN3_ML, in3: tot,
      rawFloz: (raw * IN3_ML) / FLOZ_ML, rawMl: raw * IN3_ML,
      tone: 'ok',
      badge: `${f2((tot * IN3_ML) / FLOZ_ML)} fl oz`,
      note: 'Follow the product\'s mix ratio and maximum pour depth. Neither is modelled here, so read the label.',
      chart: { type: 'bar', title: 'Resin volume (fl oz)', categories: ['Exact', 'With waste'], series: [{ name: 'fl oz', values: [(raw * IN3_ML) / FLOZ_ML, (tot * IN3_ML) / FLOZ_ML] }], format: { format: 'number' }, highlight: 1 },
      steps: [
        `Volume = ${f2(l)} × ${f2(w)} × ${f2(d)} = ${f2(raw)} in³`,
        `${f2(raw)} in³ × 16.387064 = ${f2(raw * IN3_ML)} mL = ${f2((raw * IN3_ML) / FLOZ_ML)} fl oz`,
        `With ${f2(wp)}% waste: ${f2(tot)} in³ = ${f2(tot * IN3_ML)} mL = ${f2((tot * IN3_ML) / FLOZ_ML)} fl oz`,
      ],
    };
  },
  content: {
    formula: ['Volume (in³) = length × width × depth', 'Milliliters = in³ × 16.387064', 'US fluid ounces = mL ÷ 29.5735295625', 'With waste = volume × (1 + waste %)'],
    body: [
      'Running out of resin halfway through a pour is a bad day. Enter the length, width and depth of the area and this calculator gives the volume in cubic inches, milliliters and US fluid ounces, with a waste buffer on top.',
      'A 24 × 12 inch pour at 0.25 inches deep is 72 in³, which is 1,179.87 mL or 39.90 fl oz. Adding 10% for waste makes 79.2 in³, which is 1,297.86 mL or 43.89 fl oz of mixed resin.',
      'This gives the total mixed volume. Follow the product\'s mix ratio to split it between resin and hardener, and respect its maximum pour depth, which may mean pouring in layers. Both are on the label and are not modelled here. For other materials, see the concrete and paint calculators.',
    ],
    faq: [
      { q: 'How much epoxy do I need for 24 × 12 × 0.25 inches?', a: '72 in³, which is 1,179.87 mL or 39.90 fl oz. With 10% waste it is 79.2 in³, 1,297.86 mL or 43.89 fl oz.' },
      { q: 'How many mL is one cubic inch?', a: '16.387064 mL.' },
      { q: 'How much waste should I add?', a: '10% is a common starting point. Raise it for uneven molds or if you expect to lose resin to the cup and tools.' },
      { q: 'Does this split the mix into resin and hardener?', a: 'No. Use the mix ratio on your product label.' },
    ],
    sources: [],
  },
  related: ['concrete', 'paint', 'rebar-slab-grid'],
  examples: [
    // 24*12*0.25 = 72 in3; *16.387064 = 1179.868608 mL; /29.5735295625 = 39.896; waste 0 for raw checked below
    // with 10%: 79.2 in3 = 1297.855469 mL = 43.886 fl oz
    { values: { len: 24, wid: 12, dep: 0.25, waste: 10 }, expect: { in3: 79.2, ml: 1297.8554688, floz: 43.8858, rawMl: 1179.868608, rawFloz: 39.8962 }, tolerance: 1e-3 },
    // 10*10*1 = 100 in3 = 1638.7064 mL, no waste
    { values: { len: 10, wid: 10, dep: 1, waste: 0 }, expect: { in3: 100, ml: 1638.7064 }, tolerance: 1e-6 },
  ],
});
