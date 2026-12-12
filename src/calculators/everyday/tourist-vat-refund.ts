import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pct = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 }) + '%';

export default defineCalculator({
  slug: 'tourist-vat-refund',
  title: 'Tourist VAT Refund Calculator',
  category: 'everyday',
  description: 'Work out how much VAT you really get back on tax-free shopping after the refund agent fee and flat charges, plus your effective discount and net cost.',
  keywords: ['vat refund calculator', 'tax free shopping refund how much', 'tourist vat refund', 'tax free refund after fees', 'vat refund agent fee'],
  updated: '2026-12-12',
  inputs: [
    { id: 'total', label: 'Purchase total including VAT', type: 'number', default: 1200, min: 0, max: 100000000, step: 10, prefix: '$', info: 'What you paid at the till, VAT included.' },
    { id: 'rate', label: 'VAT rate', type: 'number', default: 20, min: 0, max: 100, step: 0.5, suffix: '%', info: 'The VAT rate on your goods. Set it for the country you shop in.' },
    { id: 'agentPct', label: 'Refund agent fee (% of VAT)', type: 'number', default: 20, min: 0, max: 100, step: 1, suffix: '%', info: 'The share of the VAT the refund service keeps. Check the shop or agent.' },
    { id: 'flat', label: 'Flat processing fee', type: 'number', default: 0, min: 0, max: 1000000, step: 1, prefix: '$', info: 'Any fixed charge per claim. Leave 0 if none.' },
    { id: 'minSpend', label: 'Minimum spend for tax-free', type: 'number', default: 175, min: 0, max: 100000000, step: 5, prefix: '$', info: 'The shop threshold for a tax-free form.' },
  ],
  outputs: [
    { id: 'refund', label: 'Refund you receive', format: 'currency', primary: true, info: 'VAT − agent fee − flat fee.' },
    { id: 'vat', label: 'VAT inside the price', format: 'currency', info: 'Total × rate ÷ (1 + rate).' },
    { id: 'fee', label: 'Agent fee', format: 'currency', info: 'VAT × agent fee %.' },
    { id: 'discount', label: 'Effective discount', format: 'percent', precision: 2, info: 'Refund ÷ purchase total.' },
    { id: 'net', label: 'Net cost after refund', format: 'currency', info: 'Total − refund.' },
    { id: 'eligible', label: 'Meets minimum spend?', format: 'text', info: 'Yes when the total is at least the minimum spend.' },
  ],
  compute: (v) => {
    const t = num(v.total), r = num(v.rate), a = num(v.agentPct), fl = num(v.flat), m = num(v.minSpend);
    if (t === null || r === null || a === null || fl === null || m === null) return { refund: null, note: 'Fill in every field.' };
    if (t < 0 || r < 0 || a < 0 || fl < 0 || m < 0) return { refund: null, error: 'Values cannot be negative.' };
    if (a > 100) return { refund: null, error: 'The agent fee cannot be above 100% of the VAT.' };
    if (t === 0) return { refund: null, error: 'Enter a purchase total above $0.' };
    const rr = r / 100;
    const vat = (t * rr) / (1 + rr);
    const fee = (vat * a) / 100;
    const refund = Math.max(0, vat - fee - fl);
    const discount = refund / t;
    const net = t - refund;
    const ok = t >= m;
    const flatTooBig = vat - fee - fl < 0;
    return {
      refund, vat, fee, discount, net,
      eligible: ok ? 'Yes' : 'No',
      tone: !ok || flatTooBig || refund === 0 ? 'warn' : 'good',
      badge: !ok ? 'Below minimum spend' : `${pct(discount * 100)} effective discount`,
      note: !ok
        ? `The total of ${money(t)} is below the ${money(m)} minimum, so the shop may not issue a tax-free form. If it did, the refund would be ${money(refund)}.`
        : `Of ${money(t)}, ${money(vat)} is VAT. After the agent fee of ${money(fee)} and a flat fee of ${money(fl)} you get back ${money(refund)}, an effective discount of ${pct(discount * 100)}. Your net cost is ${money(net)}.`,
      chart: { type: 'bar', title: 'Where the VAT goes', categories: ['Refund to you', 'Agent fee', 'Flat fee'], series: [{ name: 'Amount', values: [+refund.toFixed(2), +fee.toFixed(2), +Math.min(fl, vat - fee).toFixed(2)] }], format: { format: 'currency' }, highlight: 0 },
      steps: [
        `VAT inside price = ${money(t)} × ${pct(r)} ÷ (1 + ${pct(r)}) = ${money(vat)}`,
        `Agent fee = ${money(vat)} × ${pct(a)} = ${money(fee)}`,
        `Refund = ${money(vat)} − ${money(fee)} − ${money(fl)} = ${money(refund)}`,
        `Effective discount = ${money(refund)} ÷ ${money(t)} = ${pct(discount * 100)}`,
        `Net cost = ${money(t)} − ${money(refund)} = ${money(net)}`,
      ],
    };
  },
  content: {
    formula: ['VAT inside price = total × rate ÷ (1 + rate)', 'Agent fee = VAT × agent fee %', 'Refund = VAT − agent fee − flat fee', 'Effective discount = refund ÷ total', 'Net cost = total − refund'],
    body: [
      'Prices in shops usually include VAT. If you qualify for tax-free shopping, you can claim some of that VAT back, but refund services often keep a share. This calculator shows what you actually receive and how much cheaper the purchase really is.',
      'On a $1,200 purchase with 20% VAT, the VAT inside the price is 1,200 × 0.20 ÷ 1.20 = $200.00. A 20% agent fee takes $40.00, leaving a $160.00 refund. That is an effective discount of 13.33% and a net cost of $1,040.00.',
      'Rates, fees and minimum spends differ by country, shop and refund provider, so every figure here is an input you set. Check the rules that apply to your trip, including what you must show at the border. Everything runs in your browser and nothing is stored.',
    ],
    faq: [
      { q: 'How much VAT is inside a $1,200 price at 20%?', a: 'VAT is 1,200 × 0.20 ÷ 1.20 = $200.00, because the rate applies to the price before VAT.' },
      { q: 'What do I get back after a 20% agent fee?', a: 'The fee is $40.00 (20% of $200.00), so the refund is $160.00 with no flat fee.' },
      { q: 'What is the effective discount?', a: 'The refund divided by the total: 160 ÷ 1,200 = 13.33%, so the net cost is $1,040.00.' },
      { q: 'What if I spend less than the minimum?', a: 'Below the minimum spend the shop may not offer a tax-free form. The calculator flags this but still shows the refund you would get if it did.' },
    ],
    sources: [],
  },
  related: ['sales-tax', 'foreign-transaction-fee', 'travel-cash-needed'],
  examples: [
    // VAT 1200*0.2/1.2 = 200; fee 200*0.2 = 40; refund 160; discount 160/1200 = 0.13333; net 1040
    { values: { total: 1200, rate: 20, agentPct: 20, flat: 0, minSpend: 175 }, expect: { vat: 200, fee: 40, refund: 160, discount: 160 / 1200, net: 1040, eligible: 'Yes' }, tolerance: 1e-9 },
    // VAT 120*0.1/1.1 = 10.909091; fee 10% = 1.090909; refund 9.818182 - 2 = 7.818182; total 120 < 175 -> No
    { values: { total: 120, rate: 10, agentPct: 10, flat: 2, minSpend: 175 }, expect: { vat: 120 / 11, fee: 12 / 11, refund: 108 / 11 - 2, eligible: 'No' }, tolerance: 1e-6 },
  ],
});
