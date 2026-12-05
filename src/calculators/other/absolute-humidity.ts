import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 1) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
// Magnus-Bolton saturation vapour pressure (hPa), T in °C
const es = (t: number) => 6.112 * Math.exp((17.67 * t) / (t + 243.5));
const ah = (t: number, rh: number) => (es(t) * (rh / 100) * 216.74) / (273.15 + t);

export default defineCalculator({
  slug: 'absolute-humidity',
  title: 'Absolute Humidity Calculator (g/m³)',
  category: 'other',
  description: 'Convert air temperature and relative humidity into absolute humidity, the grams of water vapor in each cubic metre of air, using the Magnus-Bolton formula.',
  keywords: ['absolute humidity calculator', 'absolute humidity g/m3', 'relative humidity to absolute humidity', 'water vapor density', 'grams of water per cubic metre of air'],
  updated: '2026-12-05',
  inputs: [
    { id: 'temp', label: 'Air temperature', type: 'number', default: 20, min: -40, max: 50, step: 1, suffix: '°C', info: 'Dry-bulb air temperature in °C. The formula is accurate from about -40 to 50 °C.' },
    { id: 'rh', label: 'Relative humidity', type: 'number', default: 50, min: 0, max: 100, step: 1, suffix: '%', info: 'What a hygrometer shows, from 0 to 100 percent.' },
  ],
  outputs: [
    { id: 'ah', label: 'Absolute humidity', format: 'number', precision: 2, suffix: 'g/m³', primary: true, info: 'Grams of water vapor in one cubic metre of air.' },
    { id: 'es', label: 'Saturation vapor pressure', format: 'number', precision: 2, suffix: 'hPa', info: 'The vapor pressure of air at 100% humidity at this temperature.' },
    { id: 'max', label: 'Most the air can hold', format: 'number', precision: 2, suffix: 'g/m³', info: 'Absolute humidity at 100% relative humidity and this temperature.' },
  ],
  compute: (v) => {
    const t = num(v.temp);
    const rh = num(v.rh);
    if (t === null || rh === null) return { ah: null };
    if (t < -40 || t > 50) return { ah: null, error: 'Enter a temperature from -40 to 50 °C.' };
    if (rh < 0 || rh > 100) return { ah: null, error: 'Enter a relative humidity from 0 to 100%.' };
    const e = es(t);
    const a = ah(t, rh);
    const xs = [-10, 0, 10, 20, 30, 40];
    return {
      ah: a, es: e, max: ah(t, 100),
      badge: `${fmt(a)} g/m³`,
      chart: {
        type: 'line' as const,
        title: `Absolute humidity at ${fmt(rh, 0)}% relative humidity`,
        x: xs, xLabel: 'Air temperature (°C)',
        yLabel: 'g/m³',
        series: [{ name: 'Absolute humidity (g/m³)', values: xs.map((x) => ah(x, rh)) }],
      },
      note: 'Warm air holds much more water than cold air, so the same relative humidity means far more water at 30 °C than at 0 °C.',
      steps: [
        `Saturation pressure = 6.112 × exp(17.67 × ${fmt(t, 1)} ÷ (${fmt(t, 1)} + 243.5)) = ${fmt(e, 2)} hPa`,
        `Absolute humidity = ${fmt(e, 2)} × ${fmt(rh / 100, 2)} × 216.74 ÷ (273.15 + ${fmt(t, 1)}) = ${fmt(a, 2)} g/m³`,
      ],
    };
  },
  content: {
    formula: [
      'Saturation pressure (hPa) = 6.112 × exp(17.67 × T ÷ (T + 243.5)), T in °C',
      'Absolute humidity (g/m³) = saturation pressure × (RH ÷ 100) × 216.74 ÷ (273.15 + T)',
    ],
    body: [
      'Relative humidity tells you how full the air is compared with the most it can hold at that temperature. Absolute humidity tells you how much water is actually there: the mass of water vapor in each cubic metre of air.',
      'The calculator uses the Bolton (1980) form of the Magnus formula for saturation vapor pressure, then turns vapor pressure into mass with the gas law for water vapor. It is handy for dry winter air, grow rooms and comparing indoor and outdoor air. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is the absolute humidity at 20 °C and 50% humidity?', a: 'About 8.64 g/m³. Saturation pressure at 20 °C is 23.37 hPa, and 23.37 × 0.5 × 216.74 ÷ 293.15 = 8.64.' },
      { q: 'What is the difference between relative and absolute humidity?', a: 'Relative humidity is a percentage of what the air can hold at its current temperature. Absolute humidity is the real amount of water vapor, in grams per cubic metre.' },
      { q: 'Why does cold air feel dry indoors?', a: 'Air at 0 °C and 100% humidity holds only about 4.85 g/m³. Warm it to 20 °C without adding water and relative humidity falls to around 28%.' },
      { q: 'How accurate is it?', a: 'The Magnus-Bolton formula is accurate to a fraction of a percent between about -30 and 35 °C, and within a couple of percent across the full range.' },
    ],
    sources: [{ label: 'Bolton (1980), The Computation of Equivalent Potential Temperature, Monthly Weather Review 108', url: 'https://doi.org/10.1175/1520-0493(1980)108%3C1046:TCOEPT%3E2.0.CO;2' }],
  },
  related: ['dew-point', 'dehumidifier-cost', 'humidifier-runtime'],
  examples: [
    // es = 23.3695 hPa; AH = 23.3695*0.5*216.74/293.15 = 8.6391
    { values: { temp: 20, rh: 50 }, expect: { ah: 8.6391, es: 23.3695, max: 17.2782 }, tolerance: 1e-3 },
    { values: { temp: 0, rh: 100 }, expect: { ah: 4.8498, es: 6.112 }, tolerance: 1e-3 },
    { values: { temp: 30, rh: 60 }, expect: { ah: 18.2125 }, tolerance: 1e-3 },
  ],
});
