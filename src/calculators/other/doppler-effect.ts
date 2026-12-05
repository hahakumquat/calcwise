import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'doppler-effect',
  title: 'Doppler Effect Calculator (Observed Frequency)',
  category: 'other',
  description: 'Find the frequency you hear when a sound source or listener is moving, from the source frequency, wave speed and both speeds, with a chart of pitch.',
  keywords: ['doppler effect calculator', 'observed frequency calculator', 'doppler shift calculator', 'siren pitch calculator', 'frequency shift moving source'],
  updated: '2026-12-05',
  inputs: [
    { id: 'f', label: 'Source frequency', type: 'number', default: 440, min: 0.001, max: 1000000, step: 1, suffix: 'Hz', info: 'The pitch the source makes when it is standing still.' },
    { id: 'c', label: 'Wave speed', type: 'number', default: 343, min: 1, max: 1000000, step: 1, suffix: 'm/s', info: 'Sound in air at 20 °C travels at about 343 m/s.' },
    { id: 'vs', label: 'Source speed toward the listener', type: 'number', default: 30, min: -100000, max: 100000, step: 1, suffix: 'm/s', info: 'Use a negative number when the source is moving away.' },
    { id: 'vo', label: 'Listener speed toward the source', type: 'number', default: 0, min: -100000, max: 100000, step: 1, suffix: 'm/s', info: 'Use a negative number when the listener is moving away.' },
  ],
  outputs: [
    { id: 'obs', label: 'Observed frequency', format: 'number', precision: 2, suffix: 'Hz', primary: true, info: 'The pitch the listener actually hears.' },
    { id: 'shift', label: 'Frequency shift', format: 'number', precision: 2, suffix: 'Hz', info: 'Observed minus source frequency. Positive means a higher pitch.' },
    { id: 'ratio', label: 'Pitch ratio', format: 'number', precision: 4, suffix: '×', info: 'Observed frequency divided by source frequency.' },
  ],
  compute: (v) => {
    const f = num(v.f);
    const c = num(v.c);
    const vs = num(v.vs);
    const vo = num(v.vo);
    if (f === null || c === null || vs === null || vo === null) return { obs: null };
    if (f <= 0) return { obs: null, error: 'Enter a source frequency above zero.' };
    if (c <= 0) return { obs: null, error: 'Enter a wave speed above zero.' };
    if (vs >= c) return { obs: null, error: 'The source is at or above the wave speed, so this formula does not apply (it would be a shock wave).' };
    if (vo <= -c) return { obs: null, error: 'The listener is moving away at or above the wave speed, so the waves never catch up.' };
    const obs = (f * (c + vo)) / (c - vs);
    const ratio = obs / f;
    const xs: number[] = [];
    const ys: number[] = [];
    const top = Math.min(c * 0.9, Math.max(Math.abs(vs) * 2, c * 0.3));
    for (let k = -4; k <= 4; k++) {
      const s = Math.round(((top * k) / 4) * 100) / 100;
      xs.push(s);
      ys.push((f * (c + vo)) / (c - s));
    }
    return {
      obs, shift: obs - f, ratio,
      badge: `${fmt(obs)} Hz`,
      chart: {
        type: 'line' as const,
        title: 'Observed frequency by source speed',
        x: xs, xLabel: 'Source speed toward listener (m/s)',
        yLabel: 'Observed frequency (Hz)',
        series: [{ name: 'Observed frequency', values: ys }],
      },
      note: obs > f ? 'The source and listener are closing in on each other, so each wave crest arrives sooner and the pitch rises.' : obs < f ? 'They are moving apart, so each crest has further to travel and the pitch drops.' : 'There is no net closing speed, so the pitch is unchanged.',
      steps: [
        `f' = f × (c + vo) ÷ (c − vs)`,
        `f' = ${fmt(f)} × (${fmt(c)} + ${fmt(vo)}) ÷ (${fmt(c)} − ${fmt(vs)})`,
        `f' = ${fmt(obs)} Hz`,
      ],
    };
  },
  content: {
    formula: [
      "f' = f × (c + vo) ÷ (c − vs)",
      'vs: source speed toward the listener, vo: listener speed toward the source, c: wave speed',
    ],
    body: [
      'The Doppler effect is the change in pitch you hear when a source and a listener move relative to each other. An ambulance siren sounds higher as it comes at you and lower as it drives away, even though the siren itself never changes.',
      'This calculator uses the classic formula for waves in a still medium such as air. Enter speeds as positive when moving toward the other party and negative when moving away. It applies while the source stays slower than the wave speed. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What pitch do you hear from a 440 Hz source approaching at 30 m/s?', a: "With c = 343 m/s and a stationary listener, f' = 440 × 343 ÷ (343 − 30) = 482.17 Hz, about 42 Hz higher." },
      { q: 'What if the listener moves toward a stationary source at 20 m/s?', a: "f' = 440 × (343 + 20) ÷ 343 = 465.66 Hz. A moving listener and a moving source give slightly different shifts at the same speed." },
      { q: 'What if both are moving toward each other?', a: "With a 30 m/s source and a 20 m/s listener, f' = 440 × 363 ÷ 313 = 510.29 Hz." },
      { q: 'Why is the shift different when the source moves away?', a: "A source receding at 30 m/s gives f' = 440 × 343 ÷ (343 + 30) = 404.61 Hz, a drop of 35.39 Hz. The rise and fall are not symmetric because the formula divides by c − vs." },
    ],
    sources: [{ label: 'Wikipedia, Doppler effect', url: 'https://en.wikipedia.org/wiki/Doppler_effect' }],
  },
  related: ['frequency-wavelength', 'sound-delay-distance', 'decibel-sum'],
  examples: [
    // 440*343/313 = 482.1725
    { values: { f: 440, c: 343, vs: 30, vo: 0 }, expect: { obs: 482.1725 }, tolerance: 1e-3 },
    // 440*363/343 = 465.6560
    { values: { f: 440, c: 343, vs: 0, vo: 20 }, expect: { obs: 465.656 }, tolerance: 1e-3 },
    // 440*363/313 = 510.2875
    { values: { f: 440, c: 343, vs: 30, vo: 20 }, expect: { obs: 510.2875 }, tolerance: 1e-3 },
    // 440*343/373 = 404.6113
    { values: { f: 440, c: 343, vs: -30, vo: 0 }, expect: { obs: 404.6113 }, tolerance: 1e-3 },
  ],
});
