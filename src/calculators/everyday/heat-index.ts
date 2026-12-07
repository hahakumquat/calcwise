import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 1) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

/** NWS heat index (°F): Steadman simple formula, Rothfusz regression at 80 °F and above, with NWS adjustments. */
function heatIndexF(T: number, R: number): number {
  const simple = 0.5 * (T + 61 + (T - 68) * 1.2 + R * 0.094);
  const avg = (simple + T) / 2;
  if (avg < 80) return avg;
  let hi = -42.379 + 2.04901523 * T + 10.14333127 * R - 0.22475541 * T * R - 6.83783e-3 * T * T
    - 5.481717e-2 * R * R + 1.22874e-3 * T * T * R + 8.5282e-4 * T * R * R - 1.99e-6 * T * T * R * R;
  if (R < 13 && T >= 80 && T <= 112) hi -= ((13 - R) / 4) * Math.sqrt((17 - Math.abs(T - 95)) / 17);
  else if (R > 85 && T >= 80 && T <= 87) hi += ((R - 85) / 10) * ((87 - T) / 5);
  return hi;
}

export default defineCalculator({
  slug: 'heat-index',
  title: 'Heat Index Calculator',
  category: 'everyday',
  description: 'Find the “feels like” heat index from air temperature and relative humidity using the US National Weather Service formula, in °F or °C.',
  keywords: ['heat index calculator', 'feels like temperature', 'apparent temperature calculator', 'humidity and temperature calculator', 'nws heat index'],
  updated: '2026-12-06',
  inputs: [
    { id: 't', label: 'Air temperature', type: 'number', default: 90, min: -40, max: 140, step: 1, info: 'Shade air temperature in the unit chosen below.' },
    { id: 'u', label: 'Unit', type: 'select', default: 'f', options: [{ value: 'f', label: '°F' }, { value: 'c', label: '°C' }], info: 'The formula works in °F; °C input is converted for you.' },
    { id: 'rh', label: 'Relative humidity', type: 'number', default: 60, min: 0, max: 100, step: 1, suffix: '%', info: 'Relative humidity from 0 to 100 percent.' },
  ],
  outputs: [
    { id: 'hi', label: 'Heat index (feels like)', format: 'number', precision: 1, primary: true, info: 'The apparent temperature in your chosen unit.' },
    { id: 'hif', label: 'Heat index in °F', format: 'number', precision: 1, suffix: ' °F', info: 'The same result shown in Fahrenheit.' },
    { id: 'hic', label: 'Heat index in °C', format: 'number', precision: 1, suffix: ' °C', info: 'The same result shown in Celsius.' },
  ],
  compute: (x) => {
    const t = num(x.t), rh = num(x.rh);
    if (t === null || rh === null) return { hi: null };
    if (rh < 0 || rh > 100) return { hi: null, error: 'Humidity must be between 0 and 100%.' };
    const c = String(x.u) === 'c';
    const T = c ? (t * 9) / 5 + 32 : t;
    const hif = heatIndexF(T, rh);
    const hic = ((hif - 32) * 5) / 9;
    const rhs = [20, 40, 60, 80, 100];
    return {
      hi: c ? hic : hif, hif, hic,
      chart: {
        type: 'bar' as const,
        title: `Heat index at ${fmt(c ? t : T, 0)} ${c ? '°C' : '°F'} by humidity`,
        categories: rhs.map((r) => `${r}%`),
        format: { format: 'number' as const, suffix: c ? ' °C' : ' °F' },
        series: [{ name: 'Heat index', values: rhs.map((r) => { const f = heatIndexF(T, r); return c ? ((f - 32) * 5) / 9 : f; }) }],
      },
      steps: [`Air ${fmt(T)} °F at ${fmt(rh, 0)}% humidity`, `NWS formula → ${fmt(hif)} °F = ${fmt(hic)} °C`],
      note: T < 80 ? 'Below about 80 °F the heat index is close to the air temperature.' : 'Informational weather index only. It assumes shade and light wind; direct sun can add up to 15 °F.',
    };
  },
  content: {
    formula: ['Rothfusz regression (T in °F, RH in %): HI = −42.379 + 2.04901523·T + 10.14333127·RH − 0.22475541·T·RH − 6.83783×10⁻³·T² − 5.481717×10⁻²·RH² + 1.22874×10⁻³·T²·RH + 8.5282×10⁻⁴·T·RH² − 1.99×10⁻⁶·T²·RH².', 'Below 80 °F the simpler Steadman formula is used, and the NWS adjusts for very dry and very humid air.'],
    body: [
      'The heat index combines air temperature and humidity into one “feels like” number. When the air is humid, sweat evaporates more slowly, so the same temperature feels hotter.',
      'The formula is a fit to a model of human comfort, so treat it as a rough guide. It is a weather index, not medical advice. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is the heat index at 90 °F and 60% humidity?', a: 'About 99.7 °F (37.6 °C).' },
      { q: 'Why does humidity make it feel hotter?', a: 'High humidity slows the evaporation of sweat, which is how the body cools down, so the temperature feels higher.' },
      { q: 'Does the heat index work below 80 °F?', a: 'It is designed for warm weather. Below about 80 °F the result stays close to the air temperature.' },
      { q: 'Is this the same as wind chill?', a: 'No. Wind chill is the cold-weather equivalent and depends on wind, not humidity.' },
    ],
    sources: [{ label: 'US National Weather Service, The Heat Index Equation', url: 'https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml' }],
  },
  related: ['wind-chill', 'dew-point', 'ride-surge-fare'],
  examples: [
    // python: Rothfusz at 90 F, 60% = 99.6777
    { values: { t: 90, u: 'f', rh: 60 }, expect: { hif: 99.6777, hic: 37.5987 }, tolerance: 1e-3 },
    // 100 F, 10%: 94.7526 minus ((13-10)/4)*sqrt((17-5)/17) = 94.1225
    { values: { t: 100, u: 'f', rh: 10 }, expect: { hif: 94.1225 }, tolerance: 1e-3 },
    // 85 F, 90%: 101.5808 + 0.5*0.4 = 101.7808
    { values: { t: 85, u: 'f', rh: 90 }, expect: { hif: 101.7808 }, tolerance: 1e-3 },
  ],
});
