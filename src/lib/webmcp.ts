interface CatalogVariable {
  name: string;
  placeholder: string;
  description: string;
  example: string | null;
}

interface CatalogPrompt {
  slug: string;
  title: string;
  description: string;
  url: string;
  builderUrl: string;
  tool: string;
  toolName: string;
  category: string;
  categoryName: string;
  difficulty: string;
  tags: string[];
  variables: CatalogVariable[];
  promptText: string;
}

interface CatalogPayload {
  counts: {
    prompts: number;
    tools: number;
    categories: number;
    collections: number;
  };
  tools: Array<{ slug: string; name: string; url: string; promptCount: number }>;
  categories: Array<{ slug: string; name: string; url: string; promptCount: number }>;
  collections: Array<{ slug: string; title: string; url: string }>;
  prompts: CatalogPrompt[];
}

interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (input: Record<string, unknown>) => Promise<unknown>;
}

interface ModelContextApi {
  registerTool?: (tool: WebMcpToolDefinition) => void;
  provideContext?: (context: { tools: WebMcpToolDefinition[] }) => void;
}

let catalogPromise: Promise<CatalogPayload> | null = null;

function loadCatalog(): Promise<CatalogPayload> {
  if (!catalogPromise) {
    catalogPromise = fetch('/catalog.json').then((res) => {
      if (!res.ok) throw new Error(`Failed to load /catalog.json (${res.status})`);
      return res.json() as Promise<CatalogPayload>;
    });
  }
  return catalogPromise;
}

export function registerWebMcpTools() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
  const nav = navigator as Navigator & { modelContext?: ModelContextApi };
  const modelContext = nav.modelContext;
  if (!modelContext) return;

  const win = window as Window & { __aipiWebMcpRegistered?: boolean };
  if (win.__aipiWebMcpRegistered) return;
  win.__aipiWebMcpRegistered = true;

  const tools: WebMcpToolDefinition[] = [
    {
      name: 'search_prompts',
      description:
        'Search free, copy-ready AI prompts on AI Prompt Index by keyword, tool, category, or difficulty.',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Free-text search terms (optional)' },
          tool: { type: 'string', description: 'Tool slug such as chatgpt, claude, gemini, midjourney, cursor' },
          category: { type: 'string', description: 'Category slug such as writing, coding, marketing, business' },
          difficulty: { type: 'string', enum: ['beginner', 'intermediate', 'advanced'] },
          limit: { type: 'integer', minimum: 1, maximum: 25, default: 10 },
        },
      },
      async execute(input = {}) {
        const catalog = await loadCatalog();
        const query = String(input.query || '').trim().toLowerCase();
        const terms = query ? query.split(/\s+/).filter(Boolean) : [];
        const tool = String(input.tool || '').trim().toLowerCase();
        const category = String(input.category || '').trim().toLowerCase();
        const difficulty = String(input.difficulty || '').trim().toLowerCase();
        const limit = Math.min(25, Math.max(1, Number(input.limit) || 10));

        const matches = catalog.prompts.filter((p) => {
          if (tool && p.tool !== tool) return false;
          if (category && p.category !== category) return false;
          if (difficulty && p.difficulty !== difficulty) return false;
          if (terms.length > 0) {
            const haystack = [p.title, p.description, p.toolName, p.categoryName, p.slug, ...p.tags]
              .join(' ')
              .toLowerCase();
            if (!terms.every((t) => haystack.includes(t))) return false;
          }
          return true;
        });

        return {
          totalMatches: matches.length,
          results: matches.slice(0, limit).map((p) => ({
            slug: p.slug,
            title: p.title,
            description: p.description,
            tool: p.toolName,
            category: p.categoryName,
            difficulty: p.difficulty,
            url: p.url,
            builderUrl: p.builderUrl,
            variables: p.variables.map((v) => v.name),
          })),
        };
      },
    },
    {
      name: 'get_prompt',
      description: 'Retrieve a full AI Prompt Index prompt by slug, including verbatim promptText, variables, and canonical URL.',
      inputSchema: {
        type: 'object',
        required: ['slug'],
        properties: {
          slug: { type: 'string', description: 'Prompt slug (e.g. ai-slop-remover)' },
        },
      },
      async execute(input = {}) {
        const slug = String(input.slug || '').trim().toLowerCase();
        const catalog = await loadCatalog();
        const found = catalog.prompts.find((p) => p.slug === slug);
        if (!found) {
          return { error: `Prompt not found for slug "${slug}"` };
        }
        return found;
      },
    },
    {
      name: 'render_prompt_template',
      description: 'Substitute [VARIABLE] placeholders in an AI Prompt Index prompt template with provided values.',
      inputSchema: {
        type: 'object',
        required: ['slug'],
        properties: {
          slug: { type: 'string', description: 'Prompt slug' },
          values: {
            type: 'object',
            additionalProperties: { type: 'string' },
            description: 'Map of VARIABLE_NAME to replacement string',
          },
        },
      },
      async execute(input = {}) {
        const slug = String(input.slug || '').trim().toLowerCase();
        const values = (input.values && typeof input.values === 'object'
          ? input.values
          : {}) as Record<string, string>;
        const catalog = await loadCatalog();
        const found = catalog.prompts.find((p) => p.slug === slug);
        if (!found) {
          return { error: `Prompt not found for slug "${slug}"` };
        }
        let rendered = found.promptText;
        const unfilled: string[] = [];
        for (const v of found.variables) {
          const val = values[v.name];
          if (typeof val === 'string' && val.trim().length > 0) {
            rendered = rendered.split(`[${v.name}]`).join(val);
          } else {
            unfilled.push(v.name);
          }
        }
        return {
          slug: found.slug,
          title: found.title,
          url: found.url,
          renderedPrompt: rendered,
          unfilledVariables: unfilled,
        };
      },
    },
    {
      name: 'list_prompt_facets',
      description: 'List available AI tools, categories, collections, and catalog counts on AI Prompt Index.',
      inputSchema: { type: 'object', properties: {} },
      async execute() {
        const catalog = await loadCatalog();
        return {
          counts: catalog.counts,
          tools: catalog.tools,
          categories: catalog.categories,
          collections: catalog.collections,
        };
      },
    },
  ];

  try {
    if (typeof modelContext.registerTool === 'function') {
      for (const tool of tools) {
        modelContext.registerTool(tool);
      }
    } else if (typeof modelContext.provideContext === 'function') {
      modelContext.provideContext({ tools });
    }
  } catch {
    // Progressive enhancement: ignore unsupported experimental browser signatures.
  }
}
