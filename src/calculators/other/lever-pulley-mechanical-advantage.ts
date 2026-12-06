import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'lever-pulley-mechanical-advantage',
  title: 'Lever & Pulley Mechanical Advantage',
  category: 'other',
  description: 'Find the effort force you need to lift a load with a lever or a pulley system, plus the ideal mechanical advantage and how far you must pull the rope.',
  keywords: ['mechanical advantage calculator', 'lever calculator', 'pulley calculator', 'effort force calculator', 'block and tackle force'],
  updated: '2026-12-06',
  inputs: [
    { id: 'mode', label: 'Machine', type: 'select', default: 'lever', options: [{ value: 'lever', label: 'Lever' }, { value: 'pulley', label: 'Pulley (block and tackle)' }], info: 'Pick which one to calculate. Only the matching fields below are used.' },
    { id: 'load', label: 'Load (weight to lift)', type: 'number', default: 500, min: 0, max: 1e9, step: 10, suffix: 'N', info: 'Force needed to lift the load. A mass of 1 kg weighs about 9.81 N.' },
    { id: 'la', label: 'Lever: load arm', type: 'number', default: 0.3, min: 0.0001, max: 1e6, step: 0.05, suffix: 'm', info: 'Distance from the pivot to the load. Used for a lever only.' },
    { id: 'ea', label: 'Lever: effort arm', type: 'number', default: 1.5, min: 0.0001, max: 1e6, step: 0.05, suffix: 'm', info: 'Distance from the pivot to where you push. Used for a lever only.' },
    { id: 'n', label: 'Pulley: supporting rope segments', type: 'number', default: 4, min: 1, max: 100, step: 1, info: 'Rope segments that hold up the moving block. Used for a pulley only.' },
    { id: 'h', label: 'Pulley: lift height', type: 'number', default: 2, min: 0, max: 1e6, step: 0.1, suffix: 'm', info: 'How far the load rises. Used for a pulley only.' },
  ],
  outputs: [
    { id: 'effort', label: 'Effort force needed', format: 'number', precision: 1, suffix: ' N', primary: true, info: 'Load divided by the ideal mechanical advantage.' },
    { id: 'ma', label: 'Ideal mechanical advantage', format: 'number', precision: 2, info: 'Lever: effort arm ÷ load arm. Pulley: number of supporting segments.' },
    { id: 'dist', label: 'Distance you move (pulley rope)', format: 'number', precision: 2, suffix: ' m', info: 'Rope you must pull for a pulley: segments × lift height. Blank for a lever.' },
  ],
  compute: (x) => {
    const load = num(x.load), la = num(x.la), ea = num(x.ea), n = num(x.n), h = num(x.h);
    if (load === null) return { effort: null };
    if (load < 0) return { effort: null, error: 'Enter a load of 0 or more.' };
    let ma: number;
    let dist: number | null = null;
    let steps: string[];
    if (String(x.mode) === 'pulley') {
      if (n === null || h === null) return { effort: null };
      if (n < 1) return { effort: null, error: 'A pulley needs at least 1 supporting segment.' };
      ma = n;
      dist = n * h;
      steps = [`MA = ${fmt(n, 0)} segments`, `Effort = ${fmt(load, 1)} N ÷ ${fmt(ma)} = ${fmt(load / ma, 1)} N`, `Rope pulled = ${fmt(n, 0)} × ${fmt(h)} m = ${fmt(dist)} m`];
    } else {
      if (la === null || ea === null) return { effort: null };
      if (la <= 0 || ea <= 0) return { effort: null, error: 'Both lever arms must be above 0.' };
      ma = ea / la;
      steps = [`MA = ${fmt(ea)} m ÷ ${fmt(la)} m = ${fmt(ma)}`, `Effort = ${fmt(load, 1)} N ÷ ${fmt(ma)} = ${fmt(load / ma, 1)} N`];
    }
    const effort = load / ma;
    return {
      effort, ma, dist,
      chart: {
        type: 'bar' as const,
        title: 'Force: load vs effort',
        categories: ['Load', 'Effort'],
        format: { format: 'number' as const, suffix: ' N' },
        highlight: 1,
        series: [{ name: 'Force', values: [load, effort] }],
      },
      note: 'Ideal, frictionless figures. Real levers and pulleys need more force because of friction and rope weight, and you trade force for distance: less push, but a longer move.',
      steps,
    };
  },
  content: {
    formula: [
      'Lever: MA = effort arm ÷ load arm. Pulley (ideal): MA = number of supporting rope segments.',
      'Effort = load ÷ MA. Rope pulled (pulley) = segments × lift height.',
    ],
    body: [
      'A lever or pulley does not create energy. It lets you apply a smaller force over a longer distance to move a heavy load. The ratio of the two forces is the mechanical advantage.',
      'A long lever arm or a pulley with many supporting segments cuts the force you need, but you have to move further to get the same lift. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What effort lifts 500 N with a 0.3 m load arm and a 1.5 m effort arm?', a: 'MA = 1.5 ÷ 0.3 = 5, so effort = 500 ÷ 5 = 100 N.' },
      { q: 'How much force does a 4-segment pulley need for 800 N?', a: 'Effort = 800 ÷ 4 = 200 N, and you pull 4 × 2 m = 8 m of rope to lift the load 2 m.' },
      { q: 'Why do real pulleys need more force?', a: 'Friction in the sheaves and the weight of the rope take some effort, so the real advantage is below the ideal figure.' },
      { q: 'Which rope segments count?', a: 'Only segments that support the moving block. The segment you pull on counts only if it runs up from the moving block.' },
    ],
    sources: [{ label: 'Wikipedia, Mechanical advantage', url: 'https://en.wikipedia.org/wiki/Mechanical_advantage' }],
  },
  related: ['work-and-power', 'kinetic-energy', 'moment-of-inertia'],
  examples: [
    // MA 1.5/0.3 = 5, effort 100
    { values: { mode: 'lever', load: 500, la: 0.3, ea: 1.5, n: 4, h: 2 }, expect: { effort: 100, ma: 5 }, tolerance: 1e-3 },
    // 800/4 = 200 N, rope 8 m
    { values: { mode: 'pulley', load: 800, la: 0.3, ea: 1.5, n: 4, h: 2 }, expect: { effort: 200, ma: 4, dist: 8 }, tolerance: 1e-3 },
  ],
});
