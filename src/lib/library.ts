import type { CollectionEntry } from 'astro:content';
type Data = CollectionEntry<'prompts'>['data'];
export type Template = Pick<
  Data,
  'title' | 'slug' | 'promptText' | 'tool' | 'category' | 'difficulty' | 'variables'
>;
export type Entry = Omit<Template, 'variables'> &
  Pick<Data, 'description' | 'tags' | 'dateAdded' | 'isFeatured'>;
export function libraryEntry({ data: p }: CollectionEntry<'prompts'>): Entry {
  const {
    title,
    slug,
    promptText,
    tool,
    category,
    difficulty,
    description,
    tags,
    dateAdded,
    isFeatured,
  } = p;
  return {
    title,
    slug,
    promptText,
    tool,
    category,
    difficulty,
    description,
    tags,
    dateAdded,
    isFeatured,
  };
}
const picks = [
  'blog-post-outline-generator',
  'social-media-content-calendar',
  'react-component-generator',
  'cinematic-portrait-generator',
  'survey-results-analyzer',
  'business-plan-executive-summary',
  'lesson-plan-creator',
  'fiction-scene-writer',
];
function rank(p: Entry) {
  const i = picks.indexOf(p.slug);
  return i < 0 ? picks.length + Number(!p.isFeatured) : i;
}
export const homepageOrder = (a: Entry, b: Entry) =>
  rank(a) - rank(b) || b.dateAdded.localeCompare(a.dateAdded) || a.title.localeCompare(b.title);
export function dailyPrompt(prompts: Entry[]) {
  const now = new Date();
  const day = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000);
  return [...prompts].sort((a, b) => a.slug.localeCompare(b.slug))[day % prompts.length];
}
export function promptParts(p: Template, values: Record<string, string>) {
  const keys = new Set(p.variables.map((v) => v.name));
  return p.promptText.split(/(\[[A-Z_0-9 ]+\])/g).map((part) => {
    const name = part.slice(1, -1);
    if (!part.startsWith('[') || !part.endsWith(']') || !keys.has(name)) return { text: part };
    return { name, text: values[name]?.trim() ? values[name] : part };
  });
}
export function template({
  title,
  slug,
  promptText,
  tool,
  category,
  difficulty,
  variables,
}: Data): Template {
  return { title, slug, promptText, tool, category, difficulty, variables };
}
