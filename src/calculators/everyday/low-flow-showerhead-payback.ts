import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'low-flow-showerhead-payback',
  title: 'Low-Flow Showerhead Payback Calculator',
  category: 'everyday',
  description: 'Work out the water and water-heating money a low-flow showerhead saves each year, and how many months it takes to pay back the price of the new head.',
  keywords: ['low flow showerhead savings', 'showerhead payback', 'water saving shower head', 'gallons saved per year shower', 'shower water cost'],
  updated: '2026-12-11',
  inputs: [
    { id: 'showers', label: 'Showers per day (whole household)', type: 'number', default: 3, min: 0, step: 0.5, info: 'Total showers taken by everyone in the home in a day.' },
    { id: 'minutes', label: 'Minutes per shower', type: 'number', default: 8, min: 0, step: 0.5, info: 'Average shower length.' },
    { id: 'oldGpm', label: 'Current flow', type: 'number', suffix: 'gal/min', default: 2.5, min: 0.1, step: 0.1, info: 'Flow of your present showerhead. Many older heads are 2.5 gallons per minute.' },
    { id: 'newGpm', label: 'New flow', type: 'number', suffix: 'gal/min', default: 1.5, min: 0.1, step: 0.1, info: 'Flow of the low-flow head, printed on its box.' },
    { id: 'water', label: 'Water and sewer price per 1,000 gallons', type: 'number', prefix: '$', default: 10, min: 0, step: 0.5, info: 'From your water bill. Include sewer charges if they follow your water use.' },
    { id: 'heat', label: 'Heating cost per gallon', type: 'number', prefix: '$', default: 0.015, min: 0, step: 0.001, info: 'Your estimate of the energy cost to heat the hot share of a gallon of shower water.' },
    { id: 'price', label: 'Price of the new showerhead', type: 'number', prefix: '$', default: 25, min: 0, step: 1, info: 'What the new head costs.' },
  ],
  outputs: [
    { id: 'saveYear', label: 'Saving per year', format: 'currency', primary: true, info: 'Water saved plus heating saved over a year.' },
    { id: 'gallons', label: 'Gallons saved per year', format: 'number', precision: 0, info: 'Showers × 365 × minutes × (old flow − new flow).' },
    { id: 'waterSave', label: 'Water and sewer saving', format: 'currency', info: 'Gallons saved ÷ 1,000 × price per 1,000 gallons.' },
    { id: 'heatSave', label: 'Heating saving', format: 'currency', info: 'Gallons saved × heating cost per gallon.' },
    { id: 'payback', label: 'Payback', format: 'number', precision: 1, suffix: 'months', info: 'Price ÷ monthly saving.' },
  ],
  compute: (v) => {
    const showers = num(v.showers), minutes = num(v.minutes), oldGpm = num(v.oldGpm), newGpm = num(v.newGpm);
    const water = num(v.water), heat = num(v.heat), price = num(v.price);
    if ([showers, minutes, oldGpm, newGpm, water, heat, price].some((x) => x === null)) return { saveYear: null };
    if (showers! < 0 || minutes! < 0 || oldGpm! <= 0 || newGpm! <= 0 || water! < 0 || heat! < 0 || price! < 0) {
      return { saveYear: null, error: 'Enter flows above 0 and all other values of 0 or more.' };
    }
    if (newGpm! >= oldGpm!) return { saveYear: null, error: 'The new showerhead needs a lower flow than the current one to save anything.' };
    const oldGal = showers! * 365 * minutes! * oldGpm!;
    const newGal = showers! * 365 * minutes! * newGpm!;
    const gallons = oldGal - newGal;
    const waterSave = (gallons / 1000) * water!;
    const heatSave = gallons * heat!;
    const saveYear = waterSave + heatSave;
    if (saveYear <= 0) return { saveYear: null, error: 'There is nothing to save with these numbers. Add some showers, minutes and prices above 0.' };
    const payback = price! / (saveYear / 12);
    return {
      saveYear, gallons, waterSave, heatSave, payback,
      tone: 'good' as const,
      badge: price! === 0 ? 'No upfront cost' : `Pays back in ${fmt(payback, 1)} months`,
      note: `Cutting flow from ${fmt(oldGpm!, 1)} to ${fmt(newGpm!, 1)} gallons a minute saves ${fmt(gallons, 0)} gallons a year, worth $${fmt(saveYear)}. Pressure feel and how long you stand in the shower are not counted.`,
      chart: {
        type: 'bar',
        title: 'Gallons used per year',
        categories: ['Current head', 'New head'],
        series: [{ name: 'Gallons', values: [oldGal, newGal] }],
        format: { format: 'number' },
        highlight: 1,
      },
      steps: [
        `Gallons saved = ${fmt(showers!, 1)} × 365 × ${fmt(minutes!, 1)} min × (${fmt(oldGpm!, 1)} − ${fmt(newGpm!, 1)}) = ${fmt(gallons, 0)}`,
        `Water and sewer = ${fmt(gallons, 0)} ÷ 1,000 × $${fmt(water!)} = $${fmt(waterSave)}`,
        `Heating = ${fmt(gallons, 0)} × $${fmt(heat!, 3)} = $${fmt(heatSave)}`,
        `Saving = $${fmt(waterSave)} + $${fmt(heatSave)} = $${fmt(saveYear)}`,
        `Payback = $${fmt(price!)} ÷ ($${fmt(saveYear)} ÷ 12) = ${fmt(payback, 1)} months`,
      ],
    };
  },
  content: {
    formula: [
      'Gallons saved a year = showers a day × 365 × minutes × (old flow − new flow)',
      'Water saving = gallons saved ÷ 1,000 × price per 1,000 gallons',
      'Heating saving = gallons saved × heating cost per gallon',
      'Payback months = showerhead price ÷ (yearly saving ÷ 12)',
    ],
    body: [
      'A showerhead is rated in gallons per minute, so using less flow for the same time uses less water and less hot water. This calculator multiplies your showers, their length and the drop in flow to get gallons saved, then prices the water and the heating separately.',
      'The heating cost per gallon is your own estimate and depends on your fuel and water heater. If you are unsure, set it to 0 to see a water-only saving. The sewer part of your bill only counts if it is charged by the gallon.',
      'Whether a lower flow feels good enough is personal, and some people shower longer with a weaker spray. Only money is counted. Everything runs in your browser and nothing is stored.',
    ],
    faq: [
      { q: 'How many gallons does a low-flow head save?', a: 'With the defaults, 3 showers × 365 days × 8 minutes × 1.0 gallon per minute less is 8,760 gallons a year.' },
      { q: 'What is that worth in water?', a: '8,760 gallons at $10 per 1,000 is $87.60 a year.' },
      { q: 'What is the heating saving?', a: '8,760 gallons at $0.015 is $131.40 a year, so water and heating together save $219.00.' },
      { q: 'How fast does a $25 showerhead pay back?', a: '$219.00 a year is $18.25 a month, so $25 pays back in about 1.4 months.' },
    ],
  },
  related: ['shower-cost', 'hot-water-showers-per-tank', 'faucet-drip-cost'],
  examples: [
    // gal old 3*365*8*2.5=21900; new 13140; saved 8760; water 8.76*10=87.6; heat 8760*.015=131.4; save 219; payback 25/(219/12)=1.369863
    { values: { showers: 3, minutes: 8, oldGpm: 2.5, newGpm: 1.5, water: 10, heat: 0.015, price: 25 }, expect: { gallons: 8760, waterSave: 87.6, heatSave: 131.4, saveYear: 219, payback: 1.36986301369863 }, tolerance: 1e-6 },
    // old 2*365*10*2=14600; new 10950; saved 3650; water 3.65*8=29.2; heat 3650*.01=36.5; save 65.7; payback 30/(65.7/12)=5.479452
    { values: { showers: 2, minutes: 10, oldGpm: 2, newGpm: 1.5, water: 8, heat: 0.01, price: 30 }, expect: { gallons: 3650, waterSave: 29.2, heatSave: 36.5, saveYear: 65.7, payback: 5.47945205479452 }, tolerance: 1e-6 },
  ],
});
