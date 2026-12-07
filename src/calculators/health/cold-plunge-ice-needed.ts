import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

const CP = 4.186; // specific heat of water, kJ/kg/C
const LF = 334; // latent heat of fusion of ice, kJ/kg

export default defineCalculator({
  slug: 'cold-plunge-ice-needed',
  title: 'Cold Plunge Ice Needed Calculator',
  category: 'health',
  description: 'Estimate how many kilograms of ice you need to cool a cold plunge tub from its starting water temperature to your target, using simple heat balance.',
  keywords: ['how much ice for a cold plunge', 'ice bath ice calculator', 'cold plunge ice needed', 'ice to cool tub water', 'ice bath temperature calculator'],
  updated: '2026-12-04',
  inputs: [
    { id: 'water', label: 'Water in the tub', type: 'number', suffix: 'L', default: 400, min: 0, step: 10, info: 'Litres of water. Taken as 1 kg per litre.' },
    { id: 'start', label: 'Starting water temperature', type: 'number', suffix: '°C', default: 20, step: 1, info: 'Tap or tub water temperature before adding ice.' },
    { id: 'target', label: 'Target temperature', type: 'number', suffix: '°C', default: 10, min: 0, step: 1, info: 'The temperature you want after the ice has melted. Must be 0 °C or above.' },
  ],
  outputs: [
    { id: 'ice', label: 'Ice needed', format: 'number', precision: 1, suffix: 'kg', primary: true, info: 'Ice at 0 °C that melts fully and leaves the tub at the target temperature.' },
    { id: 'iceLb', label: 'Ice needed in pounds', format: 'number', precision: 1, suffix: 'lb', info: 'Ice kilograms × 2.20462.' },
    { id: 'heat', label: 'Heat to remove from the water', format: 'number', precision: 0, suffix: 'kJ', info: 'Water × 4.186 × (start − target).' },
    { id: 'finalVolume', label: 'Water after the ice melts', format: 'number', precision: 1, suffix: 'L', info: 'Starting water plus the melted ice.' },
  ],
  compute: (v) => {
    const w = num(v.water), s = num(v.start), t = num(v.target);
    if ([w, s, t].some((x) => x === null)) return { ice: null };
    const water = w as number, start = s as number, target = t as number;
    if (water < 0) return { ice: null, error: 'Enter zero or more litres of water.' };
    if (target < 0) return { ice: null, error: 'Target must be 0 °C or above. Ice at 0 °C cannot cool water below freezing.' };
    const note = 'A rough planning figure: it ignores heat from the room and from your body, so plan for extra ice. If you have a heart or health condition, or are unsure about cold water, check with a doctor first.';
    if (target >= start) {
      return {
        ice: 0, iceLb: 0, heat: 0, finalVolume: water,
        tone: 'good',
        badge: 'Already at or below target',
        note: `The water is already at or below ${fmt(target, 0)} °C, so no ice is needed. ${note}`,
        steps: [`Start ${fmt(start, 0)} °C is not above target ${fmt(target, 0)} °C, so ice = 0 kg`],
      };
    }
    const heat = water * CP * (start - target);
    const perKg = LF + CP * target;
    const ice = heat / perKg;
    const iceLb = ice * 2.20462;
    const finalVolume = water + ice;
    const temps = [...new Set([target + 5, target + 2, target, Math.max(0, target - 2), Math.max(0, target - 5)])].filter((x) => x < start).sort((a, b) => b - a);
    return {
      ice, iceLb, heat, finalVolume,
      tone: ice > 100 ? 'bad' : ice > 50 ? 'warn' : ice > 0 ? 'ok' : 'good',
      badge: `About ${fmt(ice, 1)} kg of ice`,
      note,
      chart: {
        type: 'bar' as const,
        title: 'Ice needed for different target temperatures (kg)',
        categories: temps.map((x) => `${fmt(x, 0)} °C`),
        series: [{ name: 'Ice needed', values: temps.map((x) => (water * CP * (start - x)) / (LF + CP * x)) }],
        format: { format: 'number' as const, precision: 1 },
        highlight: temps.indexOf(target),
      },
      steps: [
        `Heat to remove = ${fmt(water, 0)} × 4.186 × (${fmt(start, 0)} − ${fmt(target, 0)}) = ${fmt(heat, 0)} kJ`,
        `Cooling per kg of ice = 334 + 4.186 × ${fmt(target, 0)} = ${fmt(perKg)} kJ`,
        `Ice = ${fmt(heat, 0)} ÷ ${fmt(perKg)} = ${fmt(ice)} kg`,
      ],
    };
  },
  content: {
    formula: [
      'Ice (kg) = water (kg) × 4.186 × (start − target) ÷ (334 + 4.186 × target)',
      '4.186 kJ/kg/°C is the specific heat of water; 334 kJ/kg is the latent heat of melting ice',
      'Ice is assumed to start at 0 °C and melt completely',
    ],
    body: [
      'To cool a tub, the ice has to absorb heat from the water. Each kilogram of ice takes 334 kJ just to melt, then the meltwater warms up to the final temperature and takes a little more heat on the way. This calculator balances that against the heat the tub water gives up as it cools.',
      'It is a heat balance only. It ignores warmth coming in from the room, the tub walls and your body, so real tubs need more ice, especially outdoors or for a long soak. Treat the result as a starting point and add a margin. Everything runs in your browser and nothing is saved.',
      'Cold water can be risky for some people. If you have a heart condition or any health concern, check with a doctor before using a cold plunge.',
    ],
    faq: [
      { q: 'How much ice do I need for a 400 litre cold plunge?', a: 'To go from 20 °C to 10 °C you need about 44.5 kg of ice. The heat to remove is 400 × 4.186 × 10 = 16,744 kJ, and each kg of ice absorbs 334 + 4.186 × 10 = 375.86 kJ.' },
      { q: 'Why is the ice per kilogram 375.86 kJ?', a: 'Melting 1 kg of ice takes 334 kJ, then the meltwater warms from 0 °C to the 10 °C target, which takes 4.186 × 10 = 41.86 kJ more. Together that is 375.86 kJ.' },
      { q: 'Does the melted ice change the water level?', a: 'Yes. In the example, 44.5 kg of ice adds about 44.5 litres, so the tub holds about 444.5 litres once it has melted. Leave some room.' },
      { q: 'Can ice cool water below 0 °C?', a: 'No. Ice at 0 °C cannot take water below freezing, so the calculator asks for a target of 0 °C or above.' },
      { q: 'Why will I probably need more ice than shown?', a: 'The calculation ignores heat from the room, the tub and your body, all of which warm the water while the ice melts. Add a margin, and keep extra ice on hand.' },
    ],
  },
  related: ['party-ice-needed', 'latent-heat-melting', 'water-intake', 'heart-rate-zones', 'calories-burned', 'number-needed-to-treat'],
  examples: [
    // heat = 400 × 4.186 × 10 = 16,744; per kg = 334 + 41.86 = 375.86; ice = 16,744 / 375.86 = 44.5485
    { values: { water: 400, start: 20, target: 10 }, expect: { heat: 16744, ice: 44.5485, finalVolume: 444.5485 }, tolerance: 1e-3 },
    // heat = 200 × 4.186 × 10 = 8,372; per kg = 334 + 33.488 = 367.488; ice = 22.7817
    { values: { water: 200, start: 18, target: 8 }, expect: { ice: 22.7817 }, tolerance: 1e-3 },
    // target at or above start: no ice
    { values: { water: 400, start: 10, target: 12 }, expect: { ice: 0, heat: 0 }, tolerance: 1e-9 },
  ],
});
