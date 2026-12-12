import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'flight-carbon-footprint',
  title: 'Flight Carbon Footprint Calculator',
  category: 'everyday',
  description: 'Estimate the CO2e of a flight from distance, travellers and an emission factor you can edit, plus offset cost and the same distance driven by car.',
  keywords: ['flight carbon footprint calculator', 'flight co2 calculator', 'carbon emissions of a flight', 'co2e per passenger km', 'flight offset cost'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'distance', label: 'One-way distance', type: 'number', unit: 'length', units: ['km', 'mi'], defaultUnit: 'km', default: 3000, min: 0, info: 'Flight distance in one direction. Try the great circle distance calculator for airport pairs.' },
    { id: 'round', label: 'Round trip', type: 'toggle', default: true, info: 'On: the trip is flown both ways, so the distance counts twice.' },
    { id: 'people', label: 'Travellers', type: 'number', default: 2, min: 1, step: 1, info: 'Number of passengers on the same flights.' },
    { id: 'factor', label: 'Emission factor (kg CO2e per passenger-km)', type: 'number', default: 0.15, min: 0, step: 0.01, info: 'Example estimate only. Published factors differ by source, flight length, seat class and whether non-CO2 effects are included. Replace it with a figure from a source you trust.' },
    { id: 'price', label: 'Offset price per tonne', type: 'number', prefix: '$', default: 25, min: 0, step: 1, info: 'Example price only. Offset prices and quality vary widely. Enter the price you were quoted.' },
    { id: 'carFactor', label: 'Car emission factor (kg CO2e per km)', type: 'number', default: 0.17, min: 0.001, step: 0.01, info: 'Example estimate only. It depends on the vehicle and fuel. Replace it with your own figure.' },
  ],
  outputs: [
    { id: 'kg', label: 'Total emissions', suffix: 'kg CO2e', precision: 0, primary: true, info: 'Distance × trips × travellers × emission factor.' },
    { id: 'tonnes', label: 'Total emissions', suffix: 'tonnes CO2e', precision: 2, info: 'Kilograms ÷ 1,000.' },
    { id: 'offset', label: 'Offset cost', format: 'currency', precision: 2, info: 'Tonnes × offset price per tonne.' },
    { id: 'carKm', label: 'Equivalent driving', suffix: 'km by car', precision: 0, info: 'Total kg ÷ car emission factor.' },
    { id: 'perTraveller', label: 'Per traveller', suffix: 'kg CO2e', precision: 0, info: 'Total kilograms ÷ travellers.' },
  ],
  compute: (v) => {
    const distM = num(v.distance);
    const people = num(v.people);
    const factor = num(v.factor);
    const price = num(v.price);
    const car = num(v.carFactor);
    if (distM === null || people === null || factor === null || price === null || car === null) return { kg: null };
    if (distM < 0 || people < 1 || factor < 0 || price < 0 || car <= 0) return { kg: null };
    const km = distM / 1000; // length base unit is metres
    const legs = v.round === 'on' ? 2 : 1;
    const kg = km * legs * people * factor;
    const tonnes = kg / 1000;
    const offset = tonnes * price;
    const carKm = kg / car;
    const perTraveller = kg / people;
    return {
      kg,
      tonnes,
      offset,
      carKm,
      perTraveller,
      tone: 'ok',
      badge: 'Estimate from your emission factor',
      chart: {
        type: 'bar',
        title: 'Emissions: flight versus the same distance by car',
        categories: ['Flight', 'Car (same km, one car)'],
        series: [{ name: 'kg CO2e', values: [kg, km * legs * car] }],
        format: { format: 'number', precision: 0 },
        highlight: 0,
      },
      steps: [
        `Distance flown = ${+km.toFixed(1)} km × ${legs} ${legs === 1 ? 'leg' : 'legs'} × ${+people.toFixed(0)} travellers = ${+(km * legs * people).toFixed(1)} passenger-km`,
        `Emissions = ${+(km * legs * people).toFixed(1)} × ${+factor.toFixed(4)} = ${+kg.toFixed(1)} kg CO2e`,
        `Offset = ${+tonnes.toFixed(3)} t × $${+price.toFixed(2)} = $${offset.toFixed(2)}`,
      ],
      note: 'This is an estimate, not a measurement. It uses the example emission factors above unless you change them, and real figures differ by source, aircraft, seat class and flight length. Offset quality varies and is not endorsed here.',
    };
  },
  content: {
    formula: [
      'Passenger-km = one-way km × legs (2 if round trip) × travellers',
      'Total kg CO2e = passenger-km × emission factor',
      'Tonnes = kg ÷ 1,000',
      'Offset cost = tonnes × price per tonne',
      'Equivalent car km = total kg ÷ car emission factor',
    ],
    body: [
      'A flight\'s carbon footprint is roughly the distance flown times an emission factor in kilograms of CO2e per passenger-kilometre. Published factors differ by source and by flight length, seat class and whether non-CO2 effects are counted, so the factor here is an input you can change. The default of 0.15 is an example, not an official figure.',
      'With the example numbers, a 3,000 km one-way trip flown round trip by 2 travellers is 12,000 passenger-km. At 0.15 kg per passenger-km that is 1,800 kg, or 1.8 tonnes. At $25 a tonne an offset would cost $45.00, and the same emissions equal about 10,588 km driven at 0.17 kg per km. Each traveller accounts for 900 kg.',
      'Treat the result as an estimate. Look up a factor from a source you trust for your route and enter it above.',
    ],
    faq: [
      { q: 'Why do flight carbon calculators disagree?', a: 'They use different emission factors and assumptions: flight length, seat class, load, and whether effects beyond CO2 are included. Change the factor above to match the source you prefer.' },
      { q: 'Are carbon offsets reliable?', a: 'Quality varies a lot between projects and sellers. The offset price here is an example input, and this page does not endorse any offset provider.' },
      { q: 'Is this exact?', a: 'No. It is an estimate from the factor you enter, multiplied by distance and passengers.' },
      { q: 'What does the example work out to?', a: '3,000 km one way, round trip, 2 travellers at 0.15 kg per passenger-km gives 1,800 kg (1.8 tonnes), $45.00 to offset at $25 a tonne, about 10,588 km by car at 0.17 kg per km, and 900 kg per traveller.' },
      { q: 'How are miles handled?', a: 'Switch the distance unit to miles and it is converted at 1.609344 km per mile before the factor is applied. The factor stays per kilometre.' },
    ],
    sources: [],
  },
  related: ['great-circle-distance', 'ev-vs-gas-cost', 'trip-budget'],
  examples: [
    {
      // python: 3000*2*2*0.15 = 1800 kg; 1.8 t; offset 1.8*25 = 45; car 1800/0.17 = 10588.2353; per traveller 900
      values: { distance: 3000000, round: 'on', people: 2, factor: 0.15, price: 25, carFactor: 0.17 },
      expect: { kg: 1800, tonnes: 1.8, offset: 45, carKm: 10588.235294117647, perTraveller: 900 },
      tolerance: 1e-6,
    },
    {
      // one-way, 1 traveller: 1000 km * 0.2 = 200 kg; 0.2 t; offset 0.2*30 = 6; car 200/0.2 = 1000; per traveller 200
      values: { distance: 1000000, round: 'off', people: 1, factor: 0.2, price: 30, carFactor: 0.2 },
      expect: { kg: 200, tonnes: 0.2, offset: 6, carKm: 1000, perTraveller: 200 },
      tolerance: 1e-6,
    },
  ],
});
