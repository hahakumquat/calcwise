import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 1) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

// Typical bulk densities in lb/ft³ (pounds per cubic foot). Real snow varies widely.
const DENSITY: Record<string, { lbft3: number; label: string }> = {
  fresh: { lbft3: 5, label: 'fresh dry snow' },
  wet: { lbft3: 10, label: 'new wet snow' },
  settled: { lbft3: 15, label: 'settled snow' },
  packed: { lbft3: 25, label: 'old, packed or soaked snow' },
  ice: { lbft3: 57, label: 'solid ice' },
};

export default defineCalculator({
  slug: 'roof-snow-load',
  title: 'Roof Snow Load Calculator',
  category: 'construction',
  description: 'Estimate the weight of snow on your roof in pounds per square foot and total tons from snow depth, snow type and roof area, and compare it to your design load.',
  keywords: ['roof snow load calculator', 'how much does snow weigh on a roof', 'snow load psf', 'weight of snow per square foot', 'should i rake my roof'],
  updated: '2026-12-01',
  inputs: [
    { id: 'depth', label: 'Snow depth on the roof', type: 'number', suffix: 'in', default: 12, min: 0, step: 1, info: 'Measure on the roof or a flat, sheltered spot. Drifts can be much deeper than the average.' },
    {
      id: 'type', label: 'Snow type', type: 'select', default: 'settled',
      options: [
        { value: 'fresh', label: 'Fresh, dry and fluffy (5 lb/ft³)' },
        { value: 'wet', label: 'New, wet and heavy (10 lb/ft³)' },
        { value: 'settled', label: 'Settled after days (15 lb/ft³)' },
        { value: 'packed', label: 'Old, packed or rain-soaked (25 lb/ft³)' },
        { value: 'ice', label: 'Solid ice (57 lb/ft³)' },
      ],
      info: 'Density is a typical figure. Real snow varies, so treat the result as an estimate.',
    },
    { id: 'area', label: 'Roof area covered by snow', type: 'number', suffix: 'ft²', default: 1500, min: 0, step: 50, info: 'Flat footprint of the roof under snow, not the sloped surface.' },
    { id: 'design', label: 'Roof design snow load', type: 'number', suffix: 'lb/ft²', default: 20, min: 1, step: 1, info: 'Your roof was designed for a ground-snow-derived load set by local code. Ask your building department; 20 is only a placeholder.' },
  ],
  outputs: [
    { id: 'psf', label: 'Snow load', format: 'number', precision: 1, suffix: 'lb/ft²', primary: true, info: 'Depth in feet × snow density in lb/ft³.' },
    { id: 'total', label: 'Total weight on the roof', format: 'integer', suffix: 'lb', info: 'Snow load × roof area.' },
    { id: 'tons', label: 'Total in US tons', format: 'number', precision: 1, suffix: 'tons', info: 'Total pounds ÷ 2,000.' },
    { id: 'pct', label: 'Share of design load', format: 'number', precision: 0, suffix: '%', info: 'Snow load ÷ design load × 100.' },
  ],
  compute: (v) => {
    const d = num(v.depth), a = num(v.area), ds = num(v.design);
    const t = DENSITY[String(v.type)];
    if ([d, a, ds].some((x) => x === null) || !t) return { psf: null };
    if (d! < 0 || a! < 0 || ds! <= 0) return { psf: null, error: 'Enter depth and area of 0 or more and a design load above 0.' };
    const psf = (d! / 12) * t.lbft3;
    const total = psf * a!;
    const tons = total / 2000;
    const pct = (psf / ds!) * 100;
    const tone = pct < 50 ? 'good' : pct < 80 ? 'ok' : pct < 100 ? 'warn' : 'bad';
    return {
      psf, total, tons, pct,
      tone,
      badge: `${fmt(pct, 0)}% of design load`,
      note: `${fmt(d!, 1)} in of ${t.label} weighs ${fmt(psf)} lb/ft². That is ${fmt(pct, 0)}% of a ${fmt(ds!, 0)} lb/ft² design load. Drifts, ice dams and uneven loading can be worse than an average. This is an estimate, not an engineering check; if you see sagging, cracking or sticking doors, get a structural pro.`,
      chart: {
        type: 'bar' as const,
        title: 'Load by snow type at this depth (lb/ft²)',
        categories: Object.values(DENSITY).map((x) => x.label),
        series: [{ name: 'lb/ft²', values: Object.values(DENSITY).map((x) => (d! / 12) * x.lbft3) }],
        format: { format: 'number', precision: 1 },
      },
      steps: [
        `Depth in feet: ${fmt(d!, 2)} ÷ 12 = ${fmt(d! / 12, 3)} ft`,
        `Load: ${fmt(d! / 12, 3)} ft × ${t.lbft3} lb/ft³ = ${fmt(psf, 2)} lb/ft²`,
        `Total: ${fmt(psf, 2)} × ${fmt(a!, 0)} ft² = ${fmt(total, 0)} lb = ${fmt(tons, 2)} tons`,
        `Share of design: ${fmt(psf, 2)} ÷ ${fmt(ds!, 0)} = ${fmt(pct, 0)}%`,
      ],
    };
  },
  content: {
    formula: [
      'Snow load (lb/ft²) = depth in feet × density (lb/ft³)',
      'Total weight (lb) = snow load × roof area (ft²)',
      'Share of design load = snow load ÷ design load × 100',
    ],
    body: [
      'A foot of snow can weigh anywhere from about 5 to 25 pounds per square foot, because snow is mostly trapped air. Fresh powder is light. Wet, settled or rain-soaked snow is several times heavier, and ice weighs about 57 pounds per cubic foot.',
      'Pick the snow type that best matches what is on your roof. Depth matters, but density matters just as much: 12 inches of fresh powder is 5 lb/ft², while 12 inches of packed snow is 25.',
      'Roofs are designed for a snow load set by local building code, which depends on your ground snow load and roof shape. Ask your building department for yours. This tool gives a rough weight only; it does not check whether your roof is safe.',
    ],
    faq: [
      { q: 'How much does snow weigh on a roof?', a: '12 inches of settled snow at 15 lb/ft³ weighs 12 ÷ 12 × 15 = 15 lb/ft². Over 1,500 ft² that is 22,500 lb, or 11.25 US tons.' },
      { q: 'Is that safe for my roof?', a: 'It depends on the roof design load. Against a 20 lb/ft² design load, 15 lb/ft² is 75%. Drifts and uneven loads can exceed the average, so ask a professional if you are unsure.' },
      { q: 'Why does wet snow matter so much?', a: 'Water makes snow denser. The same depth of wet snow can weigh two to five times as much as dry powder.' },
      { q: 'Does this use the sloped roof area?', a: 'No. Use the flat footprint under the snow. That matches how snow loads are normally stated.' },
    ],
    sources: [
      { label: 'NSIDC: All about snow', url: 'https://nsidc.org/learn/parts-cryosphere/snow' },
      { label: 'NOAA National Weather Service', url: 'https://www.weather.gov/' },
    ],
  },
  related: ['snow-water-equivalent', 'snow-removal-payback', 'roofing'],
  examples: [
    // 12/12*15 = 15 psf; *1500 = 22500 lb; /2000 = 11.25 tons; 15/20 = 75%
    { values: { depth: 12, type: 'settled', area: 1500, design: 20 }, expect: { psf: 15, total: 22500, tons: 11.25, pct: 75 }, tolerance: 1e-9 },
    // 24 in wet: 2*10 = 20 psf; *1000 = 20000 lb; 10 tons; 20/40 = 50%
    { values: { depth: 24, type: 'wet', area: 1000, design: 40 }, expect: { psf: 20, total: 20000, tons: 10, pct: 50 }, tolerance: 1e-9 },
  ],
});
