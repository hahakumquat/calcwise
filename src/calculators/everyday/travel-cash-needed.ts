import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const usd = (x: number) => '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const r2 = (x: number) => Math.round(x * 100) / 100;

export default defineCalculator({
  slug: 'travel-cash-needed',
  title: 'Travel Cash to Carry Calculator with ATM Fees',
  category: 'everyday',
  description: 'How much foreign cash to take out for a trip? Enter days, daily budget, exchange rate, ATM fees and a buffer to see the amount to withdraw and what fees cost.',
  keywords: ['how much cash to take abroad', 'travel cash calculator', 'atm fee abroad', 'foreign cash needed for trip', 'currency withdrawal cost', 'cash for vacation'],
  updated: '2026-11-28',
  inputs: [
    { id: 'days', label: 'Days of travel', type: 'number', default: 7, min: 1, step: 1, info: 'Days you will need cash.' },
    { id: 'daily', label: 'Daily cash budget (local currency)', type: 'number', default: 55, min: 0, step: 5, info: 'What you expect to pay in cash each day, in the local currency. Your own guess, not a published figure.' },
    { id: 'rate', label: 'Exchange rate (local units per 1 USD)', type: 'number', default: 0.92, min: 0, step: 0.01, info: 'Example rate. Enter the rate your bank or card shows, as units of local currency you get for 1 US dollar.' },
    { id: 'pct', label: 'Percent fee on withdrawals', type: 'number', default: 3, min: 0, max: 20, step: 0.1, suffix: '%', info: 'Example. A foreign-exchange or currency-conversion percentage your bank may charge. Use 0 if none. Check your own account terms.' },
    { id: 'flat', label: 'Flat fee per ATM withdrawal', type: 'number', default: 5, min: 0, step: 0.5, prefix: '$', info: 'Example. Your bank and the ATM owner may each charge. Enter the total flat fee per withdrawal.' },
    { id: 'withdrawals', label: 'Number of withdrawals', type: 'number', default: 2, min: 1, step: 1, info: 'Fewer, larger withdrawals mean fewer flat fees.' },
    { id: 'buffer', label: 'Safety buffer', type: 'number', default: 10, min: 0, max: 100, step: 5, suffix: '%', info: 'An editable extra for surprises. Not a standard.' },
  ],
  outputs: [
    { id: 'debited', label: 'USD taken from your account', format: 'currency', primary: true, info: 'USD value of the local cash, plus the percent fee, plus the flat fees.' },
    { id: 'local', label: 'Local cash to withdraw', precision: 2, info: 'Days × daily budget × (1 + buffer).' },
    { id: 'usdValue', label: 'USD value before fees', format: 'currency', info: 'Local cash divided by the exchange rate.' },
    { id: 'feeCost', label: 'Fees and buffer above plain spend', format: 'currency', info: 'USD debited minus days × daily ÷ rate. It includes the buffer cash you may bring home.' },
    { id: 'perWithdrawal', label: 'Local cash per withdrawal', precision: 2, info: 'Local cash split evenly across the withdrawals.' },
  ],
  compute: (v) => {
    const days = num(v.days), daily = num(v.daily), rate = num(v.rate), pct = num(v.pct), flat = num(v.flat), w = num(v.withdrawals), buf = num(v.buffer);
    if ([days, daily, rate, pct, flat, w, buf].some((x) => x === null)) return { debited: null };
    if (rate! <= 0) return { debited: null, error: 'The exchange rate must be above zero.' };
    if (days! < 1 || w! < 1) return { debited: null, error: 'Enter at least one day and one withdrawal.' };
    if (daily! < 0 || pct! < 0 || flat! < 0 || buf! < 0) return { debited: null, error: 'Budget, fees and buffer cannot be negative.' };

    const plain = days! * daily!;
    const local = plain * (1 + buf! / 100);
    const usdValue = local / rate!;
    const debited = usdValue * (1 + pct! / 100) + w! * flat!;
    const plainUsd = plain / rate!;
    const feeCost = debited - plainUsd;
    const flatTotal = w! * flat!;
    const pctCost = usdValue * (pct! / 100);
    return {
      debited,
      local,
      usdValue,
      feeCost,
      perWithdrawal: local / w!,
      tone: 'ok' as const,
      badge: `Withdraw ${r2(local)} local`,
      note: `Rates and fees are what you entered; nothing is looked up. Cards often cost less than cash, so check your own terms before you rely on cash. The ${buf}% buffer is an assumption you can change.`,
      chart: {
        type: 'bar',
        title: 'Where the USD goes',
        categories: ['Spend', 'Buffer', 'Percent fee', 'Flat fees'],
        series: [{ name: 'USD', values: [plainUsd, usdValue - plainUsd, pctCost, flatTotal] }],
        format: { format: 'currency' },
        highlight: 0,
      },
      steps: [
        `Spend = ${days} days × ${daily} = ${r2(plain)} local`,
        `With buffer = ${r2(plain)} × (1 + ${buf}%) = ${r2(local)} local`,
        `USD value = ${r2(local)} ÷ ${rate} = ${usd(usdValue)}`,
        `Debited = ${usd(usdValue)} × (1 + ${pct}%) + ${w} × ${usd(flat!)} = ${usd(debited)}`,
        `Above plain spend = ${usd(debited)} − ${usd(plainUsd)} = ${usd(feeCost)}`,
      ],
    };
  },
  content: {
    formula: [
      'Local cash = days × daily budget × (1 + buffer)',
      'USD value = local cash ÷ rate',
      'USD debited = USD value × (1 + percent fee) + withdrawals × flat fee',
      'Fees and buffer = USD debited − days × daily ÷ rate',
    ],
    body: [
      'Enter how long you will be away and what you expect to spend in cash each day, and this calculator tells you how much local currency to withdraw and how many US dollars leave your account once ATM fees are added.',
      'The exchange rate is quoted as local units per 1 US dollar, so 0.92 means you get 0.92 units for each dollar. The percent fee, the flat ATM fee and the buffer are examples you can change. Your bank, the ATM owner and the local network may all charge differently, so read your own account terms.',
      'Nothing is looked up and nothing leaves your browser. Cards often cost less than cash, so treat this as a way to see the fee drag of cash, not a reason to carry it. Use the foreign transaction fee calculator to price card spending.',
    ],
    faq: [
      { q: 'How much local cash do the defaults give?', a: '7 days × 55 = 385, plus a 10 percent buffer is 423.50 local units.' },
      { q: 'What does that cost in US dollars?', a: '423.50 ÷ 0.92 = $460.33. With a 3 percent fee that is $474.14, and two $5 withdrawals add $10, so $484.14 leaves your account.' },
      { q: 'What are the fees and buffer worth?', a: 'Plain spend without buffer or fees is 385 ÷ 0.92 = $418.48, so $484.14 is $65.66 above it.' },
      { q: 'Are the fee numbers typical?', a: 'They are examples only. Enter the percent and flat fees from your own bank, and check the ATM screen for an extra operator fee.' },
      { q: 'Why does the rate need to be above zero?', a: 'The calculator divides by it. A rate of zero has no meaning.' },
    ],
    sources: [],
  },
  related: ['foreign-transaction-fee', 'trip-budget', 'christmas-ornaments-needed'],
  examples: [
    // 7 x 55 = 385; x 1.1 = 423.5; /0.92 = 460.326087; x 1.03 = 474.136; + 10 = 484.136; plain 385/0.92 = 418.478; fee 65.658
    { values: { days: 7, daily: 55, rate: 0.92, pct: 3, flat: 5, withdrawals: 2, buffer: 10 }, expect: { debited: 423.5 / 0.92 * 1.03 + 10, local: 423.5, usdValue: 423.5 / 0.92, feeCost: 423.5 / 0.92 * 1.03 + 10 - 385 / 0.92, perWithdrawal: 211.75 }, tolerance: 1e-6 },
    // 3 x 100 = 300 local; no buffer; rate 1.5 -> 200 USD; no pct; 1 x $4 -> 204; plain 200 -> fee 4
    { values: { days: 3, daily: 100, rate: 1.5, pct: 0, flat: 4, withdrawals: 1, buffer: 0 }, expect: { debited: 204, local: 300, usdValue: 200, feeCost: 4, perWithdrawal: 300 }, tolerance: 1e-9 },
  ],
});
