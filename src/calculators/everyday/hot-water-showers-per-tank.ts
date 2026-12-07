import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'hot-water-showers-per-tank',
  title: 'Showers Per Water Heater Tank Calculator',
  category: 'everyday',
  description: 'Estimate how many showers a water heater tank gives before the hot water runs out, from tank size, usable share, shower flow, length and hot water share.',
  keywords: ['how many showers from a 50 gallon water heater', 'showers per tank of hot water', 'water heater capacity showers', 'how long does hot water last', 'hot water for guests'],
  updated: '2026-12-01',
  inputs: [
    { id: 'tank', label: 'Tank size', type: 'number', suffix: 'gal', default: 50, min: 1, step: 5, info: 'Tank capacity in US gallons, from the label on the water heater.' },
    { id: 'share', label: 'Usable share of tank', type: 'number', suffix: '%', default: 70, min: 1, max: 100, step: 5, info: 'Cold water flowing in mixes with the hot, so only part of the tank is truly hot. 70% is a rough default; it varies with the heater.' },
    { id: 'flow', label: 'Shower flow', type: 'number', suffix: 'gpm', default: 2.1, min: 0.1, step: 0.1, info: 'Gallons per minute of your showerhead. Many are limited to 2.5 gpm; low-flow heads are lower. Check the head or time a bucket.' },
    { id: 'minutes', label: 'Minutes per shower', type: 'number', suffix: 'min', default: 8, min: 0.5, step: 0.5, info: 'Average length of one shower.' },
    { id: 'hotShare', label: 'Hot share of shower water', type: 'number', suffix: '%', default: 60, min: 1, max: 100, step: 5, info: 'The part of shower water that comes from the heater; the rest is cold water mixed in at the tap. 60% is a typical guess.' },
  ],
  outputs: [
    { id: 'showers', label: 'Full showers per tank', format: 'integer', primary: true, info: 'Usable hot water ÷ hot water per shower, rounded down.' },
    { id: 'usable', label: 'Usable hot water', format: 'number', precision: 1, suffix: 'gal', info: 'Tank size × usable share.' },
    { id: 'hotPer', label: 'Hot water per shower', format: 'number', precision: 2, suffix: 'gal', info: 'Flow × minutes × hot share.' },
    { id: 'exact', label: 'Showers, unrounded', format: 'number', precision: 2, info: 'The same figure before rounding down.' },
  ],
  compute: (v) => {
    const T = num(v.tank), S = num(v.share), F = num(v.flow), M = num(v.minutes), H = num(v.hotShare);
    if ([T, S, F, M, H].some((x) => x === null)) return { showers: null };
    if (T! <= 0 || S! <= 0 || F! <= 0 || M! <= 0 || H! <= 0) return { showers: null, error: 'Enter values above 0.' };
    if (S! > 100 || H! > 100) return { showers: null, error: 'Percentages cannot be above 100.' };
    const usable = T! * S! / 100;
    const total = F! * M!;
    const hotPer = total * H! / 100;
    const exact = usable / hotPer;
    const showers = Math.floor(exact + 1e-9);
    const mins = [5, 8, 10, 15];
    return {
      showers,
      usable,
      hotPer,
      exact,
      tone: showers >= 2 ? 'good' : 'warn',
      badge: showers === 1 ? '1 full shower' : `${showers} full showers`,
      chart: {
        type: 'bar',
        title: 'Full showers by shower length',
        categories: mins.map((m) => `${m} min`),
        series: [{ name: 'Showers', values: mins.map((m) => Math.floor(usable / (F! * m * H! / 100) + 1e-9)) }],
        format: { format: 'integer' },
      },
      steps: [
        `Usable hot water = ${fmt(T!)} gal × ${fmt(S!)}% = ${fmt(usable)} gal`,
        `Water per shower = ${fmt(F!)} gpm × ${fmt(M!)} min = ${fmt(total)} gal, of which ${fmt(H!)}% is hot = ${fmt(hotPer)} gal`,
        `Showers = ${fmt(usable)} ÷ ${fmt(hotPer)} = ${fmt(exact)}, rounded down to ${showers}`,
      ],
      note: 'A rough estimate. The thermostat setting, how cold the incoming water is, how fast the heater recovers and the tap mix all change the real answer. Showers taken after a pause get extra hot water as the tank recovers.',
    };
  },
  content: {
    formula: [
      'Usable hot water = tank size × usable share',
      'Hot water per shower = flow (gpm) × minutes × hot share',
      'Showers = usable hot water ÷ hot water per shower, rounded down',
    ],
    body: [
      'A tank does not deliver all its volume hot, because cold water enters as hot water leaves. This calculator takes a usable share of the tank, then divides by the hot water one shower draws. A 50 gallon tank at 70% gives 35 gallons. An 8 minute shower at 2.1 gpm uses 16.8 gallons, and at 60% hot that is 10.08 gallons from the tank, so 35 ÷ 10.08 = 3.47, or 3 full showers.',
      'Usable share and hot share are estimates you can change. A higher thermostat setting means more cold mixed in at the tap, so the same tank goes further. Recovery time, which is how fast the heater reheats, is not included, so a gap between showers gives you more.',
      'To see what hot water costs, try the water heater cost and shower cost calculators. Everything runs in your browser and nothing is saved.',
    ],
    sections: [],
    faq: [
      { q: 'How many showers can I get from a 50 gallon water heater?', a: 'With the defaults (70% usable, 2.1 gpm, 8 minutes, 60% hot), 3 full showers: 35 gallons usable ÷ 10.08 gallons of hot water per shower = 3.47.' },
      { q: 'How much water does one shower use?', a: 'At 2.1 gpm for 8 minutes, 16.8 gallons in total, of which about 10.08 gallons comes from the heater at 60% hot.' },
      { q: 'What does usable share mean?', a: 'Incoming cold water mixes with the hot as you draw from the tank, so only part of its volume stays hot. The default is 70%, a rough guess.' },
      { q: 'Does this include recovery time?', a: 'No. Heaters reheat the tank over time, so waiting between showers gives more hot water than this estimate.' },
    ],
    sources: [{ label: 'U.S. Department of Energy: Sizing a new water heater', url: 'https://www.energy.gov/energysaver/sizing-new-water-heater' }],
  },
  related: ['water-heater-cost', 'shower-cost', 'fish-tank-stocking'],
  examples: [
    // usable 50*0.7 = 35; total 2.1*8 = 16.8; hot 16.8*0.6 = 10.08; 35/10.08 = 3.472222 -> 3
    { values: { tank: 50, share: 70, flow: 2.1, minutes: 8, hotShare: 60 }, expect: { usable: 35, hotPer: 10.08, exact: 3.472222, showers: 3 }, tolerance: 1e-5 },
    // usable 40*0.8 = 32; total 1.5*10 = 15; hot 7.5; 32/7.5 = 4.266667 -> 4
    { values: { tank: 40, share: 80, flow: 1.5, minutes: 10, hotShare: 50 }, expect: { usable: 32, hotPer: 7.5, exact: 4.266667, showers: 4 }, tolerance: 1e-5 },
  ],
});
