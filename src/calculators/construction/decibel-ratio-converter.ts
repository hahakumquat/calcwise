import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'decibel-ratio-converter',
  title: 'Decibel (dB) Ratio Converter',
  category: 'construction',
  description: 'Convert a voltage or power ratio to decibels, or decibels back to a ratio. Handy for amplifier gain, filter loss and signal attenuation.',
  keywords: ['decibel calculator', 'db to ratio', 'ratio to db', 'voltage gain in db', 'power ratio to db', 'db to voltage ratio'],
  updated: '2026-12-10',
  inputs: [
    { id: 'mode', label: 'Convert', type: 'select', default: 'toDb', options: [{ value: 'toDb', label: 'Ratio to dB' }, { value: 'toRatio', label: 'dB to ratio' }], info: 'Pick the direction. The value below is read as a ratio or as decibels to match.' },
    { id: 'kind', label: 'Quantity', type: 'select', default: 'voltage', options: [{ value: 'voltage', label: 'Voltage or current (20 log)' }, { value: 'power', label: 'Power (10 log)' }], info: 'Voltage, current and sound pressure use 20 × log10. Power and intensity use 10 × log10.' },
    { id: 'value', label: 'Value', type: 'number', default: 10, step: 0.1, info: 'A ratio of output to input (such as 10 for ten times bigger), or a gain in dB when converting dB to ratio. A negative dB means loss.' },
  ],
  outputs: [
    { id: 'db', label: 'Gain', format: 'number', precision: 3, suffix: ' dB', primary: true, info: 'Positive means gain, negative means loss.' },
    { id: 'ratio', label: 'Ratio (out ÷ in)', format: 'number', precision: 4, info: 'Output divided by input, for the chosen quantity.' },
    { id: 'other', label: 'Same gain as a power ratio', format: 'number', precision: 4, info: 'Power ratio equal to this gain. For a voltage ratio this is the square of it.' },
  ],
  compute: (x) => {
    const value = num(x.value);
    if (value === null) return { db: null };
    const k = x.kind === 'power' ? 10 : 20;
    let db: number, ratio: number;
    if (x.mode === 'toRatio') {
      db = value;
      ratio = Math.pow(10, db / k);
    } else {
      if (value <= 0) return { db: null, error: 'The ratio must be above 0. A ratio of zero would be minus infinity dB.' };
      ratio = value;
      db = k * Math.log10(ratio);
    }
    if (!isFinite(ratio) || !isFinite(db)) return { db: null, error: 'That value is too large to convert.' };
    const other = Math.pow(10, db / 10);
    const word = db > 0 ? 'gain' : db < 0 ? 'loss' : 'no change';
    return {
      db, ratio, other,
      tone: 'good',
      badge: `${fmt(db)} dB (${word})`,
      note: 'dB is a ratio, not a unit. dBm, dBV and dBu add a fixed reference on top of it.',
      chart: {
        type: 'bar',
        title: 'Gain (dB)',
        categories: ['Voltage ×2', 'Power ×2', 'Yours'],
        series: [{ name: 'dB', values: [20 * Math.log10(2), 10 * Math.log10(2), db] }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        x.mode === 'toRatio'
          ? `Ratio = 10^(${fmt(db)} ÷ ${k}) = ${fmt(ratio)}`
          : `dB = ${k} × log10(${fmt(ratio)}) = ${fmt(db)} dB`,
        `As a power ratio: 10^(${fmt(db)} ÷ 10) = ${fmt(other)}`,
      ],
    };
  },
  content: {
    formula: ['dB = 20 × log10(V2 ÷ V1)  (voltage, current)', 'dB = 10 × log10(P2 ÷ P1)  (power)', 'ratio = 10^(dB ÷ 20)  or  10^(dB ÷ 10)'],
    body: [
      'A decibel compares two quantities on a log scale. Power uses 10 × log10 of the ratio. Voltage and current use 20 × log10, because power goes with the square of voltage when the resistance stays the same.',
      'Useful anchors: a power ratio of 2 is about +3 dB, a voltage ratio of 2 is about +6 dB, and a ratio of 10 is +10 dB for power or +20 dB for voltage. Every 20 dB on a voltage ratio is a factor of 10, so 40 dB is 100 times.',
      'Decibels add where ratios multiply. An amplifier with 12 dB gain followed by a cable with 3 dB loss gives 9 dB overall. Negative values are losses: −3 dB is about half the power.',
    ],
    faq: [
      { q: 'Why is voltage 20 log and power 10 log?', a: 'Power is proportional to voltage squared. Since log(V²) = 2 × log(V), the voltage version has a factor of 20 instead of 10, so both give the same dB for the same power change.' },
      { q: 'What is 3 dB as a ratio?', a: 'As a power ratio, 3 dB is 1.9953, so about double. As a voltage ratio, 3 dB is 1.4125, which is the square root of that.' },
      { q: 'What does a negative dB mean?', a: 'Loss, or attenuation. −3 dB on power is a ratio of 0.5012, and −20 dB on voltage is a ratio of 0.1.' },
      { q: 'What is the result with the default values?', a: 'A voltage ratio of 10 gives 20 dB, and the same gain as a power ratio is 100.' },
      { q: 'Can I convert dBm with this?', a: 'Only the ratio part. dBm is dB relative to 1 mW, so 0 dBm is 1 mW and 30 dBm is 1 W. Use the dBm to milliwatts calculator for that.' },
    ],
    sources: [
      { label: 'Decibel (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Decibel' },
    ],
  },
  related: ['dbm-to-milliwatts', 'decibel-sum', 'op-amp-gain', 'vswr-return-loss'],
  examples: [
    // 20*log10(10)=20; ratio 10; power equiv 100
    { values: { mode: 'toDb', kind: 'voltage', value: 10 }, expect: { db: 20, ratio: 10, other: 100 }, tolerance: 1e-6 },
    // 10*log10(2)=3.010300; power equiv 2
    { values: { mode: 'toDb', kind: 'power', value: 2 }, expect: { db: 3.0103, ratio: 2, other: 2 }, tolerance: 1e-4 },
    // 10^(6/20)=1.995262; power equiv 10^0.6=3.981072
    { values: { mode: 'toRatio', kind: 'voltage', value: 6 }, expect: { db: 6, ratio: 1.995262, other: 3.981072 }, tolerance: 1e-5 },
    // 10^(-3/10)=0.501187
    { values: { mode: 'toRatio', kind: 'power', value: -3 }, expect: { db: -3, ratio: 0.501187, other: 0.501187 }, tolerance: 1e-5 },
  ],
});
