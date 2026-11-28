import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'gutter-downspout-count',
  title: 'Gutter Downspout Count Calculator',
  category: 'construction',
  description: 'Estimate how many downspouts, elbows and straps a gutter run needs from its length and a maximum feet per downspout rule of thumb you can edit.',
  keywords: ['how many downspouts do i need', 'gutter downspout calculator', 'downspout spacing', 'downspouts per feet of gutter', 'gutter layout calculator', 'downspout count'],
  updated: '2026-11-28',
  inputs: [
    { id: 'run', label: 'Total gutter run', type: 'number', suffix: 'ft', default: 60, min: 1, step: 1, info: 'The total length of gutter along the roof edge, added up across all sides.' },
    { id: 'maxFt', label: 'Maximum feet per downspout', type: 'number', suffix: 'ft', default: 35, min: 1, step: 1, help: 'A rule of thumb that you can change.', info: 'The most gutter you want draining to one downspout. 35 ft is a common rule of thumb, not a standard. Roof area, rainfall and local code decide the real number.' },
    { id: 'corners', label: 'Gutter corners (optional)', type: 'number', default: 2, optional: true, min: 0, step: 1, info: 'Inside and outside corners in the run. Each needs a corner piece. Leave blank to skip.' },
    { id: 'elbowsPer', label: 'Elbows per downspout', type: 'number', default: 2, min: 0, step: 1, info: 'Usually one elbow at the top and one at the bottom. Change it if your layout differs.' },
    { id: 'strapsPer', label: 'Straps per downspout', type: 'number', default: 3, min: 0, step: 1, info: 'Brackets that hold the downspout to the wall. It depends on the height, so adjust it.' },
  ],
  outputs: [
    { id: 'spouts', label: 'Downspouts', format: 'integer', primary: true, info: 'Gutter run divided by maximum feet per downspout, rounded up, at least 1.' },
    { id: 'each', label: 'Gutter feet per downspout', format: 'number', precision: 1, suffix: 'ft', info: 'The run divided by the number of downspouts, assuming an even split.' },
    { id: 'elbows', label: 'Elbows', format: 'integer', info: 'Downspouts times elbows per downspout.' },
    { id: 'straps', label: 'Straps', format: 'integer', info: 'Downspouts times straps per downspout.' },
    { id: 'cornerPieces', label: 'Corner pieces', format: 'integer', info: 'The number of corners you entered. Shown only when you enter corners.' },
  ],
  compute: (v) => {
    const run = num(v.run);
    const max = num(v.maxFt);
    const corners = num(v.corners);
    const ePer = num(v.elbowsPer);
    const sPer = num(v.strapsPer);
    if (run === null || max === null || ePer === null || sPer === null) return { spouts: null };
    if (run <= 0 || max <= 0) return { spouts: null, error: 'Gutter run and maximum feet per downspout must be more than 0.' };
    if (ePer < 0 || sPer < 0 || (corners !== null && corners < 0)) return { spouts: null, error: 'Counts cannot be negative.' };
    const spouts = Math.max(1, Math.ceil(+(run / max).toFixed(9)));
    const each = run / spouts;
    const elbows = spouts * ePer;
    const straps = spouts * sPer;
    return {
      spouts, each, elbows, straps, cornerPieces: corners,
      tone: 'ok',
      badge: `${spouts} ${spouts === 1 ? 'downspout' : 'downspouts'}, ${+each.toFixed(1)} ft each`,
      note: 'This is a layout rule of thumb, not a drainage design. Roof area, rainfall, gutter and downspout size and local code decide how many you really need.',
      chart: {
        type: 'bar',
        title: 'Parts to buy',
        categories: ['Downspouts', 'Elbows', 'Straps'],
        series: [{ name: 'Count', values: [spouts, elbows, straps] }],
        format: { format: 'integer' },
      },
      steps: [
        `${run} ft ÷ ${max} ft = ${+(run / max).toFixed(3)}, rounded up to ${spouts} (at least 1)`,
        `Feet per downspout = ${run} ÷ ${spouts} = ${+each.toFixed(2)}`,
        `Elbows = ${spouts} × ${ePer} = ${elbows}; straps = ${spouts} × ${sPer} = ${straps}`,
      ],
    };
  },
  content: {
    formula: ['Downspouts = round up(gutter run ÷ maximum feet per downspout), at least 1', 'Feet per downspout = run ÷ downspouts', 'Elbows = downspouts × elbows per downspout'],
    body: [
      'A common layout rule of thumb is one downspout for every 30 to 40 feet of gutter, so water does not have to travel too far along the run. This calculator uses 35 feet by default and lets you change it.',
      'For 60 ft of gutter at 35 ft per downspout, 60 ÷ 35 = 1.71, rounded up to 2 downspouts, each draining 30 ft. With 2 elbows per downspout that is 4 elbows, and at 3 straps each, 6 straps. A 35 ft run needs exactly 1 downspout, while 36 ft needs 2 at 18 ft each.',
      'This is a layout rule of thumb, not a drainage design. How much water a gutter must carry depends on roof area, roof pitch, local rainfall, gutter and downspout size, and local code. For a large roof or heavy rain area, ask a gutter professional.',
    ],
    faq: [
      { q: 'How many downspouts do I need for 60 feet of gutter?', a: 'At the default 35 ft per downspout, 60 ÷ 35 = 1.71, rounded up to 2 downspouts, each draining 30 ft.' },
      { q: 'How many downspouts for 36 feet?', a: '2, because 36 ÷ 35 is just over 1 and rounds up. Each drains 18 ft. A 35 ft run needs exactly 1.' },
      { q: 'Is 35 feet per downspout a standard?', a: 'No. It is a common rule of thumb that you can edit. Roof area, rainfall and local code decide the real number.' },
      { q: 'How many elbows do I need?', a: 'The calculator uses 2 per downspout, one at the top and one at the bottom, so 2 downspouts need 4 elbows. You can change elbows per downspout.' },
      { q: 'Does this size the gutters or check drainage?', a: 'No. It is a layout count only, not a drainage design.' },
    ],
    sources: [],
  },
  related: ['rainwater-harvest', 'heat-cable-cost', 'ladder-setup'],
  examples: [
    // 60/35 = 1.71 -> 2; 60/2 = 30; elbows 2*2 = 4; straps 2*3 = 6
    { values: { run: 60, maxFt: 35, corners: 2, elbowsPer: 2, strapsPer: 3 }, expect: { spouts: 2, each: 30, elbows: 4, straps: 6, cornerPieces: 2 }, tolerance: 0 },
    // 35/35 = 1 -> 1
    { values: { run: 35, maxFt: 35, corners: null, elbowsPer: 2, strapsPer: 3 }, expect: { spouts: 1, each: 35 }, tolerance: 0 },
    // 36/35 -> 2; 18 each
    { values: { run: 36, maxFt: 35, corners: null, elbowsPer: 2, strapsPer: 3 }, expect: { spouts: 2, each: 18 }, tolerance: 0 },
  ],
});
