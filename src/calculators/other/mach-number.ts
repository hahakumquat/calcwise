import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

// Speed of sound in dry air, m/s, at a temperature in °C
const soundSpeed = (c: number) => 331.3 * Math.sqrt(1 + c / 273.15);

const regime = (m: number) => (m < 0.8 ? 'Subsonic' : m < 1.2 ? 'Transonic' : m < 5 ? 'Supersonic' : 'Hypersonic');

export default defineCalculator({
  slug: 'mach-number',
  title: 'Mach Number Calculator',
  category: 'other',
  description: 'Turn a speed and the air temperature into a Mach number and see whether it is subsonic, transonic, supersonic or hypersonic, with the speed of sound shown.',
  keywords: ['mach number calculator', 'speed of sound calculator', 'what is mach 1', 'km/h to mach', 'mach number at altitude'],
  updated: '2026-12-06',
  inputs: [
    { id: 'speed', label: 'Speed', type: 'number', default: 900, min: 0, max: 100000, step: 10, suffix: 'km/h', info: 'Speed of the object through the air.' },
    { id: 'temp', label: 'Air temperature', type: 'number', default: -50, min: -90, max: 60, step: 1, suffix: '°C', info: 'Cruising altitude air is around -50 °C; a warm day on the ground is about 20 °C.' },
  ],
  outputs: [
    { id: 'mach', label: 'Mach number', format: 'number', precision: 2, primary: true, info: 'Mach = speed ÷ speed of sound in air at that temperature.' },
    { id: 'sound', label: 'Speed of sound', format: 'number', precision: 0, suffix: ' km/h', info: 'a = 331.3 × √(1 + T ÷ 273.15) m/s, dry air.' },
    { id: 'regime', label: 'Regime', format: 'text', info: 'Below 0.8 subsonic, 0.8 to 1.2 transonic, 1.2 to 5 supersonic, above 5 hypersonic.' },
  ],
  compute: (x) => {
    const s = num(x.speed);
    const t = num(x.temp);
    if (s === null || t === null) return { mach: null };
    if (s < 0) return { mach: null, error: 'Enter a speed of 0 or more.' };
    if (t <= -273.15) return { mach: null, error: 'Temperature must be above absolute zero.' };
    const a = soundSpeed(t);
    const ms = s / 3.6;
    const mach = ms / a;
    const top = Math.max(s, 100) * 2;
    const xs: number[] = [];
    const ys: number[] = [];
    for (let k = 0; k <= 6; k++) {
      const v = (top * k) / 6;
      xs.push(Math.round(v));
      ys.push(v / 3.6 / a);
    }
    return {
      mach, sound: a * 3.6, regime: regime(mach),
      badge: regime(mach),
      chart: {
        type: 'line' as const,
        title: 'Mach number by speed',
        x: xs, xLabel: 'Speed (km/h)',
        yLabel: 'Mach',
        series: [{ name: 'Mach', values: ys }],
      },
      note: 'Uses the ideal-gas speed of sound in dry air, which depends only on temperature, not pressure.',
      steps: [
        `a = 331.3 × √(1 + ${t} ÷ 273.15) = ${fmt(a, 1)} m/s = ${fmt(a * 3.6, 0)} km/h`,
        `v = ${fmt(s, 0)} km/h ÷ 3.6 = ${fmt(ms, 1)} m/s`,
        `Mach = ${fmt(ms, 1)} ÷ ${fmt(a, 1)} = ${fmt(mach, 2)}`,
      ],
    };
  },
  content: {
    formula: [
      'a = 331.3 × √(1 + T ÷ 273.15), Mach = v ÷ a',
      'a: speed of sound (m/s), T: air temperature (°C), v: speed (m/s)',
    ],
    body: [
      'Mach 1 is the speed of sound, and it is not a fixed number: sound travels slower in cold air. That is why an airliner at 900 km/h in the cold air at cruising height is going faster, as a Mach number, than the same speed on a warm runway.',
      'The calculator uses dry air and ignores humidity and altitude except through temperature. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is Mach 1 in km/h?', a: 'At 20 °C the speed of sound is 343.2 m/s, which is about 1,236 km/h. At 15 °C it is about 1,225 km/h.' },
      { q: 'What is the Mach number of 900 km/h at -50 °C?', a: 'The speed of sound is 299.4 m/s, and 900 km/h is 250 m/s, so Mach = 250 ÷ 299.4 = 0.83, which is transonic.' },
      { q: 'Why does temperature change the speed of sound?', a: 'Sound moves through air by molecules bumping each other, and warmer molecules move faster, so the speed rises with the square root of absolute temperature.' },
      { q: 'What does hypersonic mean?', a: 'It is usually defined as faster than Mach 5.' },
    ],
    sources: [{ label: 'Wikipedia, Speed of sound', url: 'https://en.wikipedia.org/wiki/Speed_of_sound' }, { label: 'Wikipedia, Mach number', url: 'https://en.wikipedia.org/wiki/Mach_number' }],
  },
  related: ['reynolds-number', 'doppler-effect', 'sound-delay-distance'],
  examples: [
    // a(-50)=299.4465 m/s; 250/299.4465 = 0.83487
    { values: { speed: 900, temp: -50 }, expect: { mach: 0.8349, sound: 1078.0 }, tolerance: 1e-2 },
    // a(15)=340.275; 1000/3.6=277.78; /340.275 = 0.81633
    { values: { speed: 1000, temp: 15 }, expect: { mach: 0.8163 }, tolerance: 1e-3 },
    // a(20)=343.2146; 100/3.6=27.778; /343.2146 = 0.08093
    { values: { speed: 100, temp: 20 }, expect: { mach: 0.0809 }, tolerance: 1e-3 },
  ],
});
