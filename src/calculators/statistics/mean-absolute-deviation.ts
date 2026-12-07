import { defineCalculator } from '../../lib/types';
import { mean, median } from '../../lib/math';
import { fmt, nums } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'mean-absolute-deviation',
  title: 'Mean Absolute Deviation Calculator',
  category: 'statistics',
  description: 'Enter a list of numbers to get the mean absolute deviation, every absolute deviation from the mean, and the median absolute deviation, with steps.',
  keywords: ['mean absolute deviation calculator', 'mad calculator', 'average deviation calculator', 'median absolute deviation', 'how to find mean absolute deviation', 'absolute deviation'],
  updated: '2026-11-28',
  inputs: [
    { id: 'data', label: 'Numbers', type: 'list', default: '2, 4, 6, 8', placeholder: 'Numbers separated by commas, spaces or new lines', help: 'At least 2 numbers.', info: 'The data set you want the spread of. Separate values with commas, spaces or new lines.' },
  ],
  outputs: [
    { id: 'mad', label: 'Mean absolute deviation', format: 'number', precision: 6, primary: true, info: 'The average distance of each value from the mean: the sum of |x − mean| divided by n.' },
    { id: 'mean', label: 'Mean', format: 'number', precision: 6, info: 'The sum of the values divided by how many there are.' },
    { id: 'devs', label: 'Absolute deviations from the mean', format: 'text', info: 'The distance of each value from the mean, in the order you entered them.' },
    { id: 'median', label: 'Median', format: 'number', precision: 6, info: 'The middle value when the numbers are sorted.' },
    { id: 'medad', label: 'Median absolute deviation', format: 'number', precision: 6, info: 'The median of the absolute distances from the median. It is less affected by outliers.' },
    { id: 'n', label: 'Count', format: 'integer', info: 'How many numbers you entered.' },
  ],
  compute: (v) => {
    const xs = nums(v.data);
    if (!xs.length) return { mad: null };
    if (xs.length < 2) return { mad: null, error: 'Enter at least 2 numbers.' };
    const m = mean(xs);
    const devs = xs.map((x) => Math.abs(x - m));
    const mad = devs.reduce((a, b) => a + b, 0) / xs.length;
    const med = median(xs);
    const medDevs = xs.map((x) => Math.abs(x - med));
    const medad = median(medDevs);
    const r = (x: number) => +x.toFixed(6);
    return {
      mad, mean: m, devs: devs.map((d) => fmt(r(d))).join(', '), median: med, medad, n: xs.length,
      tone: 'ok',
      badge: `MAD ${fmt(r(mad))}`,
      note: 'The two measures have similar names but are different. The headline figure is the mean absolute deviation; the median absolute deviation is shown below it.',
      chart: {
        type: 'bar',
        title: 'Absolute deviation of each value from the mean',
        categories: xs.map((_, i) => `#${i + 1}`),
        series: [{ name: 'Distance from mean', values: devs.map(r) }],
        format: { format: 'number' },
      },
      steps: [
        `Mean = ${fmt(r(xs.reduce((a, b) => a + b, 0)))} ÷ ${xs.length} = ${fmt(r(m))}`,
        `Absolute deviations from the mean: ${devs.map((d) => fmt(r(d))).join(', ')}`,
        `MAD = ${fmt(r(devs.reduce((a, b) => a + b, 0)))} ÷ ${xs.length} = ${fmt(r(mad))}`,
        `Median = ${fmt(r(med))}; absolute deviations from it: ${medDevs.map((d) => fmt(r(d))).join(', ')}`,
        `Median absolute deviation = median of those = ${fmt(r(medad))}`,
      ],
    };
  },
  content: {
    formula: ['Mean = sum of x ÷ n', 'MAD = sum of |x − mean| ÷ n', 'Median absolute deviation = median of |x − median|'],
    body: [
      'The mean absolute deviation (MAD) tells you, on average, how far the values in a data set sit from their mean. Unlike the standard deviation it does not square the distances, so it is easier to read: a MAD of 2 means a typical value is 2 away from the mean.',
      'For 2, 4, 6, 8 the mean is 5. The absolute deviations are 3, 1, 1 and 3, which add up to 8, so MAD = 8 ÷ 4 = 2. The median is also 5, with the same absolute deviations, whose median is (1 + 3) ÷ 2 = 2.',
      'Outliers show how the two measures differ. For 1, 2, 3, 4, 100 the mean is 22 and the deviations are 21, 20, 19, 18 and 78, so MAD = 156 ÷ 5 = 31.2. The median is 3, the deviations from it are 2, 1, 0, 1 and 97, and their median is 1. One extreme value drags the mean version up and barely moves the median version.',
      'Names vary by textbook. This calculator uses the mean absolute deviation as the main answer and shows the median-based version alongside it.',
    ],
    faq: [
      { q: 'How do you find the mean absolute deviation?', a: 'Find the mean, take the absolute difference of each value from it, add those up and divide by how many values there are. For 2, 4, 6, 8 that is (3 + 1 + 1 + 3) ÷ 4 = 2.' },
      { q: 'What is the difference between mean and median absolute deviation?', a: 'The mean version averages the distances from the mean. The median version takes the median of the distances from the median, so outliers affect it far less. For 1, 2, 3, 4, 100 they are 31.2 and 1.' },
      { q: 'Is MAD the same as standard deviation?', a: 'No. Standard deviation squares the distances before averaging, so it weights large gaps more. MAD uses plain distances.' },
      { q: 'How many numbers do I need?', a: 'At least 2. With a single value every deviation is 0.' },
      { q: 'Does the order of numbers matter?', a: 'Not for the answer. The list of deviations is shown in the order you typed the values.' },
    ],
    sources: [],
  },
  related: ['standard-deviation', 'mean-median-mode', 'coefficient-of-variation', 'frequency-table-mean'],
  examples: [
    // mean 5; devs 3,1,1,3 -> 8/4 = 2; median 5; devs 3,1,1,3 -> median (1+3)/2 = 2
    { values: { data: [2, 4, 6, 8] }, expect: { mad: 2, mean: 5, median: 5, medad: 2, n: 4 }, tolerance: 1e-9 },
    // mean 110/5 = 22; devs 21,20,19,18,78 = 156 -> 31.2; median 3; devs 2,1,0,1,97 -> median 1
    { values: { data: [1, 2, 3, 4, 100] }, expect: { mad: 31.2, mean: 22, median: 3, medad: 1 }, tolerance: 1e-9 },
  ],
});
