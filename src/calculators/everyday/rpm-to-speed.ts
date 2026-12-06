import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'rpm-to-speed',
  title: 'RPM to Speed Calculator (Gear and Tire)',
  category: 'everyday',
  description: 'Calculate road speed in mph and km/h from engine RPM, transmission gear ratio, final drive ratio and tire diameter.',
  keywords: ['rpm to mph calculator', 'engine rpm to speed', 'gear ratio speed calculator', 'speed at rpm', 'final drive ratio speed', 'tire diameter speed'],
  updated: '2026-12-06',
  inputs: [
    { id: 'rpm', label: 'Engine speed', type: 'number', suffix: 'rpm', default: 3000, min: 0, step: 100, info: 'Engine revolutions per minute.' },
    { id: 'gear', label: 'Transmission gear ratio', type: 'number', default: 1, min: 0, step: 0.01, info: 'Ratio of the gear you are in. Top gear is often 1.0 or an overdrive below 1, such as 0.75.' },
    { id: 'final', label: 'Final drive ratio', type: 'number', default: 3.73, min: 0, step: 0.01, info: 'Axle or differential ratio, such as 3.73.' },
    { id: 'tire', label: 'Tire diameter', type: 'number', suffix: 'in', default: 26.9, min: 0, step: 0.1, info: 'Overall tire diameter in inches. A 225/50R17 is about 26.9 in.' },
  ],
  outputs: [
    { id: 'mph', label: 'Speed', suffix: 'mph', precision: 1, primary: true, info: 'RPM × tire circumference × 60 ÷ (63,360 × gear × final drive).' },
    { id: 'kmh', label: 'Speed', suffix: 'km/h', precision: 1, info: 'Miles per hour × 1.609344.' },
  ],
  compute: (v) => {
    const r = num(v.rpm), g = num(v.gear), f = num(v.final), d = num(v.tire);
    if (r === null || g === null || f === null || d === null) return { mph: null };
    if (r <= 0 || g <= 0 || f <= 0 || d <= 0) return { mph: null, error: 'All four values must be above 0.' };
    const mph = (r * Math.PI * d * 60) / (63360 * g * f);
    const rs = [1500, 2000, 2500, 3000, 3500];
    return {
      mph,
      kmh: mph * 1.609344,
      note: 'Assumes no tire slip or growth at speed. Real speedometers and tires differ by a few percent.',
      chart: {
        type: 'bar',
        title: 'Speed at other RPM (mph)',
        categories: rs.map((x) => `${x}`),
        series: [{ name: 'mph', values: rs.map((x) => (x * Math.PI * d * 60) / (63360 * g * f)) }],
        format: { format: 'number' },
      },
      steps: [`Tire circumference = π × ${d} = ${(Math.PI * d).toFixed(2)} in`, `Speed = ${r} × ${(Math.PI * d).toFixed(2)} × 60 ÷ (63,360 × ${g} × ${f}) = ${mph.toFixed(1)} mph`],
    };
  },
  content: {
    formula: ['mph = RPM × π × tire diameter (in) × 60 ÷ (63,360 × gear ratio × final drive ratio)'],
    body: [
      'Your road speed is set by how fast the engine turns and by the gearing between the engine and the road: the transmission gear, the final drive and the size of the tire.',
      'Enter the engine speed, the ratios and the tire diameter. The calculator works out how far one wheel turn takes the car, then how many turns per minute, and gives the speed in mph and km/h.',
      'It assumes no slip. It is handy for finding what RPM you run at highway speed, or what a tire or gear change does.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['3,000 rpm in a 1.0 gear with a 3.73 final drive and a 26.9 in tire: circumference = 84.51 in, so speed = 3,000 × 84.51 × 60 ÷ (63,360 × 3.73) = 64.4 mph, or 103.6 km/h.'] },
    ],
    faq: [
      { q: 'How do you convert RPM to mph?', a: 'Multiply RPM by tire circumference and 60, then divide by 63,360 times the gear ratio and the final drive ratio.' },
      { q: 'What speed is 3,000 rpm in top gear?', a: 'With a 1.0 gear, 3.73 final drive and 26.9 in tire, about 64.4 mph.' },
      { q: 'How do I find my tire diameter?', a: 'Use a tire size calculator: sidewall height is the width times the aspect ratio, doubled and added to the rim diameter.' },
      { q: 'Why does my speedometer differ?', a: 'Tire wear, pressure and manufacturer calibration all change the real figure by a few percent.' },
    ],
    sources: [
      { label: 'Standard drivetrain relation: road speed = wheel rpm × tire circumference' },
    ],
  },
  related: ['tire-size-comparison', 'speed-converter', 'bike-gear-speed', 'stopping-distance'],
  examples: [
    { values: { rpm: 3000, gear: 1, final: 3.73, tire: 26.9 }, expect: { mph: 64.36513099, kmh: 103.58 }, tolerance: 1e-2 },
    // 2000 × π × 25.5 × 60 / (63360 × 0.75 × 3.42) = 59.1519 mph; × 1.609344 = 95.1958 km/h
    { values: { rpm: 2000, gear: 0.75, final: 3.42, tire: 25.5 }, expect: { mph: 59.15190846, kmh: 95.19576897 }, tolerance: 1e-6 },
  ],
});
