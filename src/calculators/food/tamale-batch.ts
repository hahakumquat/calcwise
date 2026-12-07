import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { ceilSafe } from '../../lib/helpers/everyday';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'tamale-batch',
  title: 'Tamale Batch Calculator: Masa and Husks',
  category: 'food',
  description: 'Find how much masa dough, filling and how many corn husks you need for a tamale party, plus the number of steamer batches and total steaming time.',
  keywords: ['how many tamales per person', 'how much masa for 4 dozen tamales', 'tamale calculator', 'how many corn husks for tamales', 'tamale steaming time'],
  updated: '2026-12-01',
  inputs: [
    { id: 'guests', label: 'Guests', type: 'number', default: 12, min: 1, step: 1, info: 'How many people you are feeding.' },
    { id: 'each', label: 'Tamales per guest', type: 'number', default: 4, min: 0.5, step: 0.5, info: 'Three to four each is a common amount when there are other dishes.' },
    { id: 'doughOz', label: 'Dough per tamale (editable)', type: 'number', default: 3, min: 0.5, step: 0.25, suffix: 'oz', info: 'Ounces of masa dough in one tamale. Sizes and recipes vary, so change it to match yours.' },
    { id: 'fillOz', label: 'Filling per tamale (editable)', type: 'number', default: 1.5, min: 0.25, step: 0.25, suffix: 'oz', info: 'Ounces of cooked filling in one tamale. Change it to match your recipe.' },
    { id: 'spare', label: 'Spare husks', type: 'number', default: 10, min: 0, step: 5, suffix: '%', info: 'Extra husks for tears and tying strips.' },
    { id: 'batchSize', label: 'Tamales per steamer batch', type: 'number', default: 36, min: 1, step: 1, info: 'How many tamales fit in your steamer pot at once.' },
    { id: 'steamMin', label: 'Steaming minutes per batch', type: 'number', default: 60, min: 1, step: 5, suffix: 'min', info: 'How long one batch steams. Follow your recipe.' },
  ],
  outputs: [
    { id: 'tamales', label: 'Tamales to make', format: 'integer', primary: true, info: 'Guests × tamales per guest, rounded up.' },
    { id: 'dozens', label: 'Dozens', format: 'number', precision: 1, info: 'Tamales ÷ 12.' },
    { id: 'doughLb', label: 'Masa dough', format: 'number', precision: 2, suffix: 'lb', info: 'Tamales × dough ounces ÷ 16.' },
    { id: 'fillLb', label: 'Filling', format: 'number', precision: 2, suffix: 'lb', info: 'Tamales × filling ounces ÷ 16.' },
    { id: 'husks', label: 'Corn husks', format: 'integer', info: 'Tamales × (1 + spare share), rounded up.' },
    { id: 'batches', label: 'Steamer batches', format: 'integer', info: 'Tamales ÷ tamales per batch, rounded up.' },
    { id: 'steamTotal', label: 'Total steaming time', format: 'integer', suffix: 'min', info: 'Batches × minutes per batch.' },
  ],
  compute: (v) => {
    const g = num(v.guests), e = num(v.each), d = num(v.doughOz), f = num(v.fillOz), s = num(v.spare), b = num(v.batchSize), m = num(v.steamMin);
    if (g === null || e === null || d === null || f === null || s === null || b === null || m === null || g <= 0 || e <= 0 || d <= 0 || f <= 0 || s < 0 || b <= 0 || m <= 0) return { tamales: null };
    const tamales = ceilSafe(g * e);
    const dozens = tamales / 12;
    const doughLb = (tamales * d) / 16;
    const fillLb = (tamales * f) / 16;
    const husks = ceilSafe(tamales * (1 + s / 100));
    const batches = ceilSafe(tamales / b);
    const steamTotal = batches * m;
    return {
      tamales, dozens, doughLb, fillLb, husks, batches, steamTotal,
      tone: 'good',
      badge: `${tamales} tamales`,
      note: 'Sizes and recipes vary, so the defaults are editable. For the rest of the menu, see the party food quantity and holiday sides calculators.',
      chart: {
        type: 'bar',
        title: 'Ingredients by weight (lb)',
        categories: ['Masa dough', 'Filling'],
        series: [{ name: 'Pounds', values: [+doughLb.toFixed(2), +fillLb.toFixed(2)] }],
        format: { format: 'number', suffix: 'lb' },
      },
      steps: [
        `Tamales = ${fmt(g, 0)} × ${fmt(e)} = ${tamales} (${fmt(dozens, 1)} dozen)`,
        `Dough = ${tamales} × ${fmt(d)} oz ÷ 16 = ${fmt(doughLb)} lb; filling = ${tamales} × ${fmt(f)} oz ÷ 16 = ${fmt(fillLb)} lb`,
        `Husks = ${tamales} × ${fmt(1 + s / 100, 2)} = ${fmt(tamales * (1 + s / 100))}, rounded up to ${husks}`,
        `Batches = ${tamales} ÷ ${fmt(b, 0)}, rounded up to ${batches}; steaming = ${batches} × ${fmt(m, 0)} = ${steamTotal} min`,
      ],
    };
  },
  content: {
    formula: ['Tamales = guests × tamales per guest', 'Dough or filling (lb) = tamales × ounces each ÷ 16', 'Husks = ceiling of tamales × (1 + spare share)', 'Steaming minutes = ceiling of tamales ÷ batch size × minutes per batch'],
    body: [
      'Multiply guests by tamales each, then work out the dough and filling by weight from the ounces in one tamale. Round husks and steamer batches up, because you cannot buy part of a husk or run part of a batch.',
      'Example: 12 guests at 4 each is 48 tamales, or 4 dozen. At 3 ounces of dough that is 9.00 pounds of masa dough, and at 1.5 ounces of filling it is 4.50 pounds. With 10% spare husks you need 53 (48 × 1.1 is 52.8), and a 36-tamale steamer means 2 batches, 120 minutes of steaming at 60 minutes each.',
      'Tamale size, masa recipe and steamer vary, so change the ounces and batch size to match your own. See the party food quantity calculator and the holiday sides portions calculator for the rest of the table.',
    ],
    faq: [
      { q: 'How much masa for 4 dozen tamales?', a: '48 tamales at 3 ounces of dough each is 9.00 pounds of masa dough. Change the dough per tamale if yours are bigger or smaller.' },
      { q: 'How many tamales per person?', a: 'The default is 4 each. Use fewer if you are serving a lot of other food.' },
      { q: 'How many corn husks do I need?', a: 'For 48 tamales with 10% spare you need 53 husks, because 48 × 1.1 is 52.8, rounded up.' },
      { q: 'How long will steaming take?', a: '48 tamales in a 36-tamale steamer is 2 batches. At 60 minutes a batch that is 120 minutes in total.' },
    ],
  },
  related: ['party-food-quantity', 'holiday-sides-portions', 'overnight-oats-batch'],
  examples: [
    // 12x4=48; 48x3/16=9; 48x1.5/16=4.5; ceil(52.8)=53; ceil(48/36)=2; 2x60=120
    { values: { guests: 12, each: 4, doughOz: 3, fillOz: 1.5, spare: 10, batchSize: 36, steamMin: 60 }, expect: { tamales: 48, dozens: 4, doughLb: 9, fillLb: 4.5, husks: 53, batches: 2, steamTotal: 120 }, tolerance: 1e-9 },
  ],
});
