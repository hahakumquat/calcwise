import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { ceilSafe } from '../../lib/helpers/everyday';

const fmt = (n: number, d = 1) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'weatherstrip-length',
  title: 'Weatherstripping Length Calculator',
  category: 'construction',
  description: 'Work out how many feet of weatherstripping you need for doors and windows from their sizes, with a waste allowance and the number of rolls to buy.',
  keywords: ['how much weatherstripping do i need', 'weatherstripping calculator', 'door weatherstripping length', 'window weatherstripping feet', 'draft sealing rolls', 'weatherstrip rolls needed'],
  updated: '2026-12-01',
  inputs: [
    { id: 'doors', label: 'Doors', type: 'number', default: 2, min: 0, step: 1, info: 'Number of doors to seal. Each gets two sides and the top.' },
    { id: 'doorW', label: 'Door width', type: 'number', default: 36, min: 1, step: 1, suffix: 'in', info: 'Door width in inches. A standard door is 36 inches wide.' },
    { id: 'doorH', label: 'Door height', type: 'number', default: 80, min: 1, step: 1, suffix: 'in', info: 'Door height in inches. A standard door is 80 inches tall.' },
    { id: 'windows', label: 'Windows', type: 'number', default: 8, min: 0, step: 1, info: 'Number of windows to seal. Each gets all four sides.' },
    { id: 'winW', label: 'Window width', type: 'number', default: 36, min: 1, step: 1, suffix: 'in', info: 'Window width in inches.' },
    { id: 'winH', label: 'Window height', type: 'number', default: 48, min: 1, step: 1, suffix: 'in', info: 'Window height in inches.' },
    { id: 'roll', label: 'Roll length', type: 'number', default: 17, min: 1, step: 1, suffix: 'ft', info: 'Printed on the pack. 17 feet is common, so check yours.' },
    { id: 'waste', label: 'Waste allowance', type: 'number', default: 10, min: 0, max: 100, step: 1, suffix: '%', info: 'Extra for corners, mistakes and cuts. 10 percent is common.' },
  ],
  outputs: [
    { id: 'total', label: 'Weatherstripping needed', format: 'number', precision: 1, suffix: 'ft', primary: true, info: 'Door and window feet added together, plus waste.' },
    { id: 'rolls', label: 'Rolls to buy', format: 'integer', info: 'Total feet ÷ roll length, rounded up.' },
    { id: 'doorFt', label: 'Door feet', format: 'number', precision: 1, suffix: 'ft', info: 'Per door: (width + 2 × height) ÷ 12, times number of doors.' },
    { id: 'winFt', label: 'Window feet', format: 'number', precision: 1, suffix: 'ft', info: 'Per window: 2 × (width + height) ÷ 12, times number of windows.' },
  ],
  compute: (v) => {
    const nd = num(v.doors), dw = num(v.doorW), dh = num(v.doorH), nw = num(v.windows), ww = num(v.winW), wh = num(v.winH), roll = num(v.roll), waste = num(v.waste) ?? 0;
    if ([nd, dw, dh, nw, ww, wh, roll].some((x) => x === null) || nd! < 0 || nw! < 0 || dw! <= 0 || dh! <= 0 || ww! <= 0 || wh! <= 0 || roll! <= 0 || waste < 0) return { total: null };
    const doorFt = (nd! * (dw! + 2 * dh!)) / 12;
    const winFt = (nw! * 2 * (ww! + wh!)) / 12;
    const total = (doorFt + winFt) * (1 + waste / 100);
    const rolls = ceilSafe(total / roll!);
    return {
      total, rolls, doorFt, winFt,
      tone: 'ok',
      badge: `${rolls} ${rolls === 1 ? 'roll' : 'rolls'}`,
      note: 'Check the seal type and gap width on the pack, since foam, V-strip and door sweeps are sold in different lengths. To estimate savings, see the draft sealing payback calculator.',
      chart: {
        type: 'bar',
        title: 'Feet of weatherstripping',
        categories: ['Doors', 'Windows', 'With waste'],
        series: [{ name: 'Feet', values: [+doorFt.toFixed(1), +winFt.toFixed(1), +total.toFixed(1)] }],
        format: { format: 'number', suffix: 'ft' },
        highlight: 2,
      },
      steps: [
        `Doors = ${nd} × (${dw} + 2 × ${dh}) ÷ 12 = ${fmt(doorFt, 2)} ft`,
        `Windows = ${nw} × 2 × (${ww} + ${wh}) ÷ 12 = ${fmt(winFt, 2)} ft`,
        `Total = (${fmt(doorFt, 2)} + ${fmt(winFt, 2)}) × ${fmt(1 + waste / 100, 2)} = ${fmt(total, 2)} ft`,
        `Rolls = ${fmt(total, 2)} ÷ ${roll} = ${fmt(total / roll!, 2)}, rounded up to ${rolls}`,
      ],
    };
  },
  content: {
    formula: ['Door feet = (width + 2 × height) ÷ 12 per door', 'Window feet = 2 × (width + height) ÷ 12 per window', 'Total = (door feet + window feet) × (1 + waste)', 'Rolls = ceiling of total ÷ roll length'],
    body: [
      'A door needs seal on two sides and the top, while a window needs all four sides. Add the perimeters, convert inches to feet, add a waste allowance and round up to whole rolls.',
      'Example: a 36 x 80 inch door needs (36 + 160) ÷ 12 = 16.33 feet, so 2 doors need 32.67 feet. A 36 x 48 inch window needs 2 × 84 ÷ 12 = 14 feet, so 8 windows need 112 feet. The sum is 144.67 feet, 159.13 feet with 10 percent waste, which is 10 rolls of 17 feet.',
      'This ignores the bottom of the door, which usually takes a sweep instead. Check the seal type and gap width before buying.',
    ],
    faq: [
      { q: 'How much weatherstripping for a door?', a: 'A 36 x 80 inch door needs (36 + 2 × 80) ÷ 12 = 16.33 feet for two sides and the top, before waste.' },
      { q: 'How much for a window?', a: 'A 36 x 48 inch window needs 2 × (36 + 48) ÷ 12 = 14 feet for all four sides.' },
      { q: 'How many rolls for 2 doors and 8 windows?', a: 'That is 144.67 feet, or 159.13 feet with 10 percent waste. With 17 foot rolls you need 10.' },
      { q: 'How much for a 72 inch sliding patio door?', a: 'The same two sides and top rule gives (72 + 2 × 80) ÷ 12 = 19.33 feet. With 10 percent waste that is 21.27 feet, so two 17 foot rolls.' },
      { q: 'How many rolls for one 36 × 80 door and three 30 × 40 inch windows with 15 percent waste?', a: 'The door is 16.33 feet and each window is 2 × (30 + 40) ÷ 12 = 11.67 feet, so 35 feet for three. That totals 51.33 feet, or 59.03 feet with waste. 59.03 ÷ 17 = 3.47, which rounds up to 4 rolls.' },
      { q: 'Why is there no bottom edge on a door?', a: 'The threshold side is normally sealed with a door sweep or threshold seal instead, which is sold separately and is not counted here.' },
    ],
  },
  related: ['draft-sealing-payback', 'caulk-tubes-needed', 'window-insulation-film'],
  examples: [
    // doors 2 x (36 + 160) / 12 = 32.6667; windows 8 x 2 x 84 / 12 = 112; sum 144.6667; x 1.1 = 159.1333; / 17 = 9.36 -> 10
    { values: { doors: 2, doorW: 36, doorH: 80, windows: 8, winW: 36, winH: 48, roll: 17, waste: 10 }, expect: { doorFt: 32.6667, winFt: 112, total: 159.1333, rolls: 10 }, tolerance: 0.001 },
    // one 30 x 80 door: 190 / 12 = 15.8333; no windows; no waste; 1 roll
    { values: { doors: 1, doorW: 30, doorH: 80, windows: 0, winW: 36, winH: 48, roll: 17, waste: 0 }, expect: { total: 15.8333, rolls: 1 }, tolerance: 0.001 },
    // 72 x 80 patio door: 232 / 12 = 19.3333; x 1.1 = 21.2667; /17 = 1.25 -> 2 rolls
    { values: { doors: 1, doorW: 72, doorH: 80, windows: 0, winW: 36, winH: 48, roll: 17, waste: 10 }, expect: { total: 21.2667, rolls: 2 }, tolerance: 0.001 },
    // door (36 + 160) / 12 = 16.3333; windows 3 x 2 x 70 / 12 = 35; sum 51.3333; x 1.15 = 59.0333; /17 = 3.47 -> 4
    { values: { doors: 1, doorW: 36, doorH: 80, windows: 3, winW: 30, winH: 40, roll: 17, waste: 15 }, expect: { doorFt: 16.3333, winFt: 35, total: 59.0333, rolls: 4 }, tolerance: 0.001 },
  ],
});
