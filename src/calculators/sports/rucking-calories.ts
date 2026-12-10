import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const MAX_MPS = 2; // 7.2 km/h, upper end of the walking speeds Pandolf et al. tested
const KCAL_PER_WATT_HOUR = 0.8598; // 1 W for 1 h = 3600 J = 0.8598 kcal

// Pandolf, Givoni & Goldman (1977) metabolic rate in watts. W, L in kg, V in m/s, G in %, n terrain factor.
const pandolf = (W: number, L: number, V: number, G: number, n: number) =>
  1.5 * W + 2.0 * (W + L) * (L / W) ** 2 + n * (W + L) * (1.5 * V ** 2 + 0.35 * V * G);

const TERRAIN: Record<string, { n: number; label: string }> = {
  road: { n: 1.0, label: 'Blacktop or hard road (1.0)' },
  dirt: { n: 1.1, label: 'Dirt road (1.1)' },
  lightBrush: { n: 1.2, label: 'Light brush (1.2)' },
  heavyBrush: { n: 1.5, label: 'Heavy brush (1.5)' },
  sand: { n: 2.1, label: 'Loose sand (2.1)' },
};

const MASS = { unit: 'mass' as const, units: ['kg', 'lb'] };

export default defineCalculator({
  slug: 'rucking-calories',
  title: 'Rucking Calorie Calculator: Pack Weight and Pace',
  category: 'sports',
  description: 'Estimate calories burned rucking from body weight, pack weight, speed, grade and terrain with the Pandolf equation, plus the extra burn from the pack.',
  keywords: ['rucking calories', 'rucking calorie calculator', 'calories burned rucking', 'Pandolf equation', 'weighted walking calories', 'backpack calories burned'],
  updated: '2026-12-10',
  inputs: [
    { id: 'bw', label: 'Body weight', type: 'number', ...MASS, defaultUnit: 'kg', default: 80, min: 0, step: 0.5, info: 'Your body weight without the pack. Converted to kg for the equation.' },
    { id: 'load', label: 'Pack weight', type: 'number', ...MASS, defaultUnit: 'kg', default: 15, min: 0, step: 0.5, info: 'Everything you carry: pack, plates, water and gear. Enter 0 for no load.' },
    { id: 'speed', label: 'Walking speed', type: 'number', unit: 'speed', units: ['kph', 'mph'], defaultUnit: 'kph', default: 5.4, min: 0, step: 0.1, info: 'Your average moving speed. The equation was fitted for walking up to 7.2 km/h (4.5 mph).' },
    { id: 'grade', label: 'Grade (uphill slope)', type: 'number', suffix: '%', default: 0, min: 0, max: 25, step: 0.5, info: 'Average uphill slope in percent (rise ÷ run × 100). Use 0 for flat ground. Downhill is not covered.' },
    { id: 'minutes', label: 'Duration', type: 'number', suffix: 'min', default: 60, min: 0, step: 5, info: 'How long you ruck, in minutes.' },
    { id: 'terrain', label: 'Terrain', type: 'select', default: 'road', options: Object.entries(TERRAIN).map(([value, t]) => ({ value, label: t.label })), info: 'Pandolf-Givoni terrain factor n. Soft or rough ground costs more energy than a hard road.' },
  ],
  outputs: [
    { id: 'kcalHour', label: 'Calories per hour', format: 'number', precision: 1, suffix: 'kcal/h', primary: true, info: 'Energy rate in watts × 0.8598.' },
    { id: 'kcalSession', label: 'Calories for the session', format: 'number', precision: 0, suffix: 'kcal', info: 'Calories per hour × duration in hours.' },
    { id: 'watts', label: 'Energy rate', format: 'number', precision: 1, suffix: 'W', info: 'Metabolic rate M from the Pandolf equation, with the pack.' },
    { id: 'kcalNoPack', label: 'Calories per hour, no pack', format: 'number', precision: 1, suffix: 'kcal/h', info: 'The same walk with the load set to zero.' },
    { id: 'extraHour', label: 'Extra burn from the pack', format: 'number', precision: 1, suffix: 'kcal/h', info: 'Calories per hour with the pack minus without it.' },
    { id: 'wattsNoPack', label: 'Energy rate, no pack', format: 'number', precision: 1, suffix: 'W', info: 'Metabolic rate for the same walk without a load.' },
  ],
  compute: (v) => {
    const W = num(v.bw); // kg
    const L = num(v.load); // kg
    const V = num(v.speed); // m/s (base unit)
    const G = num(v.grade);
    const mins = num(v.minutes);
    if (W === null || L === null || V === null || G === null || mins === null) return { kcalHour: null };
    if (W <= 0) return { kcalHour: null, error: 'Body weight must be greater than zero.' };
    if (L < 0) return { kcalHour: null, error: 'Pack weight cannot be negative.' };
    if (V <= 0) return { kcalHour: null, error: 'Speed must be greater than zero.' };
    if (V > MAX_MPS + 1e-9) return { kcalHour: null, error: 'The Pandolf equation is only valid for walking speeds up to 7.2 km/h (4.5 mph). Enter a slower speed.' };
    if (G < 0 || G > 25) return { kcalHour: null, error: 'Grade must be between 0% and 25% uphill.' };
    if (mins < 0) return { kcalHour: null, error: 'Duration cannot be negative.' };
    const n = (TERRAIN[String(v.terrain)] ?? TERRAIN.road).n;
    const M = pandolf(W, L, V, G, n);
    const M0 = pandolf(W, 0, V, G, n);
    const kcalHour = M * KCAL_PER_WATT_HOUR;
    const kcalNoPack = M0 * KCAL_PER_WATT_HOUR;
    const extra = kcalHour - kcalNoPack;
    const maxL = Math.max(L * 1.5, 0.3 * W);
    const xs: number[] = [];
    for (let i = 0; i <= 8; i++) xs.push(Math.round(((maxL * i) / 8) * 10) / 10);
    return {
      kcalHour,
      kcalSession: (kcalHour * mins) / 60,
      watts: M,
      kcalNoPack,
      extraHour: extra,
      wattsNoPack: M0,
      chart: {
        type: 'line' as const,
        title: 'Calories per hour at other pack weights',
        x: xs,
        xLabel: 'Pack weight (kg)',
        yLabel: 'kcal per hour',
        yFormat: { format: 'number' as const },
        series: [{ name: 'kcal/h', values: xs.map((l) => pandolf(W, l, V, G, n) * KCAL_PER_WATT_HOUR) }],
        markers: [{ x: Math.round(L * 10) / 10, label: 'Your pack' }],
      },
      tone: 'ok',
      badge: `${Math.round(kcalHour)} kcal/h`,
      note: `The pack adds about ${extra.toFixed(1)} kcal per hour over walking without it. This is an estimate, not a measurement.`,
      steps: [
        `Standing: 1.5 × ${W.toFixed(1)} = ${(1.5 * W).toFixed(2)} W`,
        `Load: 2 × ${(W + L).toFixed(1)} × (${L.toFixed(1)} ÷ ${W.toFixed(1)})² = ${(2 * (W + L) * (L / W) ** 2).toFixed(2)} W`,
        `Walking: ${n} × ${(W + L).toFixed(1)} × (1.5 × ${V.toFixed(3)}² + 0.35 × ${V.toFixed(3)} × ${G}) = ${(n * (W + L) * (1.5 * V ** 2 + 0.35 * V * G)).toFixed(2)} W`,
        `M = ${M.toFixed(2)} W × 0.8598 = ${kcalHour.toFixed(1)} kcal/h`,
      ],
    };
  },
  content: {
    formula: [
      'M = 1.5·W + 2.0·(W + L)·(L ÷ W)² + n·(W + L)·(1.5·V² + 0.35·V·G)',
      'W body mass (kg), L pack mass (kg), V speed (m/s), G grade (%), n terrain factor; M in watts',
      'kcal per hour = M × 0.8598',
    ],
    body: [
      'Rucking is walking with weight on your back. The Pandolf equation, published by Pandolf, Givoni and Goldman in 1977, predicts the energy a walker uses from body mass, load, speed, slope and terrain. It was built from treadmill and field tests of soldiers carrying loads, and it is still widely used for load-carriage estimates.',
      'The equation has three parts: a standing cost that depends on your body mass, a cost for the load that grows with the square of pack weight relative to your weight, and a walking cost that scales with total mass, speed squared and the slope. Multiply the result in watts by 0.8598 to get kilocalories per hour.',
      'Example: an 80 kg person with a 15 kg pack at 5.4 km/h (1.5 m/s) on flat road uses 447.3 W, or 384.6 kcal per hour. Without the pack the same walk is 390.0 W, or 335.3 kcal per hour, so the pack adds 49.3 kcal per hour.',
    ],
    sections: [
      {
        heading: 'Limits of the estimate',
        paragraphs: [
          'The equation was fitted for walking speeds up to about 2 m/s (7.2 km/h, 4.5 mph), so this calculator rejects faster speeds rather than extrapolating. It covers uphill and level ground only. Real burn varies with fitness, technique, how the pack sits, temperature and footing, so treat the result as a guide.',
          'Terrain factors are the commonly published Pandolf-Givoni values: 1.0 for blacktop, 1.1 for a dirt road, 1.2 for light brush, 1.5 for heavy brush and 2.1 for loose sand.',
        ],
      },
    ],
    faq: [
      { q: 'How many calories does rucking burn per hour?', a: 'For an 80 kg person carrying 15 kg at 5.4 km/h on flat road, about 384.6 kcal per hour (447.3 W). Your number depends on body weight, pack, speed, grade and terrain.' },
      { q: 'How much extra does the pack burn?', a: 'In that same example the pack adds 49.3 kcal per hour compared with 335.3 kcal per hour walking without it (390.0 W).' },
      { q: 'What does a hill do?', a: 'A 70 kg person with a 20 kg pack at 1.34 m/s (4.824 km/h) on a 5% grade uses 573.15 W, about 492.8 kcal per hour. The slope term is the biggest part of the walking cost.' },
      { q: 'Why is my speed rejected?', a: 'The Pandolf equation was only fitted up to about 7.2 km/h (4.5 mph). Faster than that is jogging territory, where the equation is not valid.' },
      { q: 'Can I use pounds and miles per hour?', a: 'Yes. Pick lb for body and pack weight and mph for speed; they are converted to kg and m/s before the equation runs.' },
    ],
    sources: [
      { label: 'Pandolf KB, Givoni B, Goldman RF. Predicting energy expenditure with loads while standing or walking very slowly. J Appl Physiol 1977;43(4):577-581', url: 'https://pubmed.ncbi.nlm.nih.gov/908672/' },
    ],
  },
  related: ['calories-burned', 'hiking-pack-weight', 'treadmill-incline-gain'],
  examples: [
    // Examples pass speed in m/s (the base unit); the UI shows 5.4 km/h and 4.824 km/h.
    // A: W80 L15 V1.5 G0: 120 + 2*95*(15/80)^2 = 6.6797 + 95*1.5*2.25 = 320.625 -> 447.3047 W; *0.8598 = 384.58 kcal/h
    //    no pack: 120 + 80*3.375 = 390 W; *0.8598 = 335.32; extra 49.26; 60 min -> 384.58
    { values: { bw: 80, load: 15, speed: 1.5, grade: 0, minutes: 60, terrain: 'road' }, expect: { watts: 447.3047, kcalHour: 384.58, wattsNoPack: 390, kcalNoPack: 335.32, extraHour: 49.26, kcalSession: 384.58 }, tolerance: 0.01 },
    // B: W70 L20 V1.34 (4.824 km/h) G5: 105 + 2*90*(2/7)^2 = 14.694 + 90*(1.5*1.7956 + 0.35*1.34*5) = 453.456 -> 573.15 W; *0.8598 = 492.8
    { values: { bw: 70, load: 20, speed: 1.34, grade: 5, minutes: 30, terrain: 'road' }, expect: { watts: 573.15, kcalHour: 492.81, kcalSession: 246.4 }, tolerance: 0.02 },
    // C: dirt road n=1.1, W80 L15 V1.5: 120 + 6.6797 + 1.1*320.625 = 479.1 W
    { values: { bw: 80, load: 15, speed: 1.5, grade: 0, minutes: 60, terrain: 'dirt' }, expect: { watts: 479.1047 }, tolerance: 0.01 },
  ],
});
