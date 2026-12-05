import { defineCalculator } from '../../lib/types';
import { str } from '../../lib/helpers/text';

type Ver = { raw: string; major: number; minor: number; patch: number; pre: string[] };

// Semantic Versioning 2.0.0 grammar. Numeric identifiers have no leading zeros.
const NUM = '(0|[1-9]\\d*)';
const IDENT = '(?:0|[1-9]\\d*|\\d*[A-Za-z-][0-9A-Za-z-]*)';
const RE = new RegExp(`^v?${NUM}\\.${NUM}\\.${NUM}(?:-(${IDENT}(?:\\.${IDENT})*))?(?:\\+[0-9A-Za-z-]+(?:\\.[0-9A-Za-z-]+)*)?$`);

function parse(s: string): Ver | null {
  const m = RE.exec(s.trim());
  if (!m) return null;
  return { raw: s.trim(), major: Number(m[1]), minor: Number(m[2]), patch: Number(m[3]), pre: m[4] ? m[4].split('.') : [] };
}

const isNum = (x: string) => /^\d+$/.test(x);

/** Precedence per semver.org section 11: negative if a < b, 0 if equal, positive if a > b. */
export function compareVersions(a: Ver, b: Ver): number {
  for (const k of ['major', 'minor', 'patch'] as const) if (a[k] !== b[k]) return a[k] < b[k] ? -1 : 1;
  if (!a.pre.length || !b.pre.length) return a.pre.length === b.pre.length ? 0 : a.pre.length ? -1 : 1;
  for (let i = 0; i < Math.min(a.pre.length, b.pre.length); i++) {
    const x = a.pre[i], y = b.pre[i];
    if (x === y) continue;
    if (isNum(x) && isNum(y)) return Number(x) < Number(y) ? -1 : 1;
    if (isNum(x) !== isNum(y)) return isNum(x) ? -1 : 1;
    return x < y ? -1 : 1;
  }
  return a.pre.length === b.pre.length ? 0 : a.pre.length < b.pre.length ? -1 : 1;
}

