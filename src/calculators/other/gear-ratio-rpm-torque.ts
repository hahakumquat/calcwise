import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'gear-ratio-rpm-torque',
  title: 'Gear Ratio Calculator (Speed and Torque)',
  category: 'other',
  description: 'Work out the gear ratio from the tooth counts of two meshing gears, then the output speed in rpm and the output torque, assuming an ideal loss-free gear pair.',
  keywords: ['gear ratio calculator', 'gear rpm calculator', 'gear torque calculator', 'driver and driven gear teeth', 'gear reduction ratio'],
  updated: '2026-12-06',
  inputs: [
    { id: 'tin', label: 'Driver gear teeth', type: 'number', default: 12, min: 1, step: 1, info: 'Teeth on the input (driving) gear.' },
    { id: 'tout', label: 'Driven gear teeth', type: 'number', default: 36, min: 1, step: 1, info: 'Teeth on the output (driven) gear.' },
    { id: 'rpm', label: 'Input speed', type: 'number', suffix: 'rpm', default: 1800, min: 0, step: 10, info: 'Speed of the driver gear.' },
    { id: 'torque', label: 'Input torque', type: 'number', suffix: 'N·m', default: 10, min: 0, step: 0.5, info: 'Torque applied to the driver gear.' },
  ],
  outputs: [
    { id: 'ratio', label: 'Gear ratio (driven ÷ driver)', format: 'number', precision: 3, primary: true, info: 'Above 1 is a speed reduction; below 1 is a speed increase.' },
    { id: 'orpm', label: 'Output speed', format: 'number', precision: 1, suffix: ' rpm', info: 'Input rpm ÷ gear ratio.' },
    { id: 'otq', label: 'Output torque', format: 'number', precision: 2, suffix: ' N·m', info: 'Input torque × gear ratio, ignoring friction losses.' },
  ],
  compute: (x) => {
    const a = num(x.tin), b = num(x.tout), rpm = num(x.rpm), t = num(x.torque);
    if (a === null || b === null || rpm === null || t === null) return { ratio: null };
    if (a <= 0 || b <= 0) return { ratio: null, error: 'Both gears need at least 1 tooth.' };
    if (rpm < 0 || t < 0) return { ratio: null, error: 'Speed and torque must be 0 or more.' };
    const ratio = b / a;
    const orpm = rpm / ratio;
    const otq = t * ratio;
    return {
      ratio,
      orpm,
      otq,
      tone: 'ok',
      badge: `${+ratio.toFixed(3)}:1`,
      chart: {
        type: 'bar',
        title: 'Input vs output',
        categories: ['Speed (rpm)', 'Torque (N·m × 100)'],
        series: [
          { name: 'Input', values: [rpm, t * 100] },
          { name: 'Output', values: [+orpm.toFixed(2), +(otq * 100).toFixed(2)] },
        ],
        format: { format: 'number' },
      },
      steps: [`Ratio = ${b} ÷ ${a} = ${+ratio.toFixed(4)}`, `Output speed = ${rpm} ÷ ${+ratio.toFixed(4)} = ${+orpm.toFixed(2)} rpm`, `Output torque = ${t} × ${+ratio.toFixed(4)} = ${+otq.toFixed(3)} N·m`],
      note: 'Real gears lose a few percent to friction, so actual output torque is slightly lower than this ideal figure.',
    };
  },
  content: {
    formula: ['Gear ratio = driven teeth ÷ driver teeth', 'Output rpm = input rpm ÷ ratio', 'Output torque = input torque × ratio (ideal)'],
    body: [
      'Two meshing gears move the same number of teeth past the contact point each second, so the one with more teeth turns more slowly. The gear ratio is the driven tooth count divided by the driver tooth count.',
      'A 12-tooth driver turning a 36-tooth gear gives a ratio of 3. An input of 1800 rpm becomes 600 rpm, and 10 N·m becomes 30 N·m, because power (speed times torque) stays the same in an ideal gear pair.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['A 40-tooth driver turns a 16-tooth gear: ratio = 16 ÷ 40 = 0.4. At 900 rpm in, the output is 900 ÷ 0.4 = 2250 rpm, and 20 N·m in becomes 20 × 0.4 = 8 N·m.'] },
    ],
    faq: [
      { q: 'How do I calculate a gear ratio?', a: 'Divide the driven gear teeth by the driver gear teeth. 36 ÷ 12 = 3.' },
      { q: 'What happens to torque when speed drops?', a: 'In an ideal gear pair, torque rises by the same factor speed falls. A ratio of 3 gives one third of the rpm and three times the torque.' },
      { q: 'What is the output of a 40-tooth driver and 16-tooth driven gear at 900 rpm?', a: 'Ratio 0.4, so 2250 rpm and 8 N·m from 20 N·m input.' },
      { q: 'Does this include friction?', a: 'No. Real gears lose a few percent, so measured torque is a little lower.' },
    ],
    sources: [{ label: 'Standard mechanics: gear ratio and torque-speed relation for meshing gears (any machine design text)' }],
  },
  related: ['bike-gear-speed', 'rpm-to-speed', 'torque-horsepower', 'belt-length-two-pulleys'],
  examples: [
    // 36/12 = 3; 1800/3 = 600; 10*3 = 30
    { values: { tin: 12, tout: 36, rpm: 1800, torque: 10 }, expect: { ratio: 3, orpm: 600, otq: 30 }, tolerance: 1e-9 },
    // 16/40 = 0.4; 900/0.4 = 2250; 20*0.4 = 8
    { values: { tin: 40, tout: 16, rpm: 900, torque: 20 }, expect: { ratio: 0.4, orpm: 2250, otq: 8 }, tolerance: 1e-9 },
  ],
});
