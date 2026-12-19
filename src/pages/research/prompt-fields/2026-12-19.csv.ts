import rows from '../../../data/research/prompt-fields-2026-12-19.json';
import { toCSV } from '../../../lib/prompt-research';

export const GET = () => new Response(toCSV(rows), {
  headers: { 'Content-Type': 'text/csv; charset=utf-8' },
});