export default defineCalculator({
  slug: 'semver-compare',
  title: 'Semver Compare: Which Version Is Newer?',
  category: 'developer',
  description: 'Compare two semantic versions by the official Semantic Versioning 2.0.0 rules, handle pre-releases like beta.2 vs beta.11, and sort a list oldest to newest.',
  keywords: ['semver compare', 'semantic version compare', 'which version is newer', 'semver pre-release order', 'compare version numbers', 'semver sort'],
  layout: 'wide',
  inputs: [
    { id: 'a', label: 'Version A', type: 'text', default: '1.0.0-beta.2', placeholder: '1.0.0-beta.2', info: 'A semantic version: MAJOR.MINOR.PATCH, optionally with a -pre-release and +build part. A leading v is ignored.' },
    { id: 'b', label: 'Version B', type: 'text', default: '1.0.0-beta.11', placeholder: '1.0.0-beta.11', info: 'The version to compare against A, in the same format.' },
    { id: 'more', label: 'More versions to sort (optional)', type: 'textarea', mono: true, rows: 5, default: '1.0.0\n1.0.0-rc.1\n1.0.0-alpha', placeholder: 'One version per line', info: 'Up to 10 extra versions, one per line. They are sorted together with A and B from oldest to newest.' },
  ],
  outputs: [
    { id: 'verdict', label: 'Result', format: 'text', primary: true, info: 'Which of the two versions has higher precedence under Semantic Versioning 2.0.0.' },
    { id: 'newer', label: 'Newer version', format: 'text', info: 'The version with higher precedence, or both when they are equal.' },
    { id: 'sorted', label: 'Sorted, oldest to newest', format: 'code', info: 'A, B and your extra versions in ascending precedence order. Versions that differ only by build metadata count as equal and keep their input order.' },
  ],
  compute: (v) => {
    const a = parse(str(v.a)), b = parse(str(v.b));
    if (!str(v.a).trim() || !str(v.b).trim()) return { verdict: null, error: 'Enter both versions.' };
    if (!a) return { verdict: null, error: `“${str(v.a).trim()}” is not a valid semantic version. Use MAJOR.MINOR.PATCH, e.g. 1.4.2 or 2.0.0-rc.1.` };
    if (!b) return { verdict: null, error: `“${str(v.b).trim()}” is not a valid semantic version. Use MAJOR.MINOR.PATCH, e.g. 1.4.2 or 2.0.0-rc.1.` };
    const lines = str(v.more).split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    if (lines.length > 10) return { verdict: null, error: 'Please list at most 10 extra versions.' };
    const extra: Ver[] = [];
    for (const l of lines) {
      const p = parse(l);
      if (!p) return { verdict: null, error: `“${l}” in the list is not a valid semantic version.` };
      extra.push(p);
    }
    const c = compareVersions(a, b);
    const sorted = [a, b, ...extra].sort(compareVersions).map((x) => x.raw).join('\n');
    const verdict = c === 0 ? 'Equal precedence' : c < 0 ? `${a.raw} is older than ${b.raw}` : `${a.raw} is newer than ${b.raw}`;
    return {
      verdict,
      newer: c === 0 ? 'Neither (equal)' : c < 0 ? b.raw : a.raw,
      sorted,
      tone: c === 0 ? 'ok' : 'good',
      steps: [
        `Compared major, minor and patch numbers as integers: ${a.major}.${a.minor}.${a.patch} vs ${b.major}.${b.minor}.${b.patch}`,
        'If those match, a version without a pre-release is newer than one with a pre-release; otherwise pre-release parts are compared piece by piece (numbers numerically, words in ASCII order, numbers before words).',
        'Build metadata after + is ignored.',
      ],
    };
  },
  content: {
    formula: ['Order: major → minor → patch → pre-release (a release beats its own pre-release)', 'Pre-release identifiers: numeric < alphanumeric; numbers compared as integers, words in ASCII order; fewer identifiers < more'],
    body: [
      'Semantic Versioning 2.0.0 defines exactly how to decide which version is newer. Major, minor and patch are compared as whole numbers, so 1.10.0 is newer than 1.9.0. A version with a pre-release tag, such as 1.0.0-rc.1, sits below the plain 1.0.0 it leads up to.',
      'Pre-release tags are split at dots and compared left to right. Digits-only pieces are compared as numbers, so beta.2 is older than beta.11, even though “11” sorts before “2” as plain text. Pieces with letters are compared in ASCII order, and a numeric piece always ranks below a lettered one. If every shared piece matches, the tag with fewer pieces is older.',
      'Build metadata, the part after +, never affects precedence. 1.0.0+build.5 and 1.0.0+build.9 are equal. This tool follows the spec only; some package managers add their own rules for ranges and tags.',
    ],
    faq: [
      { q: 'Is 1.0.0-beta.2 older than 1.0.0-beta.11?', a: 'Yes. The pieces after beta are numeric, so 2 and 11 are compared as numbers and 2 is lower. The spec’s own ordering is 1.0.0-alpha < 1.0.0-alpha.1 < 1.0.0-alpha.beta < 1.0.0-beta < 1.0.0-beta.2 < 1.0.0-beta.11 < 1.0.0-rc.1 < 1.0.0.' },
      { q: 'Is 1.0.0 newer than 1.0.0-rc.1?', a: 'Yes. A version with a pre-release tag has lower precedence than the same version without one.' },
      { q: 'Does build metadata change which version is newer?', a: 'No. Anything after + is ignored, so 1.0.0+a and 1.0.0+b compare as equal.' },
      { q: 'Why does 1.10.0 beat 1.9.0?', a: 'Minor numbers are compared as integers, and 10 is greater than 9. Comparing them as text would give the wrong answer.' },
    ],
    sources: [
      { label: 'Semantic Versioning 2.0.0, section 11', url: 'https://semver.org/#spec-item-11' },
    ],
  },
  related: ['cron-explainer', 'chmod-calculator', 'base64'],
  examples: [
    { values: { a: '1.0.0-beta.2', b: '1.0.0-beta.11', more: '1.0.0\n1.0.0-rc.1\n1.0.0-alpha' }, expect: { verdict: '1.0.0-beta.2 is older than 1.0.0-beta.11', newer: '1.0.0-beta.11', sorted: '1.0.0-alpha\n1.0.0-beta.2\n1.0.0-beta.11\n1.0.0-rc.1\n1.0.0' } },
    { values: { a: 'v1.10.0', b: '1.9.0', more: '' }, expect: { verdict: 'v1.10.0 is newer than 1.9.0', newer: 'v1.10.0' } },
    { values: { a: '1.0.0+build.5', b: '1.0.0+build.9', more: '' }, expect: { verdict: 'Equal precedence' } },
    { values: { a: '1.0.0-alpha.1', b: '1.0.0-alpha.beta', more: '' }, expect: { verdict: '1.0.0-alpha.1 is older than 1.0.0-alpha.beta' } },
  ],
});
