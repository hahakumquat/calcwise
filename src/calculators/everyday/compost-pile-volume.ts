import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'compost-pile-volume',
  title: 'Compost Pile Volume Calculator',
  category: 'everyday',
  description: 'Calculate the cubic feet and cubic yards in a compost pile or bin, and how much finished compost it shrinks to. Enter length, width, height and shrinkage.',
  keywords: ['compost pile size calculator', 'how much compost will my pile make', 'compost bin cubic yards', 'compost volume calculator', 'finished compost from pile'],
  updated: '2026-12-01',
  inputs: [
    { id: 'length', label: 'Pile length', type: 'number', suffix: 'ft', default: 4, min: 0, step: 0.5, info: 'Length of the pile or bin in feet.' },
    { id: 'width', label: 'Pile width', type: 'number', suffix: 'ft', default: 4, min: 0, step: 0.5, info: 'Width of the pile or bin in feet.' },
    { id: 'height', label: 'Pile height', type: 'number', suffix: 'ft', default: 3, min: 0, step: 0.5, info: 'Height of the material in feet. This treats the pile as a box.' },
    { id: 'shrink', label: 'Shrinkage when finished', type: 'number', suffix: '%', default: 50, min: 0, max: 100, step: 5, info: 'How much volume the pile loses as it breaks down. 50% is an example; it varies with materials and time.' },
  ],
  outputs: [
    { id: 'cuft', label: 'Pile volume', format: 'number', precision: 2, suffix: 'ft³', primary: true, info: 'Length × width × height.' },
    { id: 'cuyd', label: 'Pile volume in cubic yards', format: 'number', precision: 2, suffix: 'yd³', info: 'Cubic feet ÷ 27.' },
    { id: 'finCuft', label: 'Finished compost', format: 'number', precision: 2, suffix: 'ft³', info: 'Pile volume × (1 − shrinkage).' },
    { id: 'finCuyd', label: 'Finished compost in cubic yards', format: 'number', precision: 2, suffix: 'yd³', info: 'Finished cubic feet ÷ 27.' },
  ],
  compute: (v) => {
    const L = num(v.length), W = num(v.width), H = num(v.height), s = num(v.shrink);
    if ([L, W, H, s].some((x) => x === null)) return { cuft: null };
    if (L! < 0 || W! < 0 || H! < 0 || s! < 0 || s! > 100) return { cuft: null, error: 'Enter sizes of 0 or more and a shrinkage from 0 to 100.' };
    const cuft = L! * W! * H!;
    const cuyd = cuft / 27;
    const finCuft = cuft * (1 - s! / 100);
    const finCuyd = finCuft / 27;
    return {
      cuft, cuyd, finCuft, finCuyd,
      tone: 'good',
      badge: `${fmt(+finCuyd.toFixed(2))} yd³ finished`,
      note: `A ${fmt(L!)} × ${fmt(W!)} × ${fmt(H!)} ft pile is ${fmt(+cuft.toFixed(2))} ft³. At ${fmt(s!)}% shrinkage it yields about ${fmt(+finCuft.toFixed(2))} ft³ of finished compost.`,
      chart: {
        type: 'bar',
        title: 'Compost volume in cubic feet',
        categories: ['Fresh pile', 'Finished'],
        series: [{ name: 'ft³', values: [+cuft.toFixed(2), +finCuft.toFixed(2)] }],
        format: { format: 'number' },
      },
      steps: [
        `Volume = ${fmt(L!)} × ${fmt(W!)} × ${fmt(H!)} = ${fmt(+cuft.toFixed(2))} ft³`,
        `Cubic yards = ${fmt(+cuft.toFixed(2))} ÷ 27 = ${fmt(+cuyd.toFixed(2))} yd³`,
        `Finished = ${fmt(+cuft.toFixed(2))} × (1 − ${fmt(s! / 100)}) = ${fmt(+finCuft.toFixed(2))} ft³ = ${fmt(+finCuyd.toFixed(2))} yd³`,
      ],
    };
  },
  content: {
    formula: ['Cubic feet = length × width × height', 'Cubic yards = cubic feet ÷ 27', 'Finished compost = cubic feet × (1 − shrinkage %)'],
    body: [
      'Multiply the length, width and height of the pile in feet to get cubic feet, then divide by 27 for cubic yards. A 4 × 4 × 3 ft pile is 48 cubic feet, or 1.78 cubic yards.',
      'Compost shrinks as it breaks down. The 50% default is an example, not a rule. Real shrinkage depends on what you add, moisture, turning and how long it cooks. At 50%, the 48 cubic feet pile gives about 24 cubic feet, or 0.89 cubic yards.',
      'A rounded pile holds less than a box of the same size, so treat the result as an upper estimate. To plan where the compost will go, see the raised bed soil and mulch calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How many cubic yards is a 4x4x3 ft compost pile?', a: '48 cubic feet, which is 1.78 cubic yards.' },
      { q: 'How much finished compost will I get?', a: 'With 50% shrinkage, a 48 cubic foot pile gives 24 cubic feet, or 0.89 cubic yards. Change the shrinkage to match your pile.' },
      { q: 'How many cubic feet are in a cubic yard?', a: '27. Divide cubic feet by 27 to get cubic yards.' },
      { q: 'How much does a compost pile shrink?', a: 'It varies with materials and time. The 50% default is only an example, so adjust it from your own experience.' },
    ],
    sources: [
      { label: 'U.S. EPA: Composting at home', url: 'https://www.epa.gov/recycle/composting-home' },
    ],
  },
  related: ['raised-bed-soil', 'mulch', 'gravel', 'snowman-snow-volume'],
  examples: [
    // 4*4*3 = 48; /27 = 1.777778; *0.5 = 24; /27 = 0.888889
    { values: { length: 4, width: 4, height: 3, shrink: 50 }, expect: { cuft: 48, cuyd: 1.777778, finCuft: 24, finCuyd: 0.888889 }, tolerance: 1e-4 },
    // 6*3*4 = 72; /27 = 2.666667; *0.6 = 43.2; /27 = 1.6
    { values: { length: 6, width: 3, height: 4, shrink: 40 }, expect: { cuft: 72, cuyd: 2.666667, finCuft: 43.2, finCuyd: 1.6 }, tolerance: 1e-4 },
  ],
});
