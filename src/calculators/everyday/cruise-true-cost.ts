import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'cruise-true-cost',
  title: 'Cruise True Cost Calculator',
  category: 'everyday',
  description: 'Add taxes, gratuities, drinks, excursions, flights and insurance to the cruise fare to see the real total, the cost per person and per night.',
  keywords: ['cruise true cost', 'how much does a cruise really cost', 'cruise cost calculator', 'cruise gratuities and extras', 'cruise budget'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'fare', label: 'Fare per person', type: 'number', prefix: '$', default: 899, min: 0, step: 10, info: 'The advertised cabin price for one traveller.' },
    { id: 'people', label: 'Travellers', type: 'number', default: 2, min: 1, step: 1, info: 'Number of people sharing the booking.' },
    { id: 'nights', label: 'Nights', type: 'number', default: 7, min: 1, step: 1, info: 'Length of the cruise.' },
    { id: 'taxes', label: 'Taxes and port fees per person', type: 'number', prefix: '$', default: 180, min: 0, step: 5, info: 'Often listed separately from the fare.' },
    { id: 'grat', label: 'Gratuities per person per night', type: 'number', prefix: '$', default: 18.5, min: 0, step: 0.5, info: 'Many lines add these automatically. Check yours.' },
    { id: 'drinks', label: 'Drinks and extras per person per night', type: 'number', prefix: '$', default: 35, min: 0, step: 1, info: 'Drink packages, Wi-Fi and onboard spending.' },
    { id: 'excursions', label: 'Excursions per person', type: 'number', prefix: '$', default: 150, min: 0, step: 10, info: 'Shore tours for the whole trip.' },
    { id: 'transport', label: 'Flights, parking and transfers (group)', type: 'number', prefix: '$', default: 400, min: 0, step: 10, info: 'Getting to and from the port, for everyone together.' },
    { id: 'insurance', label: 'Travel insurance (group)', type: 'number', prefix: '$', default: 120, min: 0, step: 10, info: 'Total premium for the whole group.' },
  ],
  outputs: [
    { id: 'total', label: 'Total trip cost', format: 'currency', precision: 2, primary: true, info: 'Fare plus every extra for the whole group.' },
    { id: 'perPerson', label: 'Per person', format: 'currency', precision: 2, info: 'Total ÷ travellers.' },
    { id: 'perNight', label: 'Per night (whole group)', format: 'currency', precision: 2, info: 'Total ÷ nights.' },
    { id: 'extrasShare', label: 'Share on top of the fare', format: 'percent', precision: 1, info: '(Total − fare) ÷ total.' },
  ],
  compute: (v) => {
    const fare = num(v.fare);
    const people = num(v.people);
    const nights = num(v.nights);
    const taxes = num(v.taxes);
    const grat = num(v.grat);
    const drinks = num(v.drinks);
    const excursions = num(v.excursions);
    const transport = num(v.transport);
    const insurance = num(v.insurance);
    if ([fare, people, nights, taxes, grat, drinks, excursions, transport, insurance].some((x) => x === null)) return { total: null };
    const [f, p, n, t, g, d, e, tr, ins] = [fare!, people!, nights!, taxes!, grat!, drinks!, excursions!, transport!, insurance!];
    if (p < 1 || n < 1 || [f, t, g, d, e, tr, ins].some((x) => x < 0)) return { total: null };
    const fareTotal = f * p;
    const taxTotal = t * p;
    const gratTotal = g * n * p;
    const drinkTotal = d * n * p;
    const excTotal = e * p;
    const total = fareTotal + taxTotal + gratTotal + drinkTotal + excTotal + tr + ins;
    const perPerson = total / p;
    const perNight = total / n;
    const share = total > 0 ? (total - fareTotal) / total : 0;
    return {
      total,
      perPerson,
      perNight,
      extrasShare: share * 100,
      tone: share <= 0.25 ? 'good' : share <= 0.5 ? 'ok' : 'warn',
      badge: `${fmt(share * 100, 0)}% on top of the fare`,
      note: `The ${money(fareTotal)} fare grows to ${money(total)} once taxes, gratuities, drinks, excursions, transport and insurance are added. That is ${money(perPerson)} per person and ${money(perNight)} per night for the group. Prices are your own inputs, not quotes.`,
      chart: {
        type: 'bar' as const,
        title: 'Where the money goes',
        categories: ['Fare', 'Taxes', 'Gratuities', 'Drinks', 'Excursions', 'Transport', 'Insurance'],
        series: [{ name: 'Cost', values: [fareTotal, taxTotal, gratTotal, drinkTotal, excTotal, tr, ins].map((x) => +x.toFixed(2)) }],
        format: { format: 'currency' as const },
        highlight: 0,
      },
      steps: [
        `Fare ${money(fareTotal)} + taxes ${money(taxTotal)} + gratuities ${money(gratTotal)} + drinks ${money(drinkTotal)}`,
        `+ excursions ${money(excTotal)} + transport ${money(tr)} + insurance ${money(ins)} = ${money(total)}`,
        `Per person = ${money(total)} ÷ ${fmt(p)} = ${money(perPerson)}; per night = ${money(total)} ÷ ${fmt(n)} = ${money(perNight)}`,
      ],
    };
  },
  content: {
    formula: [
      'Total = fare + taxes + gratuities + drinks + excursions + transport + insurance',
      'Gratuities and drinks = rate per night × nights × travellers',
      'Per person = total ÷ travellers; per night = total ÷ nights',
      'Share on top of the fare = (total − fare) ÷ total',
    ],
    body: [
      'A cruise fare is only the start. Taxes, daily gratuities, drinks, shore excursions, getting to the port and insurance can add as much again. This calculator puts them all in one total so you can compare a cruise with other trips honestly.',
      'Example: two people on a 7-night cruise at $899 each pay $1,798 in fare. Taxes add $360, gratuities $259, drinks $490, excursions $300, transport $400 and insurance $120. The total is $3,727, or $1,863.50 per person and $532.43 per night, with 51.8% on top of the fare.',
      'Every price is your own input, not a quote. Add any other onboard spending into the drinks and extras line. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much does a cruise really cost?', a: 'More than the fare. In the example, a $1,798 fare for two becomes $3,727 once extras are added, with 51.8% on top of the fare.' },
      { q: 'Are gratuities mandatory?', a: 'Many cruise lines add them automatically per person per night. Check your booking and enter the amount here.' },
      { q: 'Does it include other onboard spending?', a: 'Add it to the drinks and extras line. That line is multiplied by nights and travellers.' },
      { q: 'Are the prices real quotes?', a: 'No. The defaults are examples. Replace them with the prices on your own booking.' },
      { q: 'How is the cost per night worked out?', a: 'Total cost for the whole group divided by the number of nights. $3,727 ÷ 7 is $532.43.' },
    ],
    sources: [],
  },
  related: ['trip-budget', 'trip-cost-split-by-nights', 'hotel-resort-fee-true-cost'],
  examples: [
    // fare 1798; taxes 360; grat 18.5*7*2 = 259; drinks 35*7*2 = 490; exc 300; transport 400; ins 120; total 3727; /2 = 1863.5; /7 = 532.4286; (3727-1798)/3727 = 51.757%
    { values: { fare: 899, people: 2, nights: 7, taxes: 180, grat: 18.5, drinks: 35, excursions: 150, transport: 400, insurance: 120 }, expect: { total: 3727, perPerson: 1863.5, perNight: 532.4286, extrasShare: 51.7574 }, tolerance: 0.001 },
  ],
});
