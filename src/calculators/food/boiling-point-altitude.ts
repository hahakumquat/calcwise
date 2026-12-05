import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const FT_PER_M = 3.280839895;
const fmt = (n: number, d = 1) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const boilF = (ft: number) => 212 - ft / 500;
const toC = (f: number) => ((f - 32) * 5) / 9;

export default defineCalculator({
  slug: 'boiling-point-altitude',
  title: 'Boiling Point of Water by Altitude Calculator',
  category: 'food',
  description: 'Estimate the boiling point of water at your altitude in °F and °C, using the USDA rule of thumb of about 1 °F lower for every 500 feet you climb.',
  keywords: ['boiling point at altitude', 'boiling point of water by altitude', 'high altitude cooking', 'water boiling temperature elevation', 'altitude boiling point calculator'],
  updated: '2026-12-05',
  inputs: [
    { id: 'alt', label: 'Altitude', type: 'number', default: 5280, min: 0, max: 15000, step: 100, info: 'Height above sea level. Denver is about 5,280 ft (1,609 m). Use the unit switch below for metres.' },
    { id: 'unit', label: 'Altitude unit', type: 'select', segmented: true, default: 'ft', info: 'Pick feet or metres for the altitude you entered.', options: [{ value: 'ft', label: 'Feet' }, { value: 'm', label: 'Metres' }] },
  ],
  outputs: [
    { id: 'boilF', label: 'Boiling point (°F)', format: 'number', precision: 1, suffix: '°F', primary: true, info: '212 °F minus the altitude in feet divided by 500.' },
    { id: 'boilC', label: 'Boiling point (°C)', format: 'number', precision: 1, suffix: '°C', info: 'The same temperature converted to Celsius.' },
    { id: 'drop', label: 'Lower than at sea level', format: 'number', precision: 1, suffix: '°F', info: 'How many °F cooler boiling water is here than at sea level (212 °F).' },
  ],
  compute: (v) => {
    const a = num(v.alt);
    if (a === null) return { boilF: null };
    const metric = v.unit === 'm';
    const ft = metric ? a * FT_PER_M : a;
    if (a < 0 || ft > 15000) {
      return { boilF: null, error: metric ? 'Enter an altitude from 0 to 4,500 metres.' : 'Enter an altitude from 0 to 15,000 feet.' };
    }
    const f = boilF(ft);
    const xs = [0, 2000, 4000, 6000, 8000, 10000, 12000, 14000];
    return {
      boilF: f, boilC: toC(f), drop: 212 - f,
      badge: `${fmt(toC(f))} °C`,
      chart: {
        type: 'line' as const,
        title: 'Boiling point of water by altitude',
        x: xs, xLabel: 'Altitude (ft)',
        yLabel: '°F',
        series: [{ name: 'Boiling point (°F)', values: xs.map(boilF) }],
      },
      note: 'A rule of thumb. Weather and air pressure move the real value by a degree or so. Above about 3,000 ft, cooking times for boiled food run longer.',
      steps: [
        metric ? `Altitude ${fmt(a, 0)} m = ${fmt(ft, 0)} ft` : `Altitude ${fmt(ft, 0)} ft`,
        `Boiling point = 212 − ${fmt(ft, 0)} ÷ 500 = ${fmt(f, 2)} °F`,
        `In Celsius: (${fmt(f, 2)} − 32) × 5/9 = ${fmt(toC(f), 2)} °C`,
      ],
    };
  },
  content: {
    formula: [
      'Boiling point (°F) = 212 − altitude in feet ÷ 500',
      'Boiling point (°C) = (°F − 32) × 5/9',
    ],
    body: [
      'Water boils when its vapor pressure matches the air pressure around it. Higher up there is less air pressure, so water boils at a lower temperature. A common rule of thumb, used in USDA high altitude cooking guidance, is that the boiling point drops about 1 °F for every 500 feet of elevation.',
      'Cooler boiling water cooks food more slowly, which is why pasta, beans and eggs take longer in the mountains. The rule is an approximation, and daily weather changes the real boiling point slightly. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is the boiling point of water at 5,280 feet?', a: 'About 201.4 °F (94.1 °C): 212 − 5,280 ÷ 500 = 201.44 °F. That is the altitude of Denver.' },
      { q: 'Why does water boil at a lower temperature at altitude?', a: 'Air pressure falls as you climb. Water boils once its vapor pressure equals the surrounding pressure, so with less air pressure it boils sooner, at a lower temperature.' },
      { q: 'Does it work in metres?', a: 'Yes. Choose metres and the calculator converts to feet first. At 1,000 m (3,281 ft) water boils at about 205.4 °F, or 96.3 °C.' },
      { q: 'How accurate is this?', a: 'It is a rule of thumb, accurate to roughly a degree up to a few thousand feet. Weather systems shift boiling points slightly, so treat it as an estimate.' },
    ],
    sources: [{ label: 'USDA, High Altitude Cooking and Food Safety', url: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/high-altitude-cooking-and-food-safety' }],
  },
  related: ['pressure-cooker-time', 'oven-temperature', 'rice-water-ratio'],
  examples: [
    // 212 - 5280/500 = 201.44 F; (201.44-32)*5/9 = 94.133 C
    { values: { alt: 5280, unit: 'ft' }, expect: { boilF: 201.44, boilC: 94.1333, drop: 10.56 }, tolerance: 1e-3 },
    { values: { alt: 0, unit: 'ft' }, expect: { boilF: 212, boilC: 100, drop: 0 }, tolerance: 1e-9 },
    // 1000 m = 3280.84 ft; 212 - 6.5617 = 205.4383 F = 96.3546 C
    { values: { alt: 1000, unit: 'm' }, expect: { boilF: 205.4383, boilC: 96.3546 }, tolerance: 1e-3 },
  ],
});
