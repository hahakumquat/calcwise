import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
const MM_PER_IN = 25.4;

export default defineCalculator({
  slug: 'bike-chain-length',
  title: 'Bike Chain Length Calculator',
  category: 'sports',
  description: 'Work out how many links your bike chain needs from chainstay length, big chainring and big cog teeth, using the classic 1/2 inch pitch rule.',
  keywords: ['bike chain length', 'bicycle chain length calculator', 'how many links bike chain', 'chain links calculator', 'chainstay chain length', 'single speed chain length'],
  updated: '2026-11-29',
  popular: false,
  inputs: [
    { id: 'unit', label: 'Chainstay unit', type: 'select', segmented: true, default: 'in', options: [{ value: 'in', label: 'Inches' }, { value: 'mm', label: 'Millimetres' }], info: 'Pick the unit you measured the chainstay in.' },
    { id: 'stay', label: 'Chainstay length', type: 'number', default: 16.5, min: 1, max: 1000, step: 0.1, info: 'Distance between the centre of the bottom bracket and the centre of the rear axle (rear dropout), measured along the chainstay. Many bikes are 16 to 17.5 inches (410 to 445 mm).' },
    { id: 'ring', label: 'Big chainring teeth', type: 'number', default: 52, min: 1, max: 100, step: 1, info: 'Teeth on the largest front chainring (or the only one on a single-ring bike).' },
    { id: 'cog', label: 'Big rear cog teeth', type: 'number', default: 11, min: 1, max: 60, step: 1, info: 'Teeth on the largest rear cog the chain will use. On a standard cassette that is the biggest sprocket; the default of 11 is only a placeholder, so change it to your cassette.' },
    { id: 'extra', label: 'Extra links', type: 'number', default: 0, min: -20, max: 20, step: 1, info: 'Optional links to add (or remove with a negative number) after you check the length on the bike. Zero follows the rule as written.' },
  ],
  outputs: [
    { id: 'buy', label: 'Links to use (even number)', format: 'integer', primary: true, info: 'Raw link count rounded up to the next even number, because standard chain is joined from pairs of links.' },
    { id: 'links', label: 'Links before rounding', format: 'number', precision: 2, info: 'Chain length in inches times 2, plus any extra links. One link of 1/2 inch pitch chain is 0.5 inch.' },
    { id: 'inches', label: 'Chain length', format: 'number', precision: 2, suffix: 'in', info: '2 × chainstay + (big ring + big cog) ÷ 4 + 1, in inches.' },
    { id: 'mm', label: 'Chain length', format: 'number', precision: 0, suffix: 'mm', info: 'The same length in millimetres.' },
  ],
  compute: (v) => {
    const stay = num(v.stay), ring = num(v.ring), cog = num(v.cog), extra = num(v.extra) ?? 0;
    const unit = v.unit === 'mm' ? 'mm' : 'in';
    if (stay === null || stay <= 0) return { buy: null, error: 'Enter the chainstay length above zero.' };
    if (ring === null || ring < 1 || ring > 100 || !Number.isInteger(ring)) return { buy: null, error: 'Enter the big chainring teeth as a whole number from 1 to 100.' };
    if (cog === null || cog < 1 || cog > 60 || !Number.isInteger(cog)) return { buy: null, error: 'Enter the big cog teeth as a whole number from 1 to 60.' };
    if (!Number.isInteger(extra) || extra < -20 || extra > 20) return { buy: null, error: 'Extra links must be a whole number from -20 to 20.' };
    const stayIn = unit === 'mm' ? stay / MM_PER_IN : stay;
    if (stayIn > 40) return { buy: null, error: 'That chainstay is too long for a bicycle. Check the unit.' };
    const inches = 2 * stayIn + (ring + cog) / 4 + 1;
    const links = inches * 2 + extra;
    const buy = Math.ceil(links / 2 - 1e-9) * 2;
    const evenLinks = (c: number) => Math.ceil(((2 * stayIn + (ring + c) / 4 + 1) * 2 + extra) / 2 - 1e-9) * 2;
    const cogs = Array.from(new Set([11, 25, 28, 32, 36, cog])).sort((a, b) => a - b);
    return {
      buy,
      links,
      inches,
      mm: inches * MM_PER_IN,
      tone: 'ok',
      badge: `${buy} links`,
      note: `Start with ${buy} links (${fmt(links, 2)} before rounding up to an even number). This is a starting point: shift to the big ring and big cog without tension to check it on the bike.`,
      chart: {
        type: 'bar' as const,
        title: 'Links to use for other big cog sizes (same chainstay and ring)',
        categories: cogs.map((c) => `${c}T`),
        series: [{ name: 'Links', values: cogs.map((c) => evenLinks(c)) }],
        highlight: cogs.indexOf(cog),
      },
      steps: [
        `Chainstay = ${fmt(stayIn, 3)} in${unit === 'mm' ? ` (${fmt(stay, 1)} mm ÷ 25.4)` : ''}`,
        `Length = 2 × ${fmt(stayIn, 3)} + (${ring} + ${cog}) ÷ 4 + 1 = ${fmt(inches, 3)} in`,
        `Links = ${fmt(inches, 3)} × 2${extra ? ` + ${extra} extra` : ''} = ${fmt(links, 2)}`,
        `Round up to an even number = ${buy}`,
      ],
    };
  },
  content: {
    formula: [
      'Chain length (in) = 2 × chainstay (in) + (big ring teeth + big cog teeth) ÷ 4 + 1',
      'Links = chain length (in) × 2 (1/2 inch pitch), rounded up to an even number',
    ],
    body: [
      'Enter the chainstay length, the teeth on the big chainring and the teeth on the big rear cog. The calculator uses the well-known rule from Sheldon Brown for 1/2 inch pitch chain and rounds the link count up to an even number, because standard chain is made of pairs of links.',
      'Example: a 16.5 inch chainstay with a 52-tooth ring and an 11-tooth cog gives 2 × 16.5 + (52 + 11) ÷ 4 + 1 = 49.75 inches. That is 99.5 links, so you use 100.',
      'Treat the answer as a starting point. Frame geometry, derailleur capacity and a full-suspension bike all change what fits. Put the chain on the big ring and big cog (not through the derailleur) to check it, and remember to check the derailleur can take up the slack in the small-small gear. Everything runs in your browser and nothing is stored.',
    ],
    faq: [
      { q: 'How many links for a 16.5 inch chainstay, 52-tooth ring and 11-tooth cog?', a: 'The length is 2 × 16.5 + (52 + 11) ÷ 4 + 1 = 49.75 inches, which is 99.5 links. Round up to an even number and you get 100 links.' },
      { q: 'Why does the chain need an even number of links?', a: 'Standard chain alternates inner and outer links, so a joined loop needs an even count. Chains with a half link exist but are weaker, so round to the even number.' },
      { q: 'Does this work for 1/8 inch chain?', a: 'The rule is written for 1/2 inch pitch, which covers most road, mountain and single speed chains. Check the pitch of your chain before relying on it.' },
      { q: 'What are extra links for?', a: 'If the chain is slightly too short or long when you test it on the bike, add or remove links here to see the new total. Each link changes the length by half an inch.' },
      { q: 'How accurate is it?', a: 'It is a rule of thumb. Always test the result on the bike, especially for full-suspension frames and wide-range cassettes.' },
    ],
    sources: [
      { label: 'Sheldon Brown: Chain length', url: 'https://www.sheldonbrown.com/derailer-adjustment.html#chainlength' },
    ],
  },
  related: ['bike-gear-speed', 'cycling-power-to-weight', 'magic-number'],
  examples: [
    // 2*16.5 = 33; (52+11)/4 = 15.75; +1 => 49.75 in; links 99.5; even 100; mm 49.75*25.4 = 1263.65
    { values: { unit: 'in', stay: 16.5, ring: 52, cog: 11, extra: 0 }, expect: { inches: 49.75, links: 99.5, buy: 100, mm: 1263.65 }, tolerance: 1e-9 },
    // 2*17 = 34; (50+34)/4 = 21; +1 => 56 in; links 112; even 112
    { values: { unit: 'in', stay: 17, ring: 50, cog: 34, extra: 0 }, expect: { inches: 56, links: 112, buy: 112 }, tolerance: 1e-9 },
    // first example plus 2 extra links: 101.5 -> 102
    { values: { unit: 'in', stay: 16.5, ring: 52, cog: 11, extra: 2 }, expect: { links: 101.5, buy: 102 }, tolerance: 1e-9 },
    // 419.1 mm = 16.5 in
    { values: { unit: 'mm', stay: 419.1, ring: 52, cog: 11, extra: 0 }, expect: { inches: 49.75, buy: 100 }, tolerance: 1e-9 },
  ],
});
