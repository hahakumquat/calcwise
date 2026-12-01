import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 1) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

const RSI = 0.13; // m²·K/W, interior surface film resistance (ISO 6946)
const toC = (f: number) => ((f - 32) * 5) / 9;
const toF = (c: number) => (c * 9) / 5 + 32;
// Saturation vapour pressure in hPa (Magnus formula, Sonntag constants)
const es = (c: number) => 6.112 * Math.exp((17.62 * c) / (243.12 + c));

const GLASS: Record<string, { u: number; label: string }> = {
  single: { u: 5.8, label: 'single pane' },
  double: { u: 2.8, label: 'standard double pane' },
  lowe: { u: 1.6, label: 'double pane, low-e' },
  triple: { u: 0.9, label: 'triple pane' },
};

export default defineCalculator({
  slug: 'window-condensation-humidity-limit',
  title: 'Window Condensation Humidity Limit Calculator',
  category: 'everyday',
  description: 'Find the indoor humidity at which your windows start to fog or frost in winter, from outdoor temperature, indoor temperature and glass type.',
  keywords: ['what humidity causes window condensation', 'indoor humidity winter windows', 'window condensation humidity', 'how humid can my house be in winter', 'humidity to stop windows fogging'],
  updated: '2026-12-01',
  inputs: [
    { id: 'indoor', label: 'Indoor temperature', type: 'number', suffix: '°F', default: 68, min: 50, max: 85, step: 1, info: 'Your thermostat setting.' },
    { id: 'outdoor', label: 'Outdoor temperature', type: 'number', suffix: '°F', default: 14, min: -40, max: 60, step: 1, info: 'The cold temperature you are planning for.' },
    {
      id: 'glass', label: 'Window type', type: 'select', default: 'double',
      options: [
        { value: 'single', label: 'Single pane (U 5.8)' },
        { value: 'double', label: 'Standard double pane (U 2.8)' },
        { value: 'lowe', label: 'Double pane, low-e (U 1.6)' },
        { value: 'triple', label: 'Triple pane (U 0.9)' },
      ],
      info: 'U is heat loss in W/m²K for the whole window. These are typical values; check your window label if you have it.',
    },
    { id: 'rh', label: 'Your indoor humidity now', type: 'number', suffix: '%', default: 40, min: 0, max: 100, step: 1, info: 'Optional check: read it from a hygrometer.', optional: true },
  ],
  outputs: [
    { id: 'limit', label: 'Humidity where windows fog', format: 'number', precision: 0, suffix: '%', primary: true, info: 'Relative humidity at which the inside glass surface hits the dew point.' },
    { id: 'surface', label: 'Inside glass temperature', format: 'number', precision: 1, suffix: '°F', info: 'Indoor temperature minus U × 0.13 × the temperature difference.' },
  ],
  compute: (v) => {
    const ti = num(v.indoor), to = num(v.outdoor), rh = num(v.rh);
    const g = GLASS[String(v.glass)];
    if (ti === null || to === null || !g) return { limit: null };
    if (ti < 50 || ti > 85 || to < -40 || to > 60 || to >= ti) return { limit: null, error: 'Enter an indoor temperature from 50 to 85°F, and an outdoor temperature from −40°F that is colder than indoors.' };
    if (rh !== null && (rh < 0 || rh > 100)) return { limit: null, error: 'Enter indoor humidity from 0 to 100%, or leave it blank.' };
    const ci = toC(ti), co = toC(to);
    const dT = ci - co;
    const surfaceC = ci - g.u * RSI * dT;
    const limit = Math.min(100, (100 * es(surfaceC)) / es(ci));
    const surfaceF = toF(surfaceC);
    let tone: 'good' | 'ok' | 'warn' | 'bad' = 'ok';
    let badge = `Fog above ${fmt(limit, 0)}% humidity`;
    if (rh !== null) {
      if (rh > limit) { tone = 'bad'; badge = 'Windows will fog'; }
      else if (rh > limit - 5) { tone = 'warn'; badge = 'Close to fogging'; }
      else { tone = 'good'; badge = 'Below the fogging point'; }
    }
    return {
      limit, surface: surfaceF,
      tone, badge,
      note: `With ${fmt(ti, 0)}°F inside and ${fmt(to, 0)}°F outside, ${g.label} glass sits near ${fmt(surfaceF)}°F on the inside. Above ${fmt(limit, 0)}% humidity, moisture condenses on it.${rh !== null ? ` Your ${fmt(rh, 0)}% is ${rh > limit ? 'over' : 'under'} that.` : ''} Frames and corners are colder than the centre of the glass, so they fog first.`,
      chart: {
        type: 'bar' as const,
        title: 'Fogging humidity by window type (%)',
        categories: Object.values(GLASS).map((x) => x.label),
        series: [{ name: 'Humidity limit', values: Object.values(GLASS).map((x) => Math.min(100, (100 * es(ci - x.u * RSI * dT)) / es(ci))) }],
        format: { format: 'number', precision: 0 },
      },
      steps: [
        `Temperatures in °C: indoor ${fmt(ci, 2)}, outdoor ${fmt(co, 2)}, difference ${fmt(dT, 2)}`,
        `Inside glass: ${fmt(ci, 2)} − ${g.u} × ${RSI} × ${fmt(dT, 2)} = ${fmt(surfaceC, 2)}°C (${fmt(surfaceF, 1)}°F)`,
        `Humidity limit: 100 × saturation pressure at ${fmt(surfaceC, 2)}°C ÷ saturation pressure at ${fmt(ci, 2)}°C = ${fmt(limit, 1)}%`,
      ],
    };
  },
  content: {
    formula: [
      'Glass surface °C = indoor °C − U × 0.13 × (indoor °C − outdoor °C)',
      'Saturation pressure (hPa) = 6.112 × exp(17.62 × T ÷ (243.12 + T))',
      'Humidity limit = 100 × saturation pressure at glass temperature ÷ saturation pressure at indoor temperature',
    ],
    body: [
      'Window glass is the coldest surface in most rooms. When the air touching it can no longer hold its moisture, water condenses on the glass. That happens when the glass is colder than the dew point of the room air.',
      'The calculator estimates the glass temperature from the window U-value and a standard indoor surface film resistance of 0.13 m²K/W (ISO 6946), then finds the humidity at which that temperature is the dew point. It uses the middle of the glass; frames and spacers are colder, so condensation often starts there at a lower humidity.',
      'Better windows allow higher indoor humidity before they fog. If yours fog often, a lower humidifier setting, ventilation or a dehumidifier helps. See the dew point calculator for the underlying math.',
    ],
    faq: [
      { q: 'What humidity makes windows fog in winter?', a: 'At 68°F inside and 14°F outside, standard double pane glass sits near 48.3°F inside. Windows fog above about 49% humidity.' },
      { q: 'How much do better windows help?', a: 'At 70°F inside and 0°F outside, low-e double pane glass sits near 55.4°F and the fogging point is about 60% humidity.' },
      { q: 'Why do frames fog first?', a: 'Frames and glass edges are colder than the centre of the pane. The calculator uses centre-of-glass values, so real fogging can start at a lower humidity.' },
      { q: 'Is this exact?', a: 'No. It assumes still indoor air and typical U-values. Treat it as a guide and watch your own windows.' },
    ],
    sources: [
      { label: 'ISO 6946: Building components, thermal resistance and transmittance', url: 'https://www.iso.org/standard/65708.html' },
      { label: 'NOAA National Weather Service: Dew point', url: 'https://www.weather.gov/arx/why_dewpoint_vs_humidity' },
    ],
  },
  related: ['dew-point', 'humidifier-runtime', 'dehumidifier-cost'],
  examples: [
    // 68F=20C, 14F=-10C, dT 30, U 2.8: surface = 20 - 2.8*0.13*30 = 9.08C; limit = 100*es(9.08)/es(20) = 49.41397
    { values: { indoor: 68, outdoor: 14, glass: 'double', rh: 40 }, expect: { limit: 49.41397194432092, surface: 48.344 }, tolerance: 1e-6 },
    // 70F=21.1111C, 0F=-17.7778C, dT 38.8889, U 1.6: surface 21.1111-0.208*38.8889 = 13.02222C = 55.44F; limit 59.93097
    { values: { indoor: 70, outdoor: 0, glass: 'lowe', rh: 35 }, expect: { limit: 59.930965251214715, surface: 55.44 }, tolerance: 1e-6 },
  ],
});
