import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'carnot-efficiency',
  title: 'Carnot Efficiency Calculator',
  category: 'other',
  description: 'Calculate the maximum Carnot efficiency of a heat engine from hot and cold reservoir temperatures, plus work output, heat rejected and refrigerator COP.',
  keywords: ['carnot efficiency calculator', 'carnot engine', 'maximum heat engine efficiency', 'carnot cycle formula', 'refrigerator cop carnot', 'thermodynamic efficiency'],
  updated: '2026-12-06',
  inputs: [
    { id: 'th', label: 'Hot reservoir temperature', type: 'number', unit: 'temperature', units: ['k', 'c', 'f'], defaultUnit: 'k', default: 500, info: 'Temperature of the heat source. It must be above absolute zero and above the cold side.' },
    { id: 'tc', label: 'Cold reservoir temperature', type: 'number', unit: 'temperature', units: ['k', 'c', 'f'], defaultUnit: 'k', default: 300, info: 'Temperature of the heat sink, such as the surroundings.' },
    { id: 'q', label: 'Heat input (optional)', type: 'number', suffix: 'J', default: 1000, min: 0, step: 100, optional: true, info: 'Heat taken from the hot reservoir. Leave blank to skip the energy split.' },
  ],
  outputs: [
    { id: 'eta', label: 'Carnot efficiency', format: 'percent', precision: 1, primary: true, info: '1 − Tc ÷ Th with temperatures in kelvin. No heat engine between these temperatures can do better.' },
    { id: 'work', label: 'Work output', suffix: 'J', precision: 1, info: 'Efficiency times heat input.' },
    { id: 'rejected', label: 'Heat rejected', suffix: 'J', precision: 1, info: 'Heat input minus work output.' },
    { id: 'cop', label: 'Refrigerator COP (Carnot)', precision: 2, info: 'Tc ÷ (Th − Tc): the best possible cooling per unit of work between the same temperatures.' },
  ],
  compute: (v) => {
    const thc = num(v.th), tcc = num(v.tc), q = num(v.q);
    if (thc === null || tcc === null) return { eta: null };
    const th = thc + 273.15, tc = tcc + 273.15;
    if (tc <= 0 || th <= 0) return { eta: null, error: 'Temperatures must be above absolute zero (0 K).' };
    if (tc >= th) return { eta: null, error: 'The cold reservoir must be cooler than the hot reservoir.' };
    if (q !== null && q < 0) return { eta: null, error: 'Heat input cannot be negative.' };
    const eta = 1 - tc / th;
    const work = q === null ? null : eta * q;
    return {
      eta,
      work,
      rejected: q === null ? null : q - (work as number),
      cop: tc / (th - tc),
      note: 'This is a theoretical upper limit for a reversible engine. Real engines are well below it.',
      chart: {
        type: 'bar',
        title: 'Efficiency at other hot temperatures (%)',
        categories: [0.8, 1, 1.25, 1.5, 2].map((k) => `${(th * k).toFixed(0)} K`),
        series: [{ name: 'Efficiency', values: [0.8, 1, 1.25, 1.5, 2].map((k) => (th * k > tc ? 100 * (1 - tc / (th * k)) : 0)) }],
        highlight: 1,
        format: { format: 'number' },
      },
      steps: [
        `Th = ${th.toFixed(2)} K, Tc = ${tc.toFixed(2)} K`,
        `η = 1 − ${tc.toFixed(2)} ÷ ${th.toFixed(2)} = ${(eta * 100).toFixed(2)}%`,
        `COP = ${tc.toFixed(2)} ÷ (${th.toFixed(2)} − ${tc.toFixed(2)}) = ${(tc / (th - tc)).toFixed(2)}`,
      ],
    };
  },
  content: {
    formula: ['η = 1 − Tc ÷ Th (temperatures in kelvin)', 'Work = η × Q_in, heat rejected = Q_in − Work', 'Refrigerator COP = Tc ÷ (Th − Tc)'],
    body: [
      'The Carnot efficiency is the highest fraction of heat that any engine working between a hot and a cold reservoir can turn into work. It depends only on the two temperatures, which must be absolute (kelvin).',
      'Enter the hot and cold temperatures in kelvin, Celsius or Fahrenheit. With an optional heat input, the calculator splits it into work and rejected heat. It also gives the best possible coefficient of performance for a refrigerator between the same temperatures.',
      'Real engines fall well short of this limit because of friction, heat leaks and irreversibility. The limit shows why a bigger temperature gap means a more efficient engine.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Hot side 500 K, cold side 300 K: η = 1 − 300 ÷ 500 = 0.40, or 40%. With 1,000 J of heat in, the work is 400 J and 600 J is rejected. The Carnot refrigerator COP is 300 ÷ 200 = 1.5.'] },
    ],
    faq: [
      { q: 'What is the Carnot efficiency formula?', a: 'η = 1 − Tc ÷ Th, with both temperatures in kelvin.' },
      { q: 'What is the Carnot efficiency for 500 K and 300 K?', a: '40%. A 1,000 J heat input gives at most 400 J of work.' },
      { q: 'Why must I use kelvin?', a: 'The ratio of temperatures only makes sense on an absolute scale. This calculator converts °C and °F for you.' },
      { q: 'Can a real engine reach the Carnot limit?', a: 'No. It is an upper bound for a reversible engine. Real engines have losses.' },
    ],
    sources: [
      { label: 'Carnot, S. (1824). Réflexions sur la puissance motrice du feu' },
    ],
  },
  related: ['specific-heat-energy', 'ideal-gas-law', 'stefan-boltzmann-radiation'],
  examples: [
    // 1 − 300/500 = 0.4; W = 400; rejected = 600; COP = 300/200 = 1.5
    { values: { th: 226.85, tc: 26.85, q: 1000 }, expect: { eta: 0.4, work: 400, rejected: 600, cop: 1.5 }, tolerance: 1e-9 },
    // 1 − 300/400 = 0.25; W = 250; COP = 3
    { values: { th: 126.85, tc: 26.85, q: 1000 }, expect: { eta: 0.25, work: 250, rejected: 750, cop: 3 }, tolerance: 1e-9 },
  ],
});
