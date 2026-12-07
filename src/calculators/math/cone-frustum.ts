import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'cone-frustum',
  title: 'Cone Frustum Calculator',
  category: 'math',
  description: 'Calculate the volume, slant height, lateral and total surface area of a cone frustum (truncated cone) from its two radii and height. Good for cups and buckets.',
  keywords: ['cone frustum calculator', 'truncated cone volume', 'frustum volume formula', 'frustum surface area', 'bucket volume calculator', 'lampshade cone calculator'],
  updated: '2026-12-07',
  inputs: [
    { id: 'R', label: 'Bottom radius (R)', type: 'number', suffix: 'units', default: 4, min: 0, step: 0.1, info: 'Radius of the larger base. Use the same length unit for all three inputs.' },
    { id: 'r', label: 'Top radius (r)', type: 'number', suffix: 'units', default: 2, min: 0, step: 0.1, info: 'Radius of the smaller, cut face. 0 gives a full cone.' },
    { id: 'h', label: 'Height (h)', type: 'number', suffix: 'units', default: 6, min: 0, step: 0.1, info: 'Straight-line perpendicular distance between the two circular faces.' },
  ],
  outputs: [
    { id: 'vol', label: 'Volume', suffix: 'units³', precision: 3, primary: true, info: 'π × h ÷ 3 × (R² + R·r + r²), in cubic units of your input.' },
    { id: 'slant', label: 'Slant height', suffix: 'units', precision: 3, info: '√(h² + (R − r)²). The length of the side from rim to rim.' },
    { id: 'lateral', label: 'Lateral (side) area', suffix: 'units²', precision: 3, info: 'π × (R + r) × slant height. The curved surface only, such as a lampshade.' },
    { id: 'total', label: 'Total surface area', suffix: 'units²', precision: 3, info: 'Lateral area plus both circular faces.' },
    { id: 'baseArea', label: 'Bottom face area', suffix: 'units²', precision: 3, info: 'Area of the bottom circle, π × R².' },
    { id: 'topArea', label: 'Top face area', suffix: 'units²', precision: 3, info: 'Area of the top circle, π × r².' },
    { id: 'fullH', label: 'Height of the full cone', suffix: 'units', precision: 3, info: 'Height of the whole cone before the top was cut off: h × R ÷ (R − r). Blank when both radii are equal.' },
  ],
  compute: (v) => {
    const R = num(v.R), r = num(v.r), h = num(v.h);
    if (R === null || r === null || h === null) return { vol: null };
    if (R < 0 || r < 0) return { vol: null, error: 'Radii cannot be negative.' };
    if (h <= 0) return { vol: null, error: 'Height must be above 0.' };
    if (R === 0 && r === 0) return { vol: null, error: 'At least one radius must be above 0.' };
    const vol = (Math.PI * h / 3) * (R * R + R * r + r * r);
    const slant = Math.sqrt(h * h + (R - r) ** 2);
    const lateral = Math.PI * (R + r) * slant;
    const baseArea = Math.PI * R * R;
    const topArea = Math.PI * r * r;
    const total = lateral + baseArea + topArea;
    const same = R === r;
    const big = Math.max(R, r), small = Math.min(R, r);
    const fullH = same ? null : (h * big) / (big - small);
    return {
      vol,
      slant,
      lateral,
      total,
      baseArea,
      topArea,
      fullH,
      tone: 'good',
      badge: same ? 'Equal radii: a cylinder' : r === 0 || R === 0 ? 'A full cone' : 'Cone frustum',
      note: same ? 'Both radii are equal, so this is a cylinder and there is no full-cone height.' : `Capacity: ${(vol / 1000).toFixed(3)} litres if the units are centimetres.`,
      chart: {
        type: 'donut',
        title: 'Where the surface area is',
        slices: [
          { label: 'Side (lateral)', value: lateral },
          { label: 'Bottom face', value: baseArea },
          { label: 'Top face', value: topArea },
        ].filter((s) => s.value > 0),
        format: { format: 'number' },
        centerLabel: 'Total area',
        centerValue: total.toFixed(1),
      },
      steps: [
        `Volume = π × ${h} ÷ 3 × (${R}² + ${R}×${r} + ${r}²) = ${vol.toFixed(3)}`,
        `Slant height = √(${h}² + (${R} − ${r})²) = ${slant.toFixed(3)}`,
        `Lateral area = π × (${R} + ${r}) × ${slant.toFixed(3)} = ${lateral.toFixed(3)}`,
        `Total area = ${lateral.toFixed(3)} + ${baseArea.toFixed(3)} + ${topArea.toFixed(3)} = ${total.toFixed(3)}`,
      ],
    };
  },
  content: {
    formula: ['V = π h ÷ 3 × (R² + R r + r²)', 'Slant s = √(h² + (R − r)²)', 'Lateral area = π (R + r) s', 'Total area = lateral + π R² + π r²', 'Full cone height = h R ÷ (R − r)'],
    body: [
      'A cone frustum is a cone with its top sliced off by a plane parallel to the base. Paper cups, buckets, flower pots, lampshades and many funnels are frustums. Enter the bottom radius, the top radius and the height, in the same unit, to get the volume, the slant height and the surface areas.',
      'The volume formula is π h ÷ 3 × (R² + R r + r²). If r is 0 it reduces to the full-cone volume π R² h ÷ 3, and if r equals R it becomes the cylinder π R² h. The lateral area is the curved side only, which is what you need to cut material for a lampshade or a cup sleeve.',
      'The height of the full cone tells you where the sides would meet if extended. If both radii are equal the shape is a cylinder, so that height does not exist and it is left blank. If you use centimetres, divide the volume by 1,000 for litres.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['A bucket with bottom radius 4, top radius 2 and height 6: volume = π × 6 ÷ 3 × (16 + 8 + 4) = 56π ≈ 175.93. Slant height = √(36 + 4) = √40 ≈ 6.325, lateral area = π × 6 × 6.325 ≈ 119.22, and total area ≈ 182.05.'],
      },
    ],
    faq: [
      { q: 'What is the volume formula for a cone frustum?', a: 'V = π h ÷ 3 × (R² + R r + r²), where R and r are the two radii and h is the height.' },
      { q: 'What is the volume for R = 4, r = 2, h = 6?', a: 'About 175.93 cubic units (56π), with a slant height of 6.325 and a total surface area of 182.05.' },
      { q: 'How do I find the full cone height?', a: 'Use h × R ÷ (R − r). For R = 10, r = 5, h = 12 it is 24, and the volume is about 2,199.11.' },
      { q: 'What if the two radii are equal?', a: 'The shape is a cylinder. The calculator still gives the volume and areas and leaves the full-cone height blank.' },
      { q: 'Does the lateral area include the top and bottom?', a: 'No. Lateral area is the curved side only. The total surface area adds both circular faces.' },
    ],
    sources: [
      { label: 'Frustum (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Frustum' },
      { label: 'Weisstein, E. W. Conical Frustum, MathWorld', url: 'https://mathworld.wolfram.com/ConicalFrustum.html' },
    ],
  },
  related: ['volume', 'circle', 'area', 'triangle'],
  examples: [
    // V = pi*6/3*(16+8+4) = 56 pi = 175.9291886; s = sqrt(40) = 6.3245553; lateral = pi*6*6.3245553 = 119.2150592; base 16pi = 50.2654825; top 4pi = 12.5663706; total = 182.0469123; fullH = 6*4/2 = 12
    { values: { R: 4, r: 2, h: 6 }, expect: { vol: 175.9291886, slant: 6.3245553, lateral: 119.2150592, total: 182.0469123, baseArea: 50.2654825, topArea: 12.5663706, fullH: 12 }, tolerance: 1e-6 },
    // V = pi*12/3*(100+50+25) = 700 pi = 2199.1148575; s = sqrt(144+25) = 13; fullH = 12*10/5 = 24
    { values: { R: 10, r: 5, h: 12 }, expect: { vol: 2199.1148575, slant: 13, fullH: 24 }, tolerance: 1e-6 },
  ],
});
