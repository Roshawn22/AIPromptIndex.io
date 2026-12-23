import rows from '../../../data/research/prompt-fields-2026-12-19.json';
import { compareFields } from '../../../lib/prompt-research';

// Match the column order and line endings of the standalone Python exercise.
// The snapshot tests restrict URLs to site slugs and labels to A-Z, digits and _.
export const GET = () => {
  const lines = ['first,second,same_category,shared_count,shared_labels'];
  for (const { left, right, same, shared } of compareFields(rows)) {
    lines.push([left.url, right.url, Number(same), shared.length, shared.join('|')].join(','));
  }
  return new Response([...lines, ''].join('\r\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8' },
  });
};
