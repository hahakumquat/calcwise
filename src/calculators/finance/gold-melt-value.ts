import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money, moneyDonut } from '../../lib/helpers/finance';

const TROY_OZ_G = 31.1035;
const DWT_G = TROY_OZ_G / 20;
const GRAMS: Record<string, number> = { g: 1, ozt: TROY_OZ_G, dwt: DWT_G };

export default defineCalculator({
  slug: 'gold-melt-value',
  title: 'Gold Melt Value Calculator',
  category: 'finance',
  description: 'Work out what scrap gold jewelry is worth by weight and karat, from a spot price you enter. See the pure gold content and an estimate at a dealer payout rate.',
  keywords: ['gold melt value', 'scrap gold calculator', 'how much is my gold worth', '14k gold value', 'gold karat calculator', 'sell old jewelry'],
  inputs: [
    { id: 'weight', label: 'Weight', type: 'number', default: 10, min: 0, step: 0.1, info: 'The weight of the piece, from a kitchen or jewelry scale.' },
    {
      id: 'weightUnit',
      label: 'Weight unit',
      type: 'select',
      segmented: true,
      default: 'g',
      options: [
        { value: 'g', label: 'Grams' },
        { value: 'dwt', label: 'Pennyweight' },
        { value: 'ozt', label: 'Troy oz' },
      ],
      info: 'Jewelry is often weighed in grams or pennyweight (dwt). A troy ounce is 31.1035 g and a pennyweight is 1/20 of that.',
    },
    {
      id: 'karat',
      label: 'Karat',
      type: 'select',
      default: '14',
      options: [
        { value: '10', label: '10k (41.7% gold)' },
        { value: '14', label: '14k (58.3% gold)' },
        { value: '18', label: '18k (75% gold)' },
        { value: '22', label: '22k (91.7% gold)' },
        { value: '24', label: '24k (pure)' },
      ],
      info: 'The karat stamp inside the piece. Karat is parts of 24, so 14k is 14/24 pure gold.',
    },
    { id: 'spot', label: 'Gold price', type: 'number', prefix: '$', default: 100, min: 0, step: 1, info: 'Today\'s gold price that you enter yourself, since this page has no live feed. Check a current spot price.' },
    {
      id: 'spotUnit',
      label: 'Price is per',
      type: 'select',
      segmented: true,
      default: 'g',
      options: [
        { value: 'g', label: 'Gram' },
        { value: 'ozt', label: 'Troy oz' },
      ],
      info: 'Spot prices are usually quoted per troy ounce. Pick the unit your price is in.',
    },
    { id: 'payout', label: 'Buyer payout', type: 'number', suffix: '%', default: 100, min: 0, max: 100, step: 1, optional: true, info: 'Dealers pay less than melt value to cover their costs. Enter the percent a buyer offers, or leave 100 for the raw melt value.' },
  ],
  outputs: [
    { id: 'melt', label: 'Melt value', format: 'currency', primary: true, info: 'Pure gold in the piece multiplied by the price per gram.' },
    { id: 'pureGrams', label: 'Pure gold content', format: 'number', precision: 2, suffix: 'g', info: 'Weight in grams multiplied by karat ÷ 24.' },
    { id: 'offer', label: 'Estimated payout', format: 'currency', info: 'Melt value multiplied by the buyer payout percent. Real offers vary.' },
  ],
  compute: (v) => {
    const w = num(v.weight);
    const spot = num(v.spot);
    const payout = num(v.payout) ?? 100;
    const karat = Number(v.karat);
    if (w === null || spot === null || w < 0 || spot < 0 || payout < 0 || payout > 100 || !(karat > 0) || karat > 24) return { melt: null };
    const grams = w * (GRAMS[String(v.weightUnit)] ?? 1);
    const pureGrams = (grams * karat) / 24;
    const pricePerGram = spot / (v.spotUnit === 'ozt' ? TROY_OZ_G : 1);
    const melt = pureGrams * pricePerGram;
    const offer = (melt * payout) / 100;
    return {
      melt,
      pureGrams,
      offer,
      chart: moneyDonut('Melt value', [{ label: 'Estimated payout', value: offer }, { label: 'Dealer margin', value: melt - offer }], `${Math.round(payout)}%`, 'payout'),
      steps: [
        `Weight = ${grams.toFixed(3)} g; pure gold = ${grams.toFixed(3)} × ${karat}/24 = ${pureGrams.toFixed(3)} g`,
        `Price per gram = ${money(pricePerGram)}${v.spotUnit === 'ozt' ? ` (${money(spot)} ÷ ${TROY_OZ_G})` : ''}`,
        `Melt value = ${pureGrams.toFixed(3)} × ${money(pricePerGram)} = ${money(melt)}`,
        ...(payout < 100 ? [`At ${payout}% payout = ${money(offer)}`] : []),
      ],
      note: 'This is a melt-value estimate from the price you entered, not a quote. Dealers set their own payouts and may test the gold. Stones and solder are not counted.',
    };
  },
  content: {
    formula: ['Pure gold (g) = weight in grams × karat ÷ 24', 'Price per gram = price per troy ounce ÷ 31.1035', 'Melt value = pure gold × price per gram', 'Payout = melt value × buyer payout %'],
    body: [
      'Scrap gold is worth its pure gold content at the day\'s price, less the buyer\'s margin. Karat tells you the purity in 24ths, so 14k is 14 ÷ 24 = 58.3% gold and 18k is 75%.',
      'For 10 g of 14k gold with gold at $100 a gram, the pure gold is 10 × 0.5833 = 5.833 g, worth $583.33. If a dealer offers 80%, you would get $466.67. At $3,110.35 per troy ounce the result is the same, because that equals $100 a gram.',
      'You enter the price yourself because this page has no live market feed. Weigh the piece without stones where you can, since gemstones and clasps add weight that is not gold.',
      'A troy ounce (31.1035 g) is heavier than the everyday ounce, which is why gold uses it. Pennyweight (dwt) is 1/20 of a troy ounce, or 1.5552 g.',
    ],
    faq: [
      { q: 'How do I work out what my gold is worth?', a: 'Multiply the weight in grams by karat ÷ 24 to get pure grams, then by the price per gram. 10 g of 14k at $100 a gram is 10 × 0.5833 × 100 = $583.33.' },
      { q: 'Why do dealers offer less than the melt value?', a: 'They cover refining costs, testing and their own profit, so offers are often a share of melt value. Compare several offers and enter the percent you are quoted.' },
      { q: 'How do I convert price per troy ounce to per gram?', a: 'Divide by 31.1035. A price of $3,110.35 per troy ounce is $100 per gram.' },
      { q: 'Does this include gemstones or craftsmanship?', a: 'No. It values only the gold by weight and karat. Gemstones, brand and antique value are separate and can be worth more or less than melt.' },
    ],
  },
  related: ['percentage', 'discount', 'unit-price', 'net-worth'],
  examples: [
    // 10 g x 14/24 = 5.8333 g; x $100 per gram = 583.33; at 80% payout = 466.67
    { values: { weight: 10, weightUnit: 'g', karat: '14', spot: 100, spotUnit: 'g', payout: 80 }, expect: { pureGrams: 5.8333, melt: 583.33, offer: 466.67 }, tolerance: 0.01 },
    // same piece priced per troy oz: 3,110.35 / 31.1035 = 100 per gram
    { values: { weight: 10, weightUnit: 'g', karat: '14', spot: 3110.35, spotUnit: 'ozt', payout: null }, expect: { melt: 583.33, offer: 583.33 }, tolerance: 0.01 },
  ],
});
