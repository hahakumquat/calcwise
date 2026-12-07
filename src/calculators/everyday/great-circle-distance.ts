import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'great-circle-distance',
  title: 'Great Circle Distance Calculator',
  category: 'everyday',
  description: 'Calculate the great-circle distance between two latitude and longitude points in km, miles and nautical miles with the haversine formula.',
  keywords: ['great circle distance calculator', 'distance between coordinates', 'haversine formula calculator', 'latitude longitude distance', 'flight distance calculator', 'nautical miles between points'],
  updated: '2026-12-06',
  inputs: [
    { id: 'lat1', label: 'Point A latitude', type: 'number', default: 40.6413, min: -90, max: 90, step: 0.0001, suffix: '°', info: 'Decimal degrees, north positive. Default is JFK airport.' },
    { id: 'lon1', label: 'Point A longitude', type: 'number', default: -73.7781, min: -180, max: 180, step: 0.0001, suffix: '°', info: 'Decimal degrees, east positive.' },
    { id: 'lat2', label: 'Point B latitude', type: 'number', default: 51.47, min: -90, max: 90, step: 0.0001, suffix: '°', info: 'Decimal degrees, north positive. Default is London Heathrow.' },
    { id: 'lon2', label: 'Point B longitude', type: 'number', default: -0.4543, min: -180, max: 180, step: 0.0001, suffix: '°', info: 'Decimal degrees, east positive.' },
  ],
  outputs: [
    { id: 'km', label: 'Distance', suffix: 'km', precision: 0, primary: true, info: 'Shortest distance over the Earth’s surface, using a mean radius of 6,371 km.' },
    { id: 'mi', label: 'Distance', suffix: 'mi', precision: 0, info: 'Kilometres ÷ 1.609344.' },
    { id: 'nmi', label: 'Distance', suffix: 'nmi', precision: 0, info: 'Kilometres ÷ 1.852.' },
  ],
  compute: (v) => {
    const a = num(v.lat1), b = num(v.lon1), c = num(v.lat2), d = num(v.lon2);
    if (a === null || b === null || c === null || d === null) return { km: null };
    if (Math.abs(a) > 90 || Math.abs(c) > 90) return { km: null, error: 'Latitude must be between −90 and 90.' };
    if (Math.abs(b) > 180 || Math.abs(d) > 180) return { km: null, error: 'Longitude must be between −180 and 180.' };
    const R = 6371;
    const r = (x: number) => (x * Math.PI) / 180;
    const h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2;
    const km = 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
    return {
      km,
      mi: km / 1.609344,
      nmi: km / 1.852,
      note: 'A straight line over a spherical Earth. Flights and roads are longer, and the true value can differ by up to about 0.5% because the Earth is not a perfect sphere.',
      chart: {
        type: 'bar',
        title: 'Distance in three units',
        categories: ['km', 'miles', 'nautical miles'],
        series: [{ name: 'Distance', values: [km, km / 1.609344, km / 1.852] }],
        format: { format: 'integer' },
      },
      steps: [`a = sin²(Δφ/2) + cos φ₁ cos φ₂ sin²(Δλ/2) = ${h.toFixed(6)}`, `d = 2 × 6371 × asin(√a) = ${km.toFixed(1)} km`],
    };
  },
  content: {
    formula: ['a = sin²(Δφ ÷ 2) + cos φ₁ × cos φ₂ × sin²(Δλ ÷ 2)', 'd = 2R × asin(√a), R = 6,371 km'],
    body: [
      'The great-circle distance is the shortest path between two points on a sphere. It is why long flights on a map curve towards the pole. The haversine formula calculates it from the latitude and longitude of the two points.',
      'Enter the coordinates of both points in decimal degrees, with north and east positive. The defaults are JFK and London Heathrow. The result is given in kilometres, miles and nautical miles.',
      'The calculation treats the Earth as a sphere with a mean radius of 6,371 km, which is accurate to within about half a percent. Actual flights are longer because of routing and winds.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['New York JFK (40.6413, −73.7781) to London Heathrow (51.4700, −0.4543) is 5,540 km, which is 3,442 miles or 2,991 nautical miles.'] },
    ],
    faq: [
      { q: 'What is the haversine formula?', a: 'A way to find the great-circle distance between two points from their latitudes and longitudes, using the sine of half the differences.' },
      { q: 'How far is JFK from Heathrow?', a: 'About 5,540 km (3,442 miles).' },
      { q: 'Is it the distance a plane flies?', a: 'Roughly, but routes are longer because of airways, winds and weather.' },
      { q: 'How accurate is it?', a: 'Within about 0.5% because it treats the Earth as a sphere.' },
    ],
    sources: [
      { label: 'Sinnott, R. W. (1984). Virtues of the haversine. Sky and Telescope 68(2):159' },
    ],
  },
  related: ['layover-buffer', 'airport-leave-time', 'drive-vs-fly-cost', 'time-zone-converter', 'tv-viewing-distance'],
  examples: [
    { values: { lat1: 40.6413, lon1: -73.7781, lat2: 51.47, lon2: -0.4543 }, expect: { km: 5540.011318, mi: 3442.403438, nmi: 2991.366802 }, tolerance: 1e-4 },
    // quarter of the equator: 6371 × π / 2 = 10007.5434
    { values: { lat1: 0, lon1: 0, lat2: 0, lon2: 90 }, expect: { km: 10007.543398 }, tolerance: 1e-4 },
  ],
});
