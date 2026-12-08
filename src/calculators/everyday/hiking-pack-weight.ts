import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'hiking-pack-weight',
  title: 'Hiking Pack Weight Calculator: Percent of Body',
  category: 'everyday',
  description: 'Check your loaded pack weight as a percent of body weight against the common 10 to 20 percent guideline, with the limit and headroom. Runs in your browser.',
  keywords: ['hiking pack weight calculator', 'backpack weight percent of body weight', 'how heavy should my pack be', 'backpacking pack weight', 'ultralight pack weight'],
  updated: '2026-12-08',
  inputs: [
    { id: 'unit', label: 'Unit', type: 'select', default: 'lb', segmented: true, info: 'Pick pounds or kilograms. Use the same unit for body and pack weight.', options: [{ value: 'lb', label: 'lb' }, { value: 'kg', label: 'kg' }] },
    { id: 'body', label: 'Body weight', type: 'number', default: 160, min: 1, step: 1, info: 'Your weight in the unit chosen above.' },
    { id: 'pack', label: 'Loaded pack weight', type: 'number', default: 28, min: 0, step: 0.5, info: 'Pack, gear, food and water, in the same unit. Include water if you carry it.' },
    { id: 'target', label: 'Target limit', type: 'number', suffix: '%', default: 20, min: 1, max: 100, step: 1, info: 'The share of body weight you want to stay under. 20 percent is a common upper guideline and 10 percent is the ultralight line.' },
  ],
  outputs: [
    { id: 'pct', label: 'Pack as % of body weight', format: 'number', precision: 1, suffix: '%', primary: true, info: 'Pack ÷ body weight × 100.' },
    { id: 'max', label: 'Weight at your target', format: 'number', precision: 1, info: 'Body weight × target ÷ 100, in your chosen unit.' },
    { id: 'headroom', label: 'Headroom (negative if over)', format: 'number', precision: 1, info: 'Weight at your target minus your pack.' },
    { id: 'ultralight', label: 'Ultralight line (10%)', format: 'number', precision: 1, info: '10 percent of body weight.' },
  ],
  compute: (x) => {
    const body = num(x.body);
    const pack = num(x.pack);
    const target = num(x.target);
    if (body === null || pack === null || target === null) return { pct: null };
    if (body <= 0) return { pct: null, error: 'Body weight must be greater than zero.' };
    if (pack < 0) return { pct: null, error: 'Pack weight cannot be negative.' };
    if (target <= 0) return { pct: null, error: 'Target must be greater than zero.' };
    const u = x.unit === 'kg' ? 'kg' : 'lb';
    const pct = (pack / body) * 100;
    const max = (body * target) / 100;
    const headroom = max - pack;
    const ultralight = body * 0.1;
    return {
      pct,
      max,
      headroom,
      ultralight,
      tone: pct <= target ? 'good' : 'ok',
      badge: pct <= target ? 'Within your target' : `Over by ${(-headroom).toFixed(1)} ${u}`,
      chart: {
        type: 'bar',
        title: `Pack weight against limits (${u})`,
        categories: ['Your pack', `${target}% limit`, '10% line'],
        series: [{ name: u, values: [pack, max, ultralight] }],
        format: { format: 'number', precision: 1 },
      },
      steps: [
        `Pack share = ${pack} ÷ ${body} × 100 = ${pct.toFixed(1)}%`,
        `Weight at ${target}% = ${body} × ${target}% = ${max.toFixed(1)} ${u}`,
        headroom >= 0 ? `Headroom = ${max.toFixed(1)} − ${pack} = ${headroom.toFixed(1)} ${u}` : `Over by ${pack} − ${max.toFixed(1)} = ${(-headroom).toFixed(1)} ${u}`,
      ],
      note: 'The 10 to 20 percent range is a common guideline, not a rule or medical advice. Fitness, terrain, trip length and injuries all matter.',
    };
  },
  content: {
    formula: [
      'Pack share = pack weight ÷ body weight × 100',
      'Weight at target = body weight × target %',
      'Headroom = weight at target − pack weight',
    ],
    body: [
      'A widely repeated backpacking guideline is to keep your loaded pack between about 10 and 20 percent of your body weight. Ultralight hikers aim near 10 percent, while multi-day trips with food and water often land closer to 20.',
      'Enter your body weight and your loaded pack weight to see the share, the limit at your chosen target and how much room you have. Weigh the pack with food and water, because those change the total the most.',
      'The guideline is only a starting point. Strong, fit hikers carry more and others carry less. If the number is over your target, the biggest savings usually come from the big three: shelter, sleep system and the pack itself.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A 160 lb hiker with a 28 lb pack: 28 ÷ 160 × 100 = 17.5 percent. A 20 percent limit is 32 lb, so there is 4 lb of headroom. The 10 percent ultralight line is 16 lb.',
        ],
      },
    ],
    faq: [
      { q: 'How heavy should a hiking pack be?', a: 'A common guideline is 10 to 20 percent of your body weight. For a 160 lb hiker that is 16 to 32 lb.' },
      { q: 'Does the pack weight include water and food?', a: 'Yes. Use the loaded weight you actually carry on the trail, including food and water.' },
      { q: 'Is 20 percent too heavy?', a: 'It is the upper end of the common guideline. It can be fine for fit hikers on short trips but tiring on long ones.' },
      { q: 'Can I use kilograms?', a: 'Yes. Switch the unit to kg and enter both weights in kilograms. The percentages are the same.' },
      { q: 'Is this medical advice?', a: 'No. It is a rule-of-thumb calculation. Talk to a professional if you have injuries or health concerns.' },
    ],
    sources: [
      { label: 'Common backpacking guideline of 10 to 20 percent of body weight, published by many outdoor retailers and park services (a rule of thumb, not a standard)' },
    ],
  },
  related: ['camping-water-needed', 'weighted-blanket-weight', 'trip-budget'],
  examples: [
    // 28/160 = 17.5%; max 32; headroom 4; 10% line 16
    { values: { unit: 'lb', body: 160, pack: 28, target: 20 }, expect: { pct: 17.5, max: 32, headroom: 4, ultralight: 16 }, tolerance: 1e-9 },
    // 20/70 = 28.5714%; max 14; headroom -6; line 7
    { values: { unit: 'kg', body: 70, pack: 20, target: 20 }, expect: { pct: 28.5714, max: 14, headroom: -6, ultralight: 7 }, tolerance: 0.001 },
  ],
});
