import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

// Coggan power levels as percent of FTP. `lo` is the published lower band edge, `hi` the upper edge.
const ZONES = [
  { id: 'z1', short: 'Z1 Recovery', name: 'Zone 1: active recovery (up to 55%)', lo: 0, hi: 0.55, info: 'Very easy spinning for recovery and warm-up. Up to 55% of FTP.' },
  { id: 'z2', short: 'Z2 Endurance', name: 'Zone 2: endurance (56-75%)', lo: 0.56, hi: 0.75, info: 'Steady all-day aerobic riding where most base training happens. 56 to 75% of FTP.' },
  { id: 'z3', short: 'Z3 Tempo', name: 'Zone 3: tempo (76-90%)', lo: 0.76, hi: 0.9, info: 'Brisk, controlled effort that is harder than endurance. 76 to 90% of FTP.' },
  { id: 'z4', short: 'Z4 Threshold', name: 'Zone 4: threshold (91-105%)', lo: 0.91, hi: 1.05, info: 'Riding around your FTP, sustainable for roughly 20 to 60 minutes. 91 to 105% of FTP.' },
  { id: 'z5', short: 'Z5 VO2 max', name: 'Zone 5: VO2 max (106-120%)', lo: 1.06, hi: 1.2, info: 'Hard intervals of about 3 to 8 minutes. 106 to 120% of FTP.' },
  { id: 'z6', short: 'Z6 Anaerobic', name: 'Zone 6: anaerobic (121-150%)', lo: 1.21, hi: 1.5, info: 'Short, very hard efforts of 30 seconds to 2 minutes. 121 to 150% of FTP.' },
];
// Round half up, with a tiny nudge so values like 143.00000000000003 and 142.99999999999997 agree.
const w = (x: number) => Math.floor(x + 0.5 + 1e-9);
const tones = ['neutral', 'good', 'ok', 'warn', 'bad', 'bad'] as const;

