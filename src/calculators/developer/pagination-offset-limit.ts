import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 });

export default defineCalculator({
  slug: 'pagination-offset-limit',
  title: 'Pagination Offset and Limit Calculator',
  category: 'developer',
  description: 'Turn a page number and page size into the SQL LIMIT and OFFSET, plus total pages, the first and last item on the page, and how many items sit on the last page.',
  keywords: ['pagination calculator', 'offset limit calculator', 'sql limit offset page number', 'total pages from item count', 'page number to offset', 'api pagination offset formula'],
  updated: '2026-12-07',
  inputs: [
    { id: 'total', label: 'Total items', type: 'number', default: 1234, min: 1, step: 1, info: 'How many rows or records exist in total.' },
    { id: 'size', label: 'Page size', type: 'number', default: 25, min: 1, step: 1, info: 'How many items each page holds (your LIMIT).' },
    { id: 'page', label: 'Page number (1-based)', type: 'number', default: 5, min: 1, step: 1, info: 'The page you want, counting from 1.' },
  ],
  outputs: [
    { id: 'sql', label: 'SQL clause', format: 'code', primary: true, info: 'A ready-to-copy LIMIT and OFFSET clause for this page.' },
    { id: 'offset', label: 'Offset', format: 'integer', info: '(page − 1) × page size: how many items to skip.' },
    { id: 'pages', label: 'Total pages', format: 'integer', info: 'Total items ÷ page size, rounded up.' },
    { id: 'first', label: 'First item on page', format: 'integer', info: 'Offset + 1, as a 1-based position.' },
    { id: 'last', label: 'Last item on page', format: 'integer', info: 'The smaller of page × page size and total items.' },
    { id: 'lastCount', label: 'Items on the last page', format: 'integer', info: 'Total − (total pages − 1) × page size.' },
  ],
  compute: (v) => {
    const total = num(v.total);
    const size = num(v.size);
    const page = num(v.page);
    if (total === null || size === null || page === null) return { sql: null };
    if (![total, size, page].every(Number.isInteger) || total < 1 || size < 1 || page < 1) return { sql: null, error: 'Total items, page size and page number must be whole numbers of at least 1.' };
    const pages = Math.ceil(total / size);
    if (page > pages) return { sql: null, error: `Page ${fmt(page)} does not exist: with ${fmt(total)} items at ${fmt(size)} per page there are only ${fmt(pages)} pages.` };
    const offset = (page - 1) * size;
    const first = offset + 1;
    const last = Math.min(page * size, total);
    const lastCount = total - (pages - 1) * size;
    return {
      sql: `LIMIT ${size} OFFSET ${offset}`,
      offset,
      pages,
      first,
      last,
      lastCount,
      tone: 'good',
      badge: `Page ${fmt(page)} of ${fmt(pages)}`,
      note: page === pages ? 'This is the last page, so it may hold fewer items than the page size.' : undefined,
      chart: {
        type: 'donut' as const,
        title: 'Where this page sits in the data',
        slices: [
          { label: 'Before this page', value: offset },
          { label: 'This page', value: last - offset },
          { label: 'After this page', value: total - last },
        ].filter((s) => s.value > 0),
        format: { format: 'integer' as const },
        centerLabel: 'Items',
        centerValue: fmt(total),
      },
      steps: [
        `Total pages = ceil(${fmt(total)} ÷ ${fmt(size)}) = ${fmt(pages)}`,
        `Offset = (${fmt(page)} − 1) × ${fmt(size)} = ${fmt(offset)}`,
        `Items on this page = ${fmt(first)} to ${fmt(last)}`,
        `Last page holds ${fmt(total)} − (${fmt(pages)} − 1) × ${fmt(size)} = ${fmt(lastCount)} items`,
      ],
    };
  },
  content: {
    formula: ['Total pages = ceil(total ÷ page size)', 'Offset = (page − 1) × page size', 'First item = offset + 1', 'Last item = min(page × page size, total)', 'Items on last page = total − (total pages − 1) × page size'],
    body: [
      'Offset pagination splits a long list into pages by skipping a number of items (the offset) and then returning a fixed number (the limit). Given a 1-based page number and a page size, the offset is simply the number of items on all earlier pages.',
      'The total number of pages is the item count divided by the page size, rounded up, because a partly filled last page still counts as a page. The last page holds whatever is left over, which is why it is often shorter than the rest.',
      'The ready-made clause works in PostgreSQL, MySQL, MariaDB and SQLite. For stable pages, always add an ORDER BY with a unique tie-breaker. On very large tables, big offsets get slow because the database still reads the skipped rows, and keyset (cursor) pagination is often a better fit.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['With 1,234 items and 25 per page there are ceil(1,234 ÷ 25) = 50 pages. Page 5 has offset (5 − 1) × 25 = 100, so it shows items 101 to 125 and the clause is LIMIT 25 OFFSET 100. The last page holds 1,234 − 49 × 25 = 9 items.'] },
    ],
    faq: [
      { q: 'How do you convert a page number to an offset?', a: 'Offset = (page − 1) × page size, for pages counted from 1. Page 5 at 25 per page gives an offset of 100.' },
      { q: 'How many pages will I have?', a: 'Divide total items by page size and round up. 1,234 items at 25 per page is 49.36, rounded up to 50 pages.' },
      { q: 'How many items are on the last page?', a: 'Total minus (pages − 1) × page size. For 1,234 items at 25 per page that is 1,234 − 49 × 25 = 9.' },
      { q: 'Why can large offsets be slow?', a: 'The database generally still reads and discards the skipped rows, so cost grows with the offset. Keyset pagination, which continues from the last seen key, avoids this on big tables.' },
    ],
    sources: [
      { label: 'PostgreSQL docs: LIMIT and OFFSET', url: 'https://www.postgresql.org/docs/current/queries-limit.html' },
      { label: 'MySQL docs: LIMIT clause', url: 'https://dev.mysql.com/doc/refman/8.0/en/select.html' },
    ],
  },
  related: ['json-formatter', 'cron-explainer', 'aspect-ratio'],
  examples: [
    // pages = ceil(1234/25) = 50; offset = 4 x 25 = 100; first 101; last 125; lastCount = 1234 - 49 x 25 = 9
    { values: { total: 1234, size: 25, page: 5 }, expect: { sql: 'LIMIT 25 OFFSET 100', offset: 100, pages: 50, first: 101, last: 125, lastCount: 9 } },
    // last page: offset 49 x 25 = 1225; first 1226; last min(1250, 1234) = 1234
    { values: { total: 1234, size: 25, page: 50 }, expect: { offset: 1225, first: 1226, last: 1234, lastCount: 9 } },
  ],
});
