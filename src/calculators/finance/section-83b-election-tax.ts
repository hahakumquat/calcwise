import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money, pct, CURRENCY } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'section-83b-election-tax',
  title: '83(b) Election Tax Calculator',
  category: 'finance',
  description: 'Compare the tax on restricted stock with and without an 83(b) election: tax at grant, tax at sale, the total saved, and the risk if shares are forfeited.',
  keywords: ['83(b) election calculator', '83b election tax savings', 'restricted stock 83b', 'startup stock early exercise tax', 'section 83(b) election', '83b vs no election'],
  updated: '2026-12-13',
  popular: false,
  inputs: [
    { id: 'shares', label: 'Shares', type: 'number', default: 100000, min: 0, step: 100, info: 'The number of restricted shares granted to you.' },
    { id: 'paid', label: 'Price paid per share', type: 'number', prefix: '$', default: 0.01, min: 0, step: 0.01, info: 'What you pay for each share, often the par value.' },
    { id: 'fmvGrant', label: 'Fair market value at grant', type: 'number', prefix: '$', default: 0.05, min: 0, step: 0.01, info: 'The value of one share on the grant date, such as a 409A valuation.' },
    { id: 'fmvVest', label: 'Fair market value at vesting', type: 'number', prefix: '$', default: 2, min: 0, step: 0.01, info: 'Your estimate of one share\'s value when the shares vest.' },
    { id: 'sale', label: 'Sale price per share', type: 'number', prefix: '$', default: 2, min: 0, step: 0.01, info: 'The price you expect to sell at.' },
    { id: 'ordinary', label: 'Ordinary income tax rate', type: 'number', suffix: '%', default: 35, min: 0, max: 100, step: 0.5, info: 'Your marginal rate on ordinary income. Your own input, not a lookup.' },
    { id: 'cg', label: 'Long-term capital gains rate', type: 'number', suffix: '%', default: 20, min: 0, max: 100, step: 0.5, info: 'The rate on gains from shares held over one year. Your own input.' },
  ],
  outputs: [
    { id: 'saved', label: 'Election saves', format: 'currency', primary: true, help: 'Negative means the election costs more.', info: 'Total tax without the election minus total tax with it.' },
    { id: 'taxWith', label: 'Total tax with election', format: 'currency', info: 'Tax at grant plus tax on the later gain.' },
    { id: 'taxWithout', label: 'Total tax without election', format: 'currency', info: 'Tax at vesting plus tax on the later gain.' },
    { id: 'effWith', label: 'Effective rate with election', format: 'percent', precision: 2, info: 'Total tax divided by the total gain, sale price minus price paid, times shares.' },
    { id: 'effWithout', label: 'Effective rate without election', format: 'percent', precision: 2, info: 'Total tax divided by the total gain.' },
    { id: 'incomeGrant', label: 'Income taxed at grant', format: 'currency', info: '(Fair market value at grant − price paid) × shares.' },
    { id: 'taxGrant', label: 'Tax due at grant', format: 'currency', info: 'Income at grant times your ordinary rate. This is the amount at risk if shares are forfeited.' },
    { id: 'cash', label: 'Cash paid for the shares', format: 'currency', info: 'Price paid × shares.' },
  ],
  compute: (v) => {
    const shares = num(v.shares);
    const paid = num(v.paid);
    const g = num(v.fmvGrant);
    const vest = num(v.fmvVest);
    const sale = num(v.sale);
    const ord = num(v.ordinary);
    const cgr = num(v.cg);
    if (shares === null || paid === null || g === null || vest === null || sale === null || ord === null || cgr === null) return { saved: null };
    if (shares <= 0 || paid < 0 || g < 0 || vest < 0 || sale < 0 || ord < 0 || cgr < 0) return { saved: null, error: 'Enter shares above zero and values of 0 or more.' };
    const o = ord / 100;
    const c = cgr / 100;

    const incomeGrant = Math.max(0, g - paid) * shares;
    const taxGrant = incomeGrant * o;
    const gainWithRaw = (sale - g) * shares;
    const gainWith = Math.max(0, gainWithRaw);
    const taxWith = taxGrant + gainWith * c;

    const incomeVest = Math.max(0, vest - paid) * shares;
    const taxVest = incomeVest * o;
    const gainWithoutRaw = (sale - vest) * shares;
    const gainWithout = Math.max(0, gainWithoutRaw);
    const taxWithout = taxVest + gainWithout * c;

    const totalGain = (sale - paid) * shares;
    const effWith = totalGain > 0 ? taxWith / totalGain : null;
    const effWithout = totalGain > 0 ? taxWithout / totalGain : null;
    const saved = taxWithout - taxWith;
    const cash = paid * shares;

    const lossNote = gainWithRaw < 0 || gainWithoutRaw < 0 ? ' A sale below the value at grant or vesting would be a capital loss, which this page does not model: those gains are set to zero.' : '';
    const tone = saved > 0 ? 'good' : saved < 0 ? 'bad' : 'ok';
    const badge = saved > 0 ? 'Election saves tax' : saved < 0 ? 'Election costs more' : 'No difference';

    return {
      saved,
      taxWith,
      taxWithout,
      effWith,
      effWithout,
      incomeGrant,
      taxGrant,
      cash,
      tone,
      badge,
      chart: [{
        type: 'bar',
        title: 'Total tax, with and without the election',
        categories: ['With election', 'Without election'],
        series: [{ name: 'Total tax', values: [taxWith, taxWithout] }],
        format: CURRENCY,
        highlight: saved >= 0 ? 0 : 1,
      }],
      steps: [
        `With: income at grant = (${money(g)} − ${money(paid)}) × ${shares.toLocaleString('en-US')} = ${money(incomeGrant)}; tax = ${money(incomeGrant)} × ${ord}% = ${money(taxGrant)}`,
        `With: later gain = (${money(sale)} − ${money(g)}) × ${shares.toLocaleString('en-US')} = ${money(gainWith)}; tax at ${cgr}% = ${money(gainWith * c)}; total ${money(taxWith)}`,
        `Without: income at vesting = (${money(vest)} − ${money(paid)}) × ${shares.toLocaleString('en-US')} = ${money(incomeVest)}; tax = ${money(taxVest)}`,
        `Without: later gain = (${money(sale)} − ${money(vest)}) × ${shares.toLocaleString('en-US')} = ${money(gainWithout)}; tax = ${money(gainWithout * c)}; total ${money(taxWithout)}`,
      ],
      note: `With the election you pay ${money(taxWith)} in total${effWith !== null ? ` (${pct(effWith, 2)} of the gain)` : ''}. Without it you pay ${money(taxWithout)}${effWithout !== null ? ` (${pct(effWithout, 2)})` : ''}. The election ${saved >= 0 ? 'saves' : 'costs'} ${money(Math.abs(saved))}. Risk: if the shares are later forfeited, the ${money(taxGrant)} paid at grant is not refunded. It assumes you sell more than one year after the grant.${lossNote} Estimates only, not tax advice.`,
    };
  },
  content: {
    formula: [
      'With election: tax at grant = (FMV at grant − price paid) × shares × ordinary rate',
      'With election: later tax = (sale price − FMV at grant) × shares × capital gains rate',
      'Without election: tax at vesting = (FMV at vesting − price paid) × shares × ordinary rate',
      'Without election: later tax = (sale price − FMV at vesting) × shares × capital gains rate',
      'Effective rate = total tax ÷ ((sale price − price paid) × shares)',
    ],
    body: [
      'Restricted stock that vests over time is normally taxed as ordinary income when it vests, on its value at that date. An 83(b) election lets you choose instead to be taxed at grant, when the shares are often worth very little. Later growth is then taxed as a capital gain if you hold the shares long enough.',
      'This page compares the two paths using your inputs. If the share value rises a lot between grant and vesting, the election can turn most of the gain from ordinary income into capital gains.',
      'The risk is the tax you pay up front. If you leave before the shares vest and they are forfeited, the tax paid at grant is not refunded. The election applies to restricted stock, not to RSUs.',
      'Tax rates are your own inputs, and the page assumes a sale more than one year after the grant. Capital losses are not modelled: a gain below zero is set to zero. This is an estimate, not tax advice, so check with a tax professional.',
    ],
    faq: [
      { q: 'When must the 83(b) election be filed?', a: 'Within 30 days of the grant, with the IRS (Internal Revenue Code section 83(b)). The deadline is strict and cannot normally be extended.' },
      { q: 'How much does the election save in the example?', a: 'With 100,000 shares, $0.01 paid, $0.05 value at grant, $2.00 at vesting and sale, and rates of 35% and 20%, tax at grant is $1,400 and the later gain tax is $39,000, a total of $40,400. Without the election the total is $69,650, so it saves $29,250.' },
      { q: 'What if the shares are forfeited?', a: 'The tax paid at grant is not refunded. In the example that is $1,400, which is the money at risk.' },
      { q: 'Does this work for RSUs?', a: 'No. The election applies to restricted stock that you own at grant. RSUs are a promise of shares and are taxed when they vest.' },
      { q: 'Are the tax rates looked up for me?', a: 'No. Both rates are your inputs, so use your own marginal rates. Capital losses are not modelled, so a gain below zero is set to zero, with a note.' },
    ],
    sources: [
      { label: 'IRS: Internal Revenue Code section 83 (26 U.S.C. 83)', url: 'https://www.law.cornell.edu/uscode/text/26/83' },
      { label: 'IRS Publication 525: Taxable and nontaxable income', url: 'https://www.irs.gov/publications/p525' },
    ],
  },
  related: ['stock-option-exercise', 'rsu-tax', 'capital-gains-tax', 'espp-return'],
  examples: [
    {
      // with: income (0.05−0.01)×100000 = 4,000; tax 4,000×0.35 = 1,400; gain (2−0.05)×100000 = 195,000; ×0.20 = 39,000; total 40,400.
      // without: income (2−0.01)×100000 = 199,000; ×0.35 = 69,650; gain 0. Saves 29,250. Gain total 199,000: 40,400/199,000 = 0.203015; 69,650/199,000 = 0.35. Cash 0.01×100000 = 1,000.
      values: { shares: 100000, paid: 0.01, fmvGrant: 0.05, fmvVest: 2, sale: 2, ordinary: 35, cg: 20 },
      expect: { saved: 29250, taxWith: 40400, taxWithout: 69650, effWith: 0.203015, effWithout: 0.35, incomeGrant: 4000, taxGrant: 1400, cash: 1000 },
    },
    {
      // with: income 0; tax 0; gain (10−1)×1000 = 9,000 × 0.15 = 1,350. without: income (5−1)×1000 = 4,000 × 0.30 = 1,200; gain (10−5)×1000 = 5,000 × 0.15 = 750; total 1,950. Saves 600. Cash 1,000.
      values: { shares: 1000, paid: 1, fmvGrant: 1, fmvVest: 5, sale: 10, ordinary: 30, cg: 15 },
      expect: { saved: 600, taxWith: 1350, taxWithout: 1950, incomeGrant: 0, taxGrant: 0, cash: 1000 },
    },
  ],
});
