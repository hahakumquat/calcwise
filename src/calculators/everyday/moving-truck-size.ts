import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { pct } from '../../lib/helpers/finance';

const fmt = (n: number, d = 0) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
const TRUCKS = [
  { id: 'cap10', ft: 10 },
  { id: 'cap15', ft: 15 },
  { id: 'cap17', ft: 17 },
  { id: 'cap20', ft: 20 },
  { id: 'cap26', ft: 26 },
];
const capInfo = 'An editable assumption: typical advertised cargo space. Confirm the exact figure with the rental company.';

export default defineCalculator({
  slug: 'moving-truck-size',
  title: 'What Size Moving Truck Do I Need?',
  category: 'everyday',
  description: 'Work out what size moving truck you need from furnished rooms and boxes, with a packing buffer, then see the smallest truck that fits and how full it will be.',
  keywords: ['what size moving truck do i need', 'moving truck size calculator', 'how big a truck for 2 bedroom', 'moving truck size by rooms', 'how many cubic feet is my move', 'u-haul size estimate'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'rooms', label: 'Furnished rooms', type: 'number', default: 2, min: 0, step: 1, info: 'Count bedrooms, living room, dining room, office. Skip empty rooms.' },
    { id: 'cfRoom', label: 'Cubic feet per furnished room', type: 'number', suffix: 'cu ft', default: 300, min: 0, step: 10, info: 'An editable rule of thumb. Use less for a sparse room and more for a packed one.' },
    { id: 'boxes', label: 'Boxes', type: 'number', default: 40, min: 0, step: 1, info: 'Use the moving boxes calculator if you are not sure.' },
    { id: 'cfBox', label: 'Cubic feet per box', type: 'number', suffix: 'cu ft', default: 3, min: 0, step: 0.1, info: 'A medium box is about 3 cu ft. Small is about 1.5 and large about 4.5.' },
    { id: 'buffer', label: 'Packing buffer', type: 'number', suffix: '%', default: 15, min: 0, max: 100, step: 1, info: 'Extra room for awkward shapes and gaps you cannot pack tight.' },
    { id: 'cap10', label: '10 ft truck capacity', type: 'number', suffix: 'cu ft', default: 402, min: 1, step: 1, info: capInfo },
    { id: 'cap15', label: '15 ft truck capacity', type: 'number', suffix: 'cu ft', default: 764, min: 1, step: 1, info: capInfo },
    { id: 'cap17', label: '17 ft truck capacity', type: 'number', suffix: 'cu ft', default: 865, min: 1, step: 1, info: capInfo },
    { id: 'cap20', label: '20 ft truck capacity', type: 'number', suffix: 'cu ft', default: 1016, min: 1, step: 1, info: capInfo },
    { id: 'cap26', label: '26 ft truck capacity', type: 'number', suffix: 'cu ft', default: 1682, min: 1, step: 1, info: capInfo },
  ],
  outputs: [
    { id: 'need', label: 'Space you need', format: 'number', precision: 2, suffix: 'cu ft', info: '(Rooms × cu ft per room + boxes × cu ft per box) × (1 + buffer).' },
    { id: 'truck', label: 'Smallest truck that fits', format: 'text', primary: true, info: 'The smallest truck whose capacity is at least the space you need.' },
    { id: 'spare', label: 'Spare space', format: 'number', precision: 2, suffix: 'cu ft', info: 'Truck capacity minus the space you need.' },
    { id: 'fill', label: 'How full the truck gets', format: 'number', precision: 4, info: 'Space needed ÷ truck capacity, as a fraction. 0.9572 means about 95.7% full.' },
  ],
  compute: (v) => {
    const vals = ['rooms', 'cfRoom', 'boxes', 'cfBox', 'buffer', ...TRUCKS.map((t) => t.id)].map((k) => num(v[k]));
    if (vals.some((x) => x === null)) return { need: null };
    const [rooms, cfRoom, boxes, cfBox, bufPct, ...caps] = vals as number[];
    if (rooms < 0 || cfRoom < 0 || boxes < 0 || cfBox < 0 || bufPct < 0) return { need: null, error: 'Rooms, boxes, sizes and the buffer cannot be negative.' };
    if (caps.some((c) => c <= 0)) return { need: null, error: 'Every truck capacity must be above zero.' };
    const raw = rooms * cfRoom + boxes * cfBox;
    if (raw <= 0) return { need: null, error: 'Enter at least one furnished room or box to size a truck.' };
    const need = Math.round(raw * (1 + bufPct / 100) * 1e6) / 1e6;
    const list = TRUCKS.map((t, i) => ({ ft: t.ft, cap: caps[i] })).sort((a, b) => a.cap - b.cap);
    const steps = [
      `Furniture = ${fmt(rooms, 1)} × ${fmt(cfRoom, 1)} = ${fmt(rooms * cfRoom, 1)} cu ft`,
      `Boxes = ${fmt(boxes, 1)} × ${fmt(cfBox, 2)} = ${fmt(boxes * cfBox, 1)} cu ft`,
      `Need = ${fmt(raw, 1)} × (1 + ${fmt(bufPct / 100, 2)}) = ${fmt(need, 2)} cu ft`,
    ];
    const chartFor = (hi: number) => ({
      type: 'bar' as const,
      title: 'Space needed vs truck capacity (cu ft)',
      categories: ['Your move', ...list.map((t) => `${t.ft} ft`)],
      series: [{ name: 'cu ft', values: [need, ...list.map((t) => t.cap)] }],
      format: { format: 'integer' as const },
      highlight: hi,
    });
    const fit = list.find((t) => t.cap >= need);
    const note = 'Capacities are typical advertised cargo space and can differ by company and model. Confirm with the rental company, and add a size up if you have bulky or heavy items.';
    if (!fit) {
      const big = list[list.length - 1];
      const loads = Math.ceil(need / big.cap);
      steps.push(`Largest truck = ${big.ft} ft at ${fmt(big.cap)} cu ft`, `Loads = ${fmt(need, 2)} ÷ ${fmt(big.cap)} = ${fmt(need / big.cap, 2)}, rounded up to ${loads}`);
      return {
        need, truck: `${loads} loads of ${big.ft} ft`, spare: loads * big.cap - need, fill: need / (loads * big.cap),
        tone: 'warn', badge: `More than one ${big.ft} ft truck`,
        note: `This is more than the largest truck listed. Plan ${loads} loads, two trucks, or a portable container. ${note}`,
        chart: chartFor(0), steps,
      };
    }
    const spare = fit.cap - need;
    const fill = need / fit.cap;
    steps.push(
      `Smallest truck with at least ${fmt(need, 2)} cu ft = ${fit.ft} ft (${fmt(fit.cap)} cu ft)`,
      `Spare = ${fmt(fit.cap)} − ${fmt(need, 2)} = ${fmt(spare, 2)} cu ft`,
      `Fill = ${fmt(need, 2)} ÷ ${fmt(fit.cap)} = ${fmt(fill, 4)} (${pct(fill, 1)})`,
    );
    return {
      need, truck: `${fit.ft} ft truck`, spare, fill,
      tone: fill <= 0.9 ? 'good' : fill <= 0.97 ? 'ok' : 'warn',
      badge: fill > 0.97 ? `${fit.ft} ft, a very tight fit` : `${fit.ft} ft truck`,
      note: fill > 0.9 ? `The truck would be ${pct(fill, 1)} full, which leaves little room for error. Consider the next size up. ${note}` : note,
      chart: chartFor(list.indexOf(fit) + 1),
      steps,
    };
  },
  content: {
    formula: [
      'Need (cu ft) = (furnished rooms × cu ft per room + boxes × cu ft per box) × (1 + buffer)',
      'Truck = the smallest capacity that is at least the need',
      'Spare = capacity − need',
      'Fill = need ÷ capacity',
      'If the need exceeds the largest truck: loads = need ÷ largest capacity, rounded up',
    ],
    body: [
      'Movers size a truck in cubic feet. This calculator adds up furniture and boxes, adds a packing buffer, and picks the smallest truck on the list that holds it all.',
      'Example: 2 furnished rooms at 300 cu ft is 600, and 40 boxes at 3 cu ft is 120. That is 720 cu ft. A 15% buffer makes it 828.00 cu ft. The smallest truck that holds it is the 17 ft, at 865 cu ft. Spare space is 37.00 cu ft, and the truck is 0.9572 full, about 95.7%.',
      'The 300 cu ft per room, the 3 cu ft per box and the truck capacities are editable assumptions, not a quote. The capacities are typical advertised cargo cubic feet. Rental companies and models differ, so confirm the figure with the company you rent from before you book.',
      'A fill near 1 leaves no room for error. If you are above about 90% full, think about the next size up, or a second trip. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What size truck do I need for a 2 bedroom home?', a: 'It depends on how much you own. With the defaults (2 furnished rooms, 40 boxes, 15% buffer) the need is 828.00 cu ft and the smallest truck that fits is the 17 ft, with 37.00 cu ft to spare. Change the rooms and boxes to match your home.' },
      { q: 'Are the truck capacities exact?', a: 'No. They are typical advertised cargo cubic feet and you can edit them. Confirm the figure with the rental company.' },
      { q: 'Why add a packing buffer?', a: 'Furniture has awkward shapes and you cannot pack every gap. The default 15% adds that room. In the example it turns 720 cu ft into 828.00 cu ft.' },
      { q: 'What does the fill number mean?', a: 'It is space needed divided by truck capacity. In the example 828 ÷ 865 = 0.9572, so the truck is about 95.7% full. Close to 1 means little room for error.' },
      { q: 'What if I need more than the largest truck?', a: 'The result shows how many loads of the 26 ft truck you need, rounded up. Two trucks, two trips or a portable container may work better.' },
    ],
    sources: [
      { label: 'US DOT FMCSA: Protect Your Move', url: 'https://www.fmcsa.dot.gov/protect-your-move' },
    ],
  },
  related: ['moving-boxes-needed', 'moving-cost', 'storage-unit-break-even', 'rental-car-total-cost'],
  examples: [
    // furniture 2*300=600; boxes 40*3=120; raw 720; need 720*1.15=828; 17 ft (865); spare 37; fill 828/865=0.957225
    { values: { rooms: 2, cfRoom: 300, boxes: 40, cfBox: 3, buffer: 15, cap10: 402, cap15: 764, cap17: 865, cap20: 1016, cap26: 1682 }, expect: { need: 828, truck: '17 ft truck', spare: 37, fill: 0.9572 }, tolerance: 0.001 },
    // raw 300+30=330; need 330*1.1=363; smallest >=363 is 10 ft (402); spare 39; fill 363/402=0.902985
    { values: { rooms: 1, cfRoom: 300, boxes: 20, cfBox: 1.5, buffer: 10, cap10: 402, cap15: 764, cap17: 865, cap20: 1016, cap26: 1682 }, expect: { need: 363, truck: '10 ft truck', spare: 39, fill: 0.902985 }, tolerance: 0.001 },
    // raw 6*300+100*3=2100; need 2100*1.1=2310; > 1682 so ceil(2310/1682)=2 loads; spare 2*1682-2310=1054; fill 2310/3364=0.686684
    { values: { rooms: 6, cfRoom: 300, boxes: 100, cfBox: 3, buffer: 10, cap10: 402, cap15: 764, cap17: 865, cap20: 1016, cap26: 1682 }, expect: { need: 2310, truck: '2 loads of 26 ft', spare: 1054, fill: 0.686684 }, tolerance: 0.001 },
  ],
});
