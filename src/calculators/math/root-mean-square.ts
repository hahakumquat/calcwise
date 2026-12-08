import { defineCalculator } from '../../lib/types';
import { sum } from '../../lib/math';
import { fmt, nums } from '../../lib/helpers/math-extra';

const SQRT2 = Math.SQRT2;

export default defineCalculator({
  slug: 'root-mean-square',
  title: 'RMS Calculator (Root Mean Square)',
  category: 'math',
  description: 'Find the root mean square (RMS) of a list of numbers, or convert AC sine-wave peak voltage to RMS and back. Shows the arithmetic mean and steps.',
  keywords: ['rms calculator', 'root mean square calculator', 'peak to rms voltage', 'rms voltage', 'vrms to vpeak', 'quadratic mean', 'rms of a list of numbers'],
  updated: '2026-12-08',
  inputs: [
    { id: 'mode', label: 'What do you have?', type: 'select', default: 'list', segmented: true, options: [{ value: 'list', label: 'List of numbers' }, { value: 'peak', label: 'AC peak voltage' }, { value: 'rms', label: 'AC RMS voltage' }], info: 'List: any numbers. AC peak or RMS: a pure sine wave, such as mains electricity.' },
    { id: 'data', label: 'Values', type: 'list', default: '3, 4, 12', placeholder: 'Numbers separated by commas, spaces or new lines', showWhen: { input: 'mode', is: 'list' }, info: 'Any real numbers, negative ones included. Squaring removes the sign.' },
    { id: 'peak', label: 'Peak voltage (Vpeak)', type: 'number', suffix: 'V', default: 170, min: 0, step: 1, showWhen: { input: 'mode', is: 'peak' }, info: 'The highest voltage the sine wave reaches from zero. US mains peaks at about 170 V.' },
    { id: 'vrmsIn', label: 'RMS voltage (Vrms)', type: 'number', suffix: 'V', default: 120, min: 0, step: 1, showWhen: { input: 'mode', is: 'rms' }, info: 'The steady DC voltage that would deliver the same power. Mains is quoted as RMS, such as 120 V or 230 V.' },
  ],
  outputs: [
    { id: 'rms', label: 'Root mean square (RMS)', format: 'number', precision: 6, primary: true, showWhen: { input: 'mode', is: 'list' }, info: 'Square each value, average the squares, then take the square root.' },
    { id: 'mean', label: 'Arithmetic mean', format: 'number', precision: 6, showWhen: { input: 'mode', is: 'list' }, info: 'The ordinary average. The RMS is never smaller than the mean of the absolute values.' },
    { id: 'meanSq', label: 'Mean of the squares', format: 'number', precision: 6, showWhen: { input: 'mode', is: 'list' }, info: 'The sum of the squares divided by the count. The RMS is its square root.' },
    { id: 'count', label: 'Count', format: 'integer', showWhen: { input: 'mode', is: 'list' }, info: 'How many numbers were used.' },
    { id: 'vrms', label: 'RMS voltage (Vrms)', format: 'number', precision: 6, suffix: 'V', primary: true, showWhen: { input: 'mode', is: 'peak' }, info: 'Vpeak divided by the square root of 2, about 0.7071 of the peak.' },
    { id: 'vpeak', label: 'Peak voltage (Vpeak)', format: 'number', precision: 6, suffix: 'V', primary: true, showWhen: { input: 'mode', is: 'rms' }, info: 'Vrms times the square root of 2, about 1.4142 times the RMS.' },
    { id: 'vpp', label: 'Peak-to-peak voltage', format: 'number', precision: 6, suffix: 'V', showWhen: { input: 'mode', is: ['peak', 'rms'] }, info: 'From the lowest point to the highest point of the wave: twice the peak.' },
  ],
  compute: (v) => {
    if (v.mode === 'peak' || v.mode === 'rms') {
      const isPeak = v.mode === 'peak';
      const raw = Number(isPeak ? v.peak : v.vrmsIn);
      if (!Number.isFinite(raw) || raw < 0) return { error: 'Enter a voltage of 0 or more.' };
      const vpeak = isPeak ? raw : raw * SQRT2;
      const vrms = isPeak ? raw / SQRT2 : raw;
      return {
        vrms, vpeak, vpp: 2 * vpeak,
        tone: 'ok',
        badge: isPeak ? `${fmt(vrms, 5)} V RMS` : `${fmt(vpeak, 5)} V peak`,
        note: 'Valid for a pure sine wave only. Square or triangle waves have different ratios.',
        chart: {
          type: 'bar',
          title: 'Sine wave voltage levels (V)',
          categories: ['RMS', 'Peak', 'Peak-to-peak'],
          series: [{ name: 'Volts', values: [vrms, vpeak, 2 * vpeak] }],
          format: { format: 'number', suffix: ' V' },
          highlight: isPeak ? 0 : 1,
        },
        steps: isPeak
          ? [`Vrms = Vpeak ÷ √2 = ${fmt(raw)} ÷ 1.41421356 = ${fmt(vrms)} V`, `Peak-to-peak = 2 × ${fmt(raw)} = ${fmt(2 * vpeak)} V`]
          : [`Vpeak = Vrms × √2 = ${fmt(raw)} × 1.41421356 = ${fmt(vpeak)} V`, `Peak-to-peak = 2 × ${fmt(vpeak)} = ${fmt(2 * vpeak)} V`],
      };
    }

    const xs = nums(v.data);
    const n = xs.length;
    if (n < 1) return { count: 0, note: 'Enter at least one number, separated by commas, spaces or new lines.' };
    const ss = sum(xs.map((x) => x * x));
    const meanSq = ss / n;
    const rms = Math.sqrt(meanSq);
    const mean = sum(xs) / n;
    return {
      rms, mean, meanSq, count: n,
      tone: 'ok',
      badge: `RMS ${fmt(rms, 5)}`,
      chart: {
        type: 'bar',
        title: 'RMS vs arithmetic mean',
        categories: ['Arithmetic mean', 'RMS'],
        series: [{ name: 'Value', values: [mean, rms] }],
        format: { format: 'number' },
        highlight: 1,
      },
      steps: [
        `Squares: ${xs.slice(0, 8).map((x) => `${fmt(x, 6)}²`).join(' + ')}${n > 8 ? ' + …' : ''} = ${fmt(ss)}`,
        `Mean of squares = ${fmt(ss)} ÷ ${n} = ${fmt(meanSq)}`,
        `RMS = √${fmt(meanSq)} = ${fmt(rms)}`,
        `Arithmetic mean = ${fmt(sum(xs))} ÷ ${n} = ${fmt(mean)}`,
      ],
    };
  },
  content: {
    formula: ['RMS = √((x₁² + x₂² + … + xₙ²) ÷ n)', 'Sine wave: Vrms = Vpeak ÷ √2 ≈ 0.7071 × Vpeak', 'Sine wave: Vpeak = Vrms × √2 ≈ 1.4142 × Vrms'],
    body: [
      'The root mean square squares every value, averages the squares, then takes the square root. Squaring stops positive and negative values cancelling, and it gives larger values more weight than a plain average does. For 3, 4 and 12 the squares add to 169, the mean of the squares is 56.33, and the RMS is about 7.5056. The arithmetic mean of the same numbers is only 6.3333.',
      'RMS matters most in electronics. An AC voltage swings up and down, so its simple average is zero. The RMS is the steady DC voltage that would heat a resistor equally. For a sine wave it equals the peak divided by √2. A US outlet quoted at 120 V RMS peaks at about 169.7 V, and 170 V peak gives 120.2082 V RMS.',
      'The √2 rule applies to sine waves only. A square wave has an RMS equal to its peak, and a triangle wave has peak ÷ √3. Cheap meters that are not "true RMS" assume a sine shape and can read wrong on distorted signals.',
    ],
    sections: [
      {
        heading: 'RMS compared with the average',
        paragraphs: [
          'The RMS of a set of numbers is never less than the mean of their absolute values, and the two are equal only when every value has the same size. The more spread out the values, the bigger the gap. That is why RMS is used for signal strength, measurement error (RMSE) and the speed of gas molecules.',
          'This calculator treats the list as plain numbers and accepts negatives. For AC voltage it assumes an ideal sine wave with no DC offset.',
        ],
      },
    ],
    faq: [
      { q: 'What is the RMS of 3, 4 and 12?', a: 'The squares are 9, 16 and 144, which add to 169. Divide by 3 to get 56.3333 and take the square root: about 7.5056. The arithmetic mean is 6.3333.' },
      { q: 'What is the RMS voltage for 170 V peak?', a: '170 ÷ √2 = 170 ÷ 1.41421356, about 120.2082 V. That is why 120 V mains peaks near 170 V. The peak-to-peak voltage is 340 V.' },
      { q: 'How do I convert RMS to peak voltage?', a: 'Multiply the RMS by √2 (about 1.4142). For 120 V RMS the peak is about 169.7056 V, and for 230 V RMS it is about 325.27 V. This holds for a sine wave only.' },
      { q: 'Why is RMS bigger than the average?', a: 'Squaring gives large values extra weight, so the RMS is at least as large as the mean of the absolute values. It equals it only when all values have the same magnitude.' },
      { q: 'Does the √2 rule work for square or triangle waves?', a: 'No. A square wave has RMS equal to its peak, and a triangle wave has RMS equal to peak ÷ √3. This calculator uses the sine-wave ratio in the voltage modes.' },
      { q: 'Can I include negative numbers?', a: 'Yes. Each value is squared, so the sign does not matter for the RMS. The arithmetic mean shown beside it does use the signs.' },
    ],
    sources: [
      { label: 'Root mean square (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Root_mean_square' },
      { label: 'Alternating current: RMS voltage (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Alternating_current#Root-mean-square_voltage' },
    ],
  },
  related: ['standard-deviation', 'mean-median-mode', 'geometric-harmonic-mean', 'ohms-law', 'decibel-sum'],
  examples: [
    // squares 9 + 16 + 144 = 169; 169/3 = 56.3333; sqrt = 7.505553; mean 19/3 = 6.333333
    { values: { mode: 'list', data: [3, 4, 12] }, expect: { rms: 7.505553, mean: 6.333333, meanSq: 56.333333, count: 3 }, tolerance: 1e-5 },
    // 170 / 1.41421356 = 120.208153; peak-to-peak 340
    { values: { mode: 'peak', peak: 170 }, expect: { vrms: 120.208153, vpp: 340 }, tolerance: 1e-5 },
    // 120 x 1.41421356 = 169.705627; p-p 339.411255
    { values: { mode: 'rms', vrmsIn: 120 }, expect: { vpeak: 169.705627, vpp: 339.411255 }, tolerance: 1e-5 },
  ],
});
