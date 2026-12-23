export interface Template {
  title: string;
  url: string;
  tool: string;
  category: string;
  difficulty: string;
  field_count: number;
  fields: string[];
}

export function summarize(rows: Template[]) {
  const counts = rows.map(row => row.field_count).sort((a, b) => a - b);
  const mid = Math.floor(counts.length / 2);
  return {
    templates: rows.length,
    total: counts.reduce((sum, n) => sum + n, 0),
    median: counts.length % 2 ? counts[mid] : (counts[mid - 1] + counts[mid]) / 2,
  };
}

export function groupBy(rows: Template[], key: 'category' | 'tool' | 'difficulty') {
  const groups = new Map<string, Template[]>();
  for (const row of rows) {
    const group = row[key];
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group)!.push(row);
  }
  return Array.from(groups, ([name, members]) => ({ name, ...summarize(members) }))
    .sort((a, b) => b.templates - a.templates || a.name.localeCompare(b.name));
}

export function toCSV(rows: Template[]) {
  const header = 'title,url,tool,category,difficulty,field_count,fields';
  const lines = rows.map(({ title, url, tool, category, difficulty, field_count, fields }) =>
    [title, url, tool, category, difficulty, field_count, fields.join('|')]
      .map(value => '"' + String(value).replaceAll('"', '""') + '"').join(','),
  );
  return [header, ...lines, ''].join('\r\n');
}

// An unordered pair is counted once even when several field names match.
export function compareFields(rows: Template[]) {
  const pairs = [];
  for (const [i, left] of rows.entries()) {
    const labels = new Set(left.fields);
    for (const right of rows.slice(i + 1)) {
      const shared = [...new Set(right.fields)].filter(name => labels.has(name)).sort();
      pairs.push({ left, right, shared, same: left.category === right.category });
    }
  }
  return pairs;
}
