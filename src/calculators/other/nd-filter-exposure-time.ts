import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
const CHART_STOPS = [3, 6, 10, 13, 16];

function shutterText(t: number): string {
  if (t >= 60) {
    const m = Math.floor(t / 60);
    const s = Math.round(t - m * 60);
    return m >= 1 && s === 60 ? `${m + 1} min` : `${m} min ${s} s`;
  }
  if (t >= 0.3) return `${fmt(t, t < 10 ? 2 : 1)} s`;
  return `1/${fmt(1 / t, 0)} s`;
}

export default defineCalculator({
  slug: 'nd-filter-exposure-time',
  title: 'ND Filter Exposure Time Calculator',
  category: 'other',
  description: 'Find the long exposure shutter speed to use with an ND filter. Enter your metered shutter speed and the filter strength in stops to get the new exposure time.',
  metaDescription: 'Calculate the new shutter speed with an ND filter from your metered exposure and filter stops (ND8, ND64, ND1000). Free long exposure calculator.',
  keywords: ['ND filter calculator', 'long exposure calculator', 'ND1000 exposure time', 'neutral density filter stops', 'ND64 shutter speed', 'ND filter exposure'],
  updated: '2026-12-02',
  popular: false,
  inputs: [
    { id: 'denom', label: 'Metered shutter speed (1/x s)', type: 'number', prefix: '1/', suffix: 's', default: 125, min: 1, step: 1, info: 'The shutter speed you meter without the filter, entered as the number under the 1. For 1/125 s enter 125.' },
    { id: 'stops', label: 'ND filter strength', type: 'select', default: '10', options: [
      { value: '1', label: 'ND2 (1 stop)' },
      { value: '2', label: 'ND4 (2 stops)' },
      { value: '3', label: 'ND8 (3 stops)' },
      { value: '4', label: 'ND16 (4 stops)' },
      { value: '6', label: 'ND64 (6 stops)' },
      { value: '10', label: 'ND1000 (10 stops)' },
      { value: '13', label: 'ND8000 (13 stops)' },
      { value: '16', label: 'ND65000 (16 stops)' },
    ], info: 'Each stop halves the light. Filter names use the light factor, so ND64 cuts light to 1/64, which is 6 stops.' },
  ],
  outputs: [
    { id: 'seconds', label: 'New exposure time', format: 'number', precision: 3, suffix: 's', primary: true, info: 'Metered shutter time multiplied by 2 to the power of the filter stops.' },
    { id: 'readable', label: 'Set on camera', format: 'text', info: 'The same time written the way a camera shows it.' },
    { id: 'factor', label: 'Light reduction factor', format: 'integer', suffix: '×', info: 'How many times less light reaches the sensor: 2 to the power of the stops.' },
    { id: 'density', label: 'Optical density', format: 'number', precision: 2, info: 'Stops × 0.301. Density 3.0 is a nominal ND1000, which is about 9.97 stops.' },
  ],
  compute: (v) => {
    const d = num(v.denom);
    const st = Number(v.stops);
    if (d === null || !Number.isFinite(st)) return { seconds: null };
    if (d <= 0) return { seconds: null, error: 'Enter the number under the 1 in your metered shutter speed, above 0.' };
    const t0 = 1 / d;
    const factor = 2 ** st;
    const t = t0 * factor;
    const long = t > 30;
    return {
      seconds: t,
      readable: shutterText(t),
      factor,
      density: st * Math.log10(2),
      tone: 'ok',
      badge: shutterText(t),
      note: `A metered 1/${fmt(d, 0)} s through a ${fmt(st, 0)}-stop filter becomes ${shutterText(t)}.${long ? ' Past 30 seconds most cameras need Bulb mode and a remote or timer.' : ''}`,
      chart: {
        type: 'bar' as const,
        title: `Exposure time from 1/${fmt(d, 0)} s at other filter strengths`,
        categories: CHART_STOPS.map((s) => `${s} stops`),
        series: [{ name: 'Exposure time', values: CHART_STOPS.map((s) => t0 * 2 ** s) }],
        format: { suffix: 's', format: 'number' as const },
      },
      steps: [
        `Metered time = 1 ÷ ${fmt(d, 0)} = ${fmt(t0, 5)} s`,
        `Light factor = 2^${fmt(st, 0)} = ${fmt(factor, 0)}`,
        `New time = ${fmt(t0, 5)} × ${fmt(factor, 0)} = ${fmt(t, 3)} s (${shutterText(t)})`,
      ],
    };
  },
  content: {
    formula: ['New time = metered time × 2^stops', 'Light factor = 2^stops', 'Optical density = stops × log10(2) ≈ stops × 0.301'],
    body: [
      'A neutral density (ND) filter cuts light evenly across colours so you can use a slower shutter speed in bright conditions, for silky water or moving clouds. Each stop of filter halves the light, so every stop doubles the exposure time you need to keep the same brightness.',
      'Example: you meter 1/125 s with no filter and fit a 10-stop ND1000. The factor is 2^10 = 1,024, so the new time is 1,024 ÷ 125 = 8.192 seconds. A 6-stop ND64 with a metered 1/60 s gives 64 ÷ 60 = 1.07 seconds.',
      'Filter names are nominal. A true ND1000 is 10 stops in everyday use, although a density of 3.0 is 9.97 stops, and real filters also vary slightly and can add a colour cast. Meter with the filter on if you can, or bracket a little. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How do I calculate exposure time with an ND filter?', a: 'Multiply your unfiltered shutter time by 2 raised to the filter stops. 1/125 s with a 10-stop filter is 1,024 ÷ 125 = 8.19 s.' },
      { q: 'How many stops is ND1000?', a: 'About 10 stops, since 2^10 = 1,024. Strictly, density 3.0 is 9.97 stops, but 10 is the working figure.' },
      { q: 'What does ND64 mean?', a: 'It lets through 1/64 of the light, which is 6 stops. Metered 1/60 s becomes 64 ÷ 60 ≈ 1.07 s.' },
      { q: 'What if the time is longer than 30 seconds?', a: 'Most cameras stop at 30 seconds, so switch to Bulb mode with a remote release or interval timer and time it yourself.' },
      { q: 'Does the aperture or ISO change this?', a: 'No. Meter at the aperture and ISO you will shoot with, then apply the filter stops. Changing either afterwards needs its own adjustment.' },
    ],
    sources: [
      { label: 'Wikipedia: Neutral-density filter', url: 'https://en.wikipedia.org/wiki/Neutral-density_filter' },
      { label: 'Wikipedia: Exposure value', url: 'https://en.wikipedia.org/wiki/Exposure_value' },
    ],
  },
  related: ['exposure-value', 'hyperfocal-distance', 'print-size-from-pixels', 'snooze-button-time'],
  examples: [
    // 2^10 = 1024; 1024/125 = 8.192 s; density 10*0.30103 = 3.0103
    { values: { denom: 125, stops: '10' }, expect: { seconds: 8.192, readable: '8.19 s', factor: 1024, density: 3.0103 }, tolerance: 1e-4 },
    // 2^6 = 64; 64/60 = 1.066667 s; density 6*0.30103 = 1.80618
    { values: { denom: 60, stops: '6' }, expect: { seconds: 1.0666667, readable: '1.07 s', factor: 64, density: 1.80618 }, tolerance: 1e-4 },
    // 2^3 = 8; 8/500 = 0.016 s = 1/62.5 -> "1/63 s"
    { values: { denom: 500, stops: '3' }, expect: { seconds: 0.016, readable: '1/63 s', factor: 8, density: 0.90309 }, tolerance: 1e-4 },
  ],
});
