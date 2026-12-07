import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { ceilSafe } from '../../lib/helpers/everyday';

export default defineCalculator({
  slug: 'lasagna-noodle-count',
  title: 'Lasagna Noodle Count Calculator for Your Pan',
  category: 'food',
  description: 'Work out how many lasagna noodles fit in your pan per layer, how many you need in total and how many boxes to buy, with the spare noodles left over.',
  keywords: ['how many lasagna noodles do I need', 'lasagna noodles per layer', 'lasagna noodle calculator', 'how many boxes of lasagna noodles', '9x13 lasagna noodles'],
  updated: '2026-12-02',
  inputs: [
    { id: 'panL', label: 'Pan length', type: 'number', default: 13, min: 1, max: 40, step: 0.5, suffix: 'in', info: 'Inside length of the baking pan. A 9x13 pan is 13 inches long.' },
    { id: 'panW', label: 'Pan width', type: 'number', default: 9, min: 1, max: 40, step: 0.5, suffix: 'in', info: 'Inside width of the pan.' },
    { id: 'noodleW', label: 'Noodle width', type: 'number', default: 3, min: 0.5, max: 12, step: 0.25, suffix: 'in', info: 'Width of one cooked noodle. Check the box, many are about 3 inches.' },
    { id: 'noodleL', label: 'Noodle length', type: 'number', default: 10, min: 1, max: 24, step: 0.5, suffix: 'in', info: 'Length of one noodle, often about 10 inches.' },
    { id: 'layers', label: 'Layers', type: 'number', default: 3, min: 1, max: 12, step: 1, info: 'Noodle layers in the lasagna.' },
    { id: 'perBox', label: 'Noodles per box', type: 'number', default: 12, min: 1, max: 100, step: 1, info: 'Count printed on the box.' },
  ],
  outputs: [
    { id: 'perLayer', label: 'Noodles per layer', format: 'integer', info: 'Noodles across times noodles along, each rounded up.' },
    { id: 'total', label: 'Noodles needed', format: 'integer', primary: true, info: 'Noodles per layer times layers.' },
    { id: 'boxes', label: 'Boxes to buy', format: 'integer', info: 'Total noodles divided by noodles per box, rounded up.' },
    { id: 'spare', label: 'Spare noodles', format: 'integer', info: 'Noodles left over after the last box.' },
  ],
  compute: (v) => {
    const pl = num(v.panL), pw = num(v.panW), nw = num(v.noodleW), nl = num(v.noodleL), ly = num(v.layers), pb = num(v.perBox);
    if (pl === null || pw === null || nw === null || nl === null || ly === null || pb === null) return { total: null };
    if (pl <= 0 || pw <= 0 || nw <= 0 || nl <= 0 || ly <= 0 || pb <= 0) return { total: null, error: 'Enter sizes and counts above zero.' };
    if (pl > 40 || pw > 40 || nw > 12 || nl > 24 || ly > 12 || pb > 100) return { total: null, error: 'One of the values is outside the usual range. Check the pan size, layers and box count.' };
    if (!Number.isInteger(ly) || !Number.isInteger(pb)) return { total: null, error: 'Layers and noodles per box must be whole numbers.' };
    const across = ceilSafe(pw / nw);
    const along = ceilSafe(pl / nl);
    const perLayer = across * along;
    const total = perLayer * ly;
    const boxes = ceilSafe(total / pb);
    const spare = boxes * pb - total;
    return {
      perLayer, total, boxes, spare,
      tone: 'good',
      badge: `${boxes} ${boxes === 1 ? 'box' : 'boxes'}`,
      note: 'Assumes you break extra noodles to fill the gaps at the edges. If you would rather not break any, buy one extra box.',
      chart: {
        type: 'bar',
        title: 'Noodles',
        categories: ['Per layer', 'Needed', 'Bought', 'Spare'],
        series: [{ name: 'Noodles', values: [perLayer, total, boxes * pb, spare] }],
        format: { format: 'integer' },
      },
      steps: [
        `Across = ceiling of ${pw} ÷ ${nw} = ${across}; along = ceiling of ${pl} ÷ ${nl} = ${along}`,
        `Per layer = ${across} × ${along} = ${perLayer}; total = ${perLayer} × ${ly} = ${total}`,
        `Boxes = ceiling of ${total} ÷ ${pb} = ${boxes}; spare = ${boxes} × ${pb} − ${total} = ${spare}`,
      ],
    };
  },
  content: {
    formula: ['Across = ceiling of pan width ÷ noodle width', 'Along = ceiling of pan length ÷ noodle length', 'Total = across × along × layers', 'Boxes = ceiling of total ÷ noodles per box'],
    body: [
      'Lay noodles side by side across the width of the pan, then see how many lengths fit along the pan. Round each up, because you break or overlap a noodle to fill a partial gap.',
      'Multiply by the number of layers for the total, then divide by the noodles in a box and round up to get the boxes to buy.',
      'The defaults describe a 9x13 pan, 3 by 10 inch noodles, 3 layers and 12 noodles to a box. Noodle sizes differ by brand, so change them to match yours.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['In a 13 by 9 inch pan, 9 ÷ 3 = 3 noodles fit across and 13 ÷ 10 rounds up to 2 along, so each layer takes 6 noodles. Three layers is 18 noodles. With 12 per box you buy 2 boxes (24 noodles) and have 6 spare.'],
      },
    ],
    faq: [
      { q: 'How many lasagna noodles do I need for a 9x13 pan?', a: 'With 3 by 10 inch noodles, 6 per layer, so 18 for 3 layers. That is 2 boxes of 12, with 6 spare.' },
      { q: 'How many noodles per layer?', a: 'Divide the pan width by the noodle width and the pan length by the noodle length, round each up and multiply. A 13 by 9 pan takes 3 × 2 = 6.' },
      { q: 'Why round up?', a: 'A partial gap still needs a piece of noodle. Broken pieces fill the rest.' },
      { q: 'Does it work for no-boil noodles?', a: 'Yes, but no-boil sheets are often smaller and fewer per box, so enter the size and count from your box.' },
    ],
  },
  related: ['dry-pasta-portions', 'party-food-quantity', 'baking-pan-converter', 'dumpling-wrapper-count'],
  examples: [
    // across ceil(9/3)=3; along ceil(13/10)=2; 6/layer; 18; ceil(18/12)=2 boxes; 24-18=6
    { values: { panL: 13, panW: 9, noodleW: 3, noodleL: 10, layers: 3, perBox: 12 }, expect: { perLayer: 6, total: 18, boxes: 2, spare: 6 } },
  ],
});
