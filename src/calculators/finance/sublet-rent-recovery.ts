import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'sublet-rent-recovery',
  title: 'Sublet Rent Recovery Calculator',
  category: 'finance',
  description: 'Find how much of your rent a sublet will cover while you are away, what you still pay out of pocket, and the share of rent you recover.',
  keywords: ['sublet rent calculator', 'how much rent will a sublet cover', 'sublease cost calculator', 'rent while abroad', 'summer sublet out of pocket', 'internship sublet rent'],
  updated: '2026-12-11',
  inputs: [
    { id: 'rent', label: 'Your monthly rent', type: 'number', prefix: '$', default: 1800, min: 0, step: 50, info: 'What you pay your landlord each month.' },
    { id: 'months', label: 'Months you will be away', type: 'number', suffix: 'months', default: 4, min: 0.5, step: 0.5, info: 'How long the lease runs while you are gone.' },
    { id: 'subRent', label: 'Sublet rent per month', type: 'number', prefix: '$', default: 1500, min: 0, step: 50, info: 'What the subletter pays you each month.' },
    { id: 'vacant', label: 'Months vacant before a subletter moves in', type: 'number', suffix: 'months', default: 0.5, min: 0, step: 0.25, info: 'Time the room sits empty while you find someone. It is capped at the months you are away.' },
    { id: 'oneTime', label: 'One-time costs', type: 'number', prefix: '$', default: 100, min: 0, step: 10, info: 'Listing fees, cleaning, key copies and similar.' },
  ],
  outputs: [
    { id: 'outOfPocket', label: 'Out of pocket in total', format: 'currency', primary: true, info: 'Rent you owe − sublet income + one-time costs. Negative means a surplus.' },
    { id: 'perMonth', label: 'Out of pocket per month', format: 'currency', info: 'Total out of pocket ÷ months away.' },
    { id: 'recovered', label: 'Share of rent recovered', format: 'percent', precision: 1, info: '(Sublet income − one-time costs) ÷ rent you owe.' },
    { id: 'income', label: 'Sublet income', format: 'currency', info: 'Sublet rent × months with a subletter in place.' },
    { id: 'owed', label: 'Rent you owe', format: 'currency', info: 'Your rent × months away.' },
  ],
  compute: (v) => {
    const rent = num(v.rent);
    const months = num(v.months);
    const subRent = num(v.subRent);
    const vacant = num(v.vacant);
    const oneTime = num(v.oneTime);
    if (rent === null || months === null || subRent === null || vacant === null || oneTime === null) return { outOfPocket: null };
    if (rent < 0 || months <= 0 || subRent < 0 || vacant < 0 || oneTime < 0) return { outOfPocket: null };
    const owed = rent * months;
    const filled = Math.max(0, months - vacant);
    const income = subRent * filled;
    const outOfPocket = owed - income + oneTime;
    const perMonth = outOfPocket / months;
    const recovered = owed > 0 ? (income - oneTime) / owed : null;
    const surplus = outOfPocket < -0.005;
    const covered = !surplus && outOfPocket <= 0.005;
    const mostly = recovered !== null && recovered >= 0.5;
    return {
      outOfPocket,
      perMonth,
      recovered,
      income,
      owed,
      tone: surplus || covered ? ('good' as const) : mostly ? ('ok' as const) : ('warn' as const),
      badge: surplus ? 'Sublet covers it' : covered ? 'Break-even' : mostly ? 'Mostly covered' : 'Large gap',
      note: surplus
        ? `The sublet more than covers your rent: you come out $${fmt(-outOfPocket, 2)} ahead over ${fmt(months, 1)} months after $${fmt(oneTime, 2)} of one-time costs.`
        : `You owe $${fmt(owed, 2)} in rent over ${fmt(months, 1)} months and the sublet brings in $${fmt(income, 2)}, leaving $${fmt(outOfPocket, 2)} out of pocket ($${fmt(perMonth, 2)} a month).${recovered !== null ? ` That recovers ${fmt(recovered * 100, 1)}% of your rent.` : ''} Check your lease and local rules before subletting.`,
      chart: {
        type: 'bar',
        title: 'Rent owed against sublet income',
        categories: ['Rent you owe', 'Sublet income', 'Out of pocket'],
        series: [{ name: 'Total', values: [owed, income, Math.max(0, outOfPocket)] }],
        format: { format: 'currency' },
        highlight: 2,
      },
      steps: [
        `Rent you owe = $${fmt(rent, 2)} × ${fmt(months, 2)} = $${fmt(owed, 2)}`,
        `Months with a subletter = max(0, ${fmt(months, 2)} − ${fmt(vacant, 2)}) = ${fmt(filled, 2)}`,
        `Sublet income = $${fmt(subRent, 2)} × ${fmt(filled, 2)} = $${fmt(income, 2)}`,
        `Out of pocket = $${fmt(owed, 2)} − $${fmt(income, 2)} + $${fmt(oneTime, 2)} = $${fmt(outOfPocket, 2)}`,
      ],
    };
  },
  content: {
    formula: [
      'Rent you owe = monthly rent × months away',
      'Sublet income = sublet rent × max(0, months away − vacant months)',
      'Out of pocket = rent you owe − sublet income + one-time costs',
      'Share recovered = (sublet income − one-time costs) ÷ rent you owe',
    ],
    body: [
      'If you leave town for an internship, a semester abroad or a remote move but your lease keeps running, a sublet can pay part of the rent. This calculator shows the total you still pay out of pocket after the subletter pays, how much that is per month, and what share of your rent you recover.',
      'Vacant months matter more than people expect. Half a month empty at $1,500 is $750 of income you never see, and listing or cleaning costs come on top. Filling the room quickly often helps more than nudging the price up.',
      'Many leases require landlord permission to sublet, and some places limit what you can charge. Utilities can be added to the one-time costs or built into the sublet rent. Check your lease and local rules; this is general information, not legal or financial advice.',
    ],
    faq: [
      { q: 'Do I need my landlord’s permission to sublet?', a: 'Often yes. Many leases require written consent, and the rules differ by place. Check your lease and local law before listing. This is not legal advice.' },
      { q: 'Can I charge more than my own rent?', a: 'Some places limit sublet rent to what you pay. Check your local rules before setting the price.' },
      { q: 'Who pays the utilities?', a: 'It is up to your agreement. Either add the costs you cover to the one-time costs, or lower the sublet rent to reflect that the subletter pays them.' },
      { q: 'What do the default numbers give?', a: 'Rent of $1,800 for 4 months is $7,200. A subletter at $1,500 for 3.5 months pays $5,250. With $100 of one-time costs you are $2,050 out of pocket, $512.50 a month, recovering 71.5% of the rent.' },
    ],
  },
  related: ['rent-split', 'moving-cost', 'short-term-vs-long-term-rental'],
  examples: [
    // owed 1,800×4=7,200; filled 4−0.5=3.5; income 1,500×3.5=5,250; out of pocket 7,200−5,250+100=2,050; per month 512.5; recovered (5,250−100)÷7,200=0.715278
    { values: { rent: 1800, months: 4, subRent: 1500, vacant: 0.5, oneTime: 100 }, expect: { owed: 7200, income: 5250, outOfPocket: 2050, perMonth: 512.5, recovered: 0.715277778 }, tolerance: 1e-6 },
    // surplus: owed 1,000×3=3,000; income 1,200×3=3,600; out of pocket 3,000−3,600+0=−600; per month −200; recovered 3,600÷3,000=1.2
    { values: { rent: 1000, months: 3, subRent: 1200, vacant: 0, oneTime: 0 }, expect: { owed: 3000, income: 3600, outOfPocket: -600, perMonth: -200, recovered: 1.2 }, tolerance: 1e-6 },
    // vacant exceeds months: income 0; owed 2×900=1,800; out of pocket 1,800+50=1,850; recovered −50÷1,800=−0.027778
    { values: { rent: 900, months: 2, subRent: 800, vacant: 3, oneTime: 50 }, expect: { owed: 1800, income: 0, outOfPocket: 1850, recovered: -0.027777778 }, tolerance: 1e-6 },
  ],
});
