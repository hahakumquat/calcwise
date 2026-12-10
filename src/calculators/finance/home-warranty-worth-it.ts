import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'home-warranty-worth-it',
  title: 'Home Warranty Worth It? Break-Even Calculator',
  category: 'finance',
  description: 'Is a home warranty worth the price? Compare the premium and service fees with the repairs you expect it to cover, and find the claims per year to break even.',
  keywords: ['is a home warranty worth it', 'home warranty calculator', 'home warranty break even', 'home warranty cost vs repairs', 'home warranty service fee'],
  updated: '2026-12-10',
  popular: false,
  inputs: [
    { id: 'premium', label: 'Annual premium', type: 'number', prefix: '$', default: 600, min: 0, step: 25, info: 'What the plan costs per year.' },
    { id: 'fee', label: 'Service fee per claim', type: 'number', prefix: '$', default: 100, min: 0, step: 5, info: 'The trade call fee you pay each time you file a claim.' },
    { id: 'claims', label: 'Claims per year you expect', type: 'number', default: 1.5, min: 0, step: 0.5, info: 'How many covered repairs you expect in a year. Use your own history of repairs.' },
    { id: 'repair', label: 'Average repair cost', type: 'number', prefix: '$', default: 450, min: 1, step: 25, info: 'What a typical covered repair costs without a plan.' },
    { id: 'covered', label: 'Share of the repair actually covered', type: 'number', suffix: '%', default: 80, min: 1, max: 100, step: 5, info: 'Plans have caps, exclusions and denied claims, so not every repair dollar is paid.' },
  ],
  outputs: [
    { id: 'net', label: 'Net per year', format: 'currency', precision: 0, primary: true, info: 'Repairs the plan pays for minus premium and service fees. Negative means the plan costs more than it saves.' },
    { id: 'benefit', label: 'Repairs the plan covers', format: 'currency', precision: 0, info: 'Claims × average repair × share covered.' },
    { id: 'cost', label: 'Cost of the plan', format: 'currency', precision: 0, info: 'Premium plus service fees on every claim.' },
    { id: 'breakEven', label: 'Claims per year to break even', format: 'number', precision: 2, info: 'Premium ÷ (covered repair − service fee). Shown only if each claim saves more than its fee.' },
    { id: 'verdict', label: 'On these numbers', format: 'text', info: 'Whether the plan saves or loses money per year.' },
  ],
  compute: (v) => {
    const premium = num(v.premium);
    const fee = num(v.fee);
    const claims = num(v.claims);
    const repair = num(v.repair);
    const covered = num(v.covered);
    if ([premium, fee, claims, repair, covered].some((x) => x === null)) return { net: null };
    if (premium! < 0 || fee! < 0 || claims! < 0 || repair! <= 0 || covered! <= 0 || covered! > 100) return { net: null };
    const perClaim = (repair! * covered!) / 100;
    const benefit = claims! * perClaim;
    const cost = premium! + claims! * fee!;
    const net = benefit - cost;
    const denom = perClaim - fee!;
    const breakEven = denom > 0 ? premium! / denom : null;
    const verdict = net > 0 ? `The plan saves you ${money(net, 0)} a year` : net < 0 ? `The plan costs you ${money(-net, 0)} a year more than it saves` : 'The plan breaks even';
    return {
      net,
      benefit,
      cost,
      breakEven,
      verdict,
      chart: {
        type: 'bar',
        title: 'Yearly cost versus repairs covered',
        categories: ['Cost of the plan', 'Repairs covered'],
        series: [{ name: 'Per year', values: [cost, benefit] }],
        format: { format: 'currency', precision: 0 },
        highlight: net >= 0 ? 1 : 0,
      },
      steps: [
        `Covered per claim = ${money(repair!, 0)} × ${covered}% = ${money(perClaim)}`,
        `Repairs covered = ${claims} × ${money(perClaim)} = ${money(benefit, 0)}`,
        `Cost = ${money(premium!, 0)} + ${claims} × ${money(fee!, 0)} = ${money(cost, 0)}`,
        `Net = ${money(benefit, 0)} − ${money(cost, 0)} = ${money(net, 0)}`,
      ],
      note: breakEven === null
        ? 'Each claim saves less than its service fee, so the plan can never pay for itself at these numbers.'
        : 'Denied claims, caps and rental or older appliances are not modelled. Use your real repair history for the claim count.',
    };
  },
  content: {
    formula: [
      'Covered per claim = average repair × share covered',
      'Net per year = claims × covered per claim − (premium + claims × service fee)',
      'Break-even claims = premium ÷ (covered per claim − service fee)',
    ],
    body: [
      'A home warranty charges a yearly premium and a service fee each time you call a technician, then pays for covered repairs on systems and appliances. It is a bet on how many repairs you will have. It pays off only if you file more claims than the break-even number.',
      'With the defaults, a $600 plan with a $100 fee per claim, 1.5 claims a year and $450 repairs 80% covered pays out $540 of repairs and costs $750, a net loss of $210 a year. Each claim saves $360 minus the $100 fee, $260, so you need about 2.31 claims a year to break even.',
      'The real value depends on your home: older appliances and heavy-use systems claim more often. You can also self-insure by setting money aside each year. See the extended warranty calculator for the same question on a single purchase.',
    ],
    faq: [
      { q: 'What do home warranties usually exclude?', a: 'Pre-existing conditions, improper maintenance, cosmetic damage and parts over a cap are common exclusions. Read the contract before you buy.' },
      { q: 'Is saving the money myself better?', a: 'If you can cover a repair bill, setting aside the premium yourself keeps what you do not spend. A warranty helps most when a large surprise bill would hurt.' },
      { q: 'Does this include denied claims?', a: 'Only through the share-covered input. Lower it to reflect caps and denials. The calculator does not model them separately.' },
      { q: 'How do I estimate claims per year?', a: 'Look at your repair history for the last few years and the age of your appliances and systems. A new home may claim far less than one with old equipment.' },
      { q: 'Does it count the value of avoiding hassle?', a: 'No. It is money only. Finding and scheduling a repair person has a time value that this does not include.' },
    ],
    sources: [
      { label: 'FTC Consumer Advice (home and warranty guidance)', url: 'https://consumer.ftc.gov/' },
    ],
  },
  related: ['extended-warranty-worth-it', 'home-maintenance-budget', 'mortgage', 'emergency-fund'],
  examples: [
    {
      // python: perClaim 360; benefit 540; cost 750; net -210; breakEven 600/260 = 2.3077
      values: { premium: 600, fee: 100, claims: 1.5, repair: 450, covered: 80 },
      expect: { benefit: 540, cost: 750, net: -210, breakEven: 2.31 },
      tolerance: 0.01,
    },
    {
      // perClaim 420; benefit 210; cost 577.5; net -367.5; breakEven 540/345 = 1.5652
      values: { premium: 540, fee: 75, claims: 0.5, repair: 600, covered: 70 },
      expect: { benefit: 210, cost: 577.5, net: -367.5, breakEven: 1.57 },
      tolerance: 0.01,
    },
    {
      // perClaim 810; benefit 810; cost 845; net -35; breakEven 720/685 = 1.0511
      values: { premium: 720, fee: 125, claims: 1, repair: 900, covered: 90 },
      expect: { benefit: 810, cost: 845, net: -35, breakEven: 1.05 },
      tolerance: 0.01,
    },
  ],
});
