import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const G0 = 9.80665;

const FLUIDS: Record<string, { name: string; rho: number }> = {
  fresh: { name: 'Fresh water', rho: 1000 },
  sea: { name: 'Sea water', rho: 1025 },
};

export default defineCalculator({
  slug: 'buoyancy-float-or-sink',
  title: 'Will It Float? Buoyancy Calculator',
  category: 'other',
  description: 'Find out whether an object floats or sinks from its mass, volume and the fluid density, with the submerged fraction, buoyant force and net force.',
  metaDescription: 'Will it float? Enter an object\'s mass and volume to see if it floats or sinks in fresh or sea water, how much is submerged, and the buoyant force.',
  updated: '2026-11-29',
  keywords: ['will it float calculator', 'buoyancy calculator', 'float or sink calculator', 'archimedes principle calculator', 'buoyant force calculator', 'submerged fraction'],
  inputs: [
    { id: 'mass', label: 'Object mass (kg)', type: 'number', default: 15, min: 0, step: 0.1, info: 'Total mass of the object in kilograms, including anything inside it.' },
    { id: 'volume', label: 'Object volume', type: 'number', default: 0.02, min: 0, step: 0.001, info: 'Total volume of the whole object, including any air inside it, in the unit chosen below.' },
    { id: 'volUnit', label: 'Volume unit', type: 'select', segmented: true, default: 'm3', options: [
      { value: 'm3', label: 'm³' },
      { value: 'l', label: 'litres' },
    ], info: '1 m³ is 1,000 litres.' },
    { id: 'fluid', label: 'Fluid', type: 'select', default: 'fresh', options: [
      { value: 'fresh', label: 'Fresh water (1,000 kg/m³)' },
      { value: 'sea', label: 'Sea water (1,025 kg/m³)' },
      { value: 'custom', label: 'Custom density' },
    ], info: 'Pick a common fluid, or choose Custom to enter your own density.' },
    { id: 'rho', label: 'Fluid density (kg/m³)', type: 'number', default: 1000, min: 0, step: 1, showWhen: { input: 'fluid', is: 'custom' }, info: 'Mass of one cubic metre of the fluid, in kg/m³. Oil is roughly 900, mercury about 13,500.' },
  ],
  outputs: [
    { id: 'verdict', label: 'Verdict', format: 'text', primary: true, info: 'Floats if the object is less dense than the fluid, sinks if it is denser, and is neutrally buoyant if the two are equal.' },
    { id: 'density', label: 'Object density (kg/m³)', format: 'number', precision: 2, info: 'Mass divided by volume, in kg/m³.' },
    { id: 'submerged', label: 'Submerged fraction', format: 'percent', precision: 1, info: 'Share of the object volume below the surface when at rest. A floating object has density ÷ fluid density, and a sinking one is 100% under.' },
    { id: 'buoyant', label: 'Max buoyant force (N)', format: 'number', precision: 3, info: 'Weight of the fluid the object would push aside if fully submerged: fluid density × g × volume.' },
    { id: 'weight', label: 'Object weight (N)', format: 'number', precision: 3, info: 'Mass × 9.80665 m/s², the downward pull of gravity.' },
    { id: 'net', label: 'Net downward force when sinking (N)', format: 'number', precision: 3, info: 'Weight minus the maximum buoyant force. Zero when the object floats, because it rests at the level where the forces balance.' },
  ],
  compute: (x) => {
    const m = num(x.mass), volIn = num(x.volume);
    const key = typeof x.fluid === 'string' ? x.fluid : 'fresh';
    const rho = key === 'custom' ? num(x.rho) : (FLUIDS[key]?.rho ?? null);
    if (m === null || volIn === null || rho === null) return { verdict: null };
    if (m <= 0) return { verdict: null, error: 'Enter a mass above 0.' };
    if (volIn <= 0) return { verdict: null, error: 'Enter a volume above 0.' };
    if (rho <= 0) return { verdict: null, error: 'Enter a fluid density above 0.' };
    const V = x.volUnit === 'l' ? volIn / 1000 : volIn;
    const d = m / V;
    const buoyant = rho * G0 * V;
    const weight = m * G0;
    const ratio = d / rho;
    const neutral = Math.abs(ratio - 1) < 1e-9;
    const floats = ratio < 1 && !neutral;
    const submerged = floats ? ratio : 1;
    const net = floats || neutral ? 0 : (m - rho * V) * G0;
    const fluidName = key === 'custom' ? 'your fluid' : FLUIDS[key].name.toLowerCase();
    const steps = [
      `Volume = ${fmt(V, 6)} m³, density = ${fmt(m)} ÷ ${fmt(V, 6)} = ${fmt(d, 6)} kg/m³`,
      `Compare with the fluid: ${fmt(d, 6)} ÷ ${fmt(rho)} = ${fmt(ratio, 5)}`,
      `Max buoyant force = ${fmt(rho)} × ${G0} × ${fmt(V, 6)} = ${fmt(buoyant, 6)} N`,
      `Weight = ${fmt(m)} × ${G0} = ${fmt(weight, 6)} N`,
    ];
    if (floats) steps.push(`Floats with ${fmt(ratio * 100, 4)}% of its volume under the surface`);
    else if (!neutral) steps.push(`Net downward force = (${fmt(m)} − ${fmt(rho * V, 6)}) × ${G0} = ${fmt(net, 6)} N`);
    const chart = {
      type: 'bar' as const,
      title: 'Density compared with common fluids (kg/m³)',
      categories: ['Your object', 'Fresh water', 'Sea water'],
      series: [{ name: 'Density', values: [d, FLUIDS.fresh.rho, FLUIDS.sea.rho] }],
      highlight: 0,
    };
    return {
      verdict: neutral ? 'Neutrally buoyant' : floats ? 'It floats' : 'It sinks',
      density: d,
      submerged,
      buoyant,
      weight,
      net,
      tone: floats || neutral ? 'good' : 'bad',
      badge: neutral
        ? `Same density as ${fluidName}`
        : floats
          ? `${fmt(ratio * 100, 3)}% submerged in ${fluidName}`
          : `Sinks with ${fmt(net, 4)} N net downward`,
      chart,
      steps,
      note: 'Uses the density of the whole object, including trapped air, treated as one solid shape. Waves, shape stability and surface tension are not modelled.',
    };
  },
  content: {
    formula: ['Object density = mass ÷ volume', 'Floats if object density < fluid density', 'Submerged fraction = object density ÷ fluid density', 'Max buoyant force = fluid density × g × volume (g = 9.80665 m/s²)', 'Net force when sinking = (mass − fluid density × volume) × g'],
    body: [
      'Archimedes\' principle says a fluid pushes up on a submerged object with a force equal to the weight of the fluid it displaces. If that push is bigger than the object\'s weight, the object rises until it floats. If not, it sinks. The shortcut is to compare densities: an object less dense than the fluid floats.',
      'A 15 kg object with a volume of 0.02 m³ has a density of 750 kg/m³. In fresh water (1,000 kg/m³) it floats with 75% under the surface. Fully submerged it would feel 1,000 × 9.80665 × 0.02 = 196.13 N of buoyancy, against a weight of 147.10 N.',
      'A 30 kg object of the same size has a density of 1,500 kg/m³, so it sinks. The net downward force is (30 − 20) × 9.80665 = 98.07 N, because the 0.02 m³ of water it displaces has a mass of 20 kg.',
      'Boats float even though steel is dense, because the volume that counts includes the air inside the hull. Salt water is denser than fresh water, so the same object sits higher in the sea.',
    ],
    faq: [
      { q: 'How do I know if something will float?', a: 'Divide its mass by its total volume to get its density. If that is lower than the fluid density (1,000 kg/m³ for fresh water), it floats.' },
      { q: 'What fraction of a floating object is underwater?', a: 'Object density divided by fluid density. A 750 kg/m³ object in fresh water is 750 ÷ 1,000 = 75% submerged.' },
      { q: 'What is the buoyant force on a 0.02 m³ object in fresh water?', a: 'Fluid density × g × volume = 1,000 × 9.80665 × 0.02 = 196.13 N when fully submerged.' },
      { q: 'Why does a steel ship float?', a: 'Its hull encloses a lot of air, so the whole ship has an average density below water. Use the total enclosed volume, not just the steel, in the calculator.' },
      { q: 'Does salt water hold things up better?', a: 'Yes. Sea water is about 1,025 kg/m³, so objects float slightly higher and some that sink in fresh water, between 1,000 and 1,025 kg/m³, will float.' },
    ],
    sources: [],
  },
  related: ['density', 'free-fall', 'pressure-converter'],
  examples: [
    // density 15/0.02 = 750; ratio 0.75; buoyant 1000*9.80665*0.02 = 196.133; weight 15*9.80665 = 147.09975
    { values: { mass: 15, volume: 0.02, volUnit: 'm3', fluid: 'fresh' }, expect: { density: 750, submerged: 0.75, buoyant: 196.133, weight: 147.09975, net: 0, verdict: 'It floats' } },
    // density 1500; sinks; net (30 - 20) * 9.80665 = 98.0665
    { values: { mass: 30, volume: 0.02, volUnit: 'm3', fluid: 'fresh' }, expect: { density: 1500, submerged: 1, net: 98.0665, verdict: 'It sinks' } },
    // 20 litres = 0.02 m3, same as the first example
    { values: { mass: 15, volume: 20, volUnit: 'l', fluid: 'fresh' }, expect: { density: 750, buoyant: 196.133 } },
  ],
});