export default defineCalculator({
  slug: 'cycling-power-zones',
  title: 'Cycling Power Zones Calculator (FTP)',
  seoTitle: 'Cycling Power Zones Calculator from FTP',
  metaDescription: 'Enter your FTP in watts to get your six cycling power training zones in watts, from active recovery to anaerobic, using the Coggan percentage bands.',
  updated: '2026-11-30',
  category: 'sports',
  description: 'Turn your functional threshold power into six training zones in watts, from active recovery to anaerobic efforts.',
  keywords: ['cycling power zones', 'ftp zones calculator', 'coggan power zones', 'zwift ftp zones', 'training zones watts', 'indoor trainer power zones'],
  popular: false,
  inputs: [
    { id: 'ftp', label: 'FTP', type: 'number', suffix: 'W', default: 260, min: 1, max: 2000, step: 1, info: 'Functional threshold power: the average watts you could hold for about an hour. Many riders estimate it as 95% of their best 20-minute power.' },
  ],
  outputs: [
    { id: 'z4', label: ZONES[3].name, format: 'text', primary: true, info: ZONES[3].info },
    ...ZONES.filter((z) => z.id !== 'z4').map((z) => ({ id: z.id, label: z.name, format: 'text' as const, info: z.info })),
  ],
  compute: (v) => {
    const ftp = num(v.ftp);
    if (ftp === null) return { z4: null };
    if (ftp <= 0) return { z4: null, error: 'Enter an FTP above zero watts.' };
    if (ftp > 2000) return { z4: null, error: 'That FTP is higher than any rider has recorded. Check the number and try again.' };
    const out: Record<string, string> = {};
    for (const z of ZONES) out[z.id] = z.lo === 0 ? `up to ${w(ftp * z.hi)} W` : `${w(ftp * z.lo)}-${w(ftp * z.hi)} W`;
    return {
      ...out,
      tone: 'good',
      badge: `Threshold ${w(ftp * 0.91)}-${w(ftp * 1.05)} W`,
      chart: [
        {
          type: 'scale',
          title: 'Power zones (watts)',
          min: 0,
          max: w(ftp * 1.5),
          value: Math.round(ftp),
          valueLabel: `FTP: ${Math.round(ftp)} W`,
          format: { suffix: 'W' },
          bands: ZONES.map((z, i) => ({ from: i === 0 ? 0 : w(ftp * ZONES[i - 1].hi), to: w(ftp * z.hi), label: z.short, tone: tones[i] })),
        },
        {
          type: 'bar',
          title: 'Upper limit of each zone (W)',
          horizontal: true,
          categories: ZONES.map((z) => z.short),
          series: [{ name: 'Power', values: ZONES.map((z) => w(ftp * z.hi)) }],
          format: { format: 'integer', suffix: 'W' },
          highlight: 3,
        },
      ],
      steps: [
        `Zone watts = FTP × percent, rounded: ${Math.round(ftp)} × 55% = ${w(ftp * 0.55)} W (top of zone 1)`,
        `Threshold zone = ${Math.round(ftp)} × 91% to ${Math.round(ftp)} × 105% = ${w(ftp * 0.91)}-${w(ftp * 1.05)} W`,
      ],
      note: 'Zones are a training guide, not medical advice. If you have a heart condition or are new to hard exercise, speak to a doctor before intense intervals.',
    };
  },
  content: {
    formula: ['Zone watts = FTP × percent of FTP, rounded to the nearest watt', 'Z1 up to 55%, Z2 56-75%, Z3 76-90%, Z4 91-105%, Z5 106-120%, Z6 121-150%'],
    body: [
      'Power zones split your riding into bands of effort, each set as a percentage of your functional threshold power (FTP). Easy zones build your aerobic base, the threshold zone raises the power you can hold for an hour, and the top zones train short, hard efforts.',
      'Enter your FTP in watts and the calculator multiplies it by the standard percentages for each zone. The six-zone percentages used here are the widely published Coggan power levels, the same bands most training platforms use. Bike computers and apps sometimes round slightly differently or add a seventh zone for sprints.',
      'If you do not know your FTP, a ramp test or a 20-minute test is the usual way to estimate it, and the cycling power-to-weight calculator can help you compare it with your weight. Zones are a training guide and not medical advice.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'With an FTP of 260 W, zone 1 tops out at 143 W, zone 2 runs to 195 W, zone 3 to 234 W, zone 4 (threshold) to 273 W, zone 5 to 312 W and zone 6 to 390 W. With 300 W the upper limits are 165, 225, 270, 315, 360 and 450 W.',
        ],
      },
    ],
    faq: [
      { q: 'What are the cycling power zones?', a: 'Six bands as a percent of FTP: Z1 up to 55%, Z2 56-75%, Z3 76-90%, Z4 91-105%, Z5 106-120% and Z6 121-150%. At 260 W FTP, zone 4 is 237 to 273 W.' },
      { q: 'What is FTP?', a: 'Functional threshold power is roughly the highest average power you could hold for about an hour. It is often estimated as 95% of a best 20-minute effort.' },
      { q: 'Which zone should I ride most?', a: 'Many plans put most of the time in zone 2 and add a smaller amount of zone 4 and zone 5 work. Your coach or plan may differ.' },
      { q: 'Why is there a gap between zones, like 195 W and 198 W?', a: 'The published bands are whole percentages (75% then 76%), so a watt or two can fall between them. Treat the zones as guides, not hard walls.' },
    ],
    sources: [{ label: 'Coggan power levels (widely published by TrainingPeaks and cycling coaches)' }],
  },
  related: ['cycling-power-to-weight', 'heart-rate-zones', 'tournament-bracket-size'],
  examples: [
    // 260 W: 0.55->143, 0.75->195, 0.90->234, 1.05->273, 1.20->312, 1.50->390; Z4 low 0.91*260=236.6->237
    { values: { ftp: 260 }, expect: { z1: 'up to 143 W', z2: '146-195 W', z3: '198-234 W', z4: '237-273 W', z5: '276-312 W', z6: '315-390 W' } },
    // 300 W: 165, 225, 270, 315, 360, 450; lows 168, 228, 273, 318, 363
    { values: { ftp: 300 }, expect: { z1: 'up to 165 W', z2: '168-225 W', z3: '228-270 W', z4: '273-315 W', z5: '318-360 W', z6: '363-450 W' } },
  ],
});
