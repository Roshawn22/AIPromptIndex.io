import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ site }) => {
  const siteUrl = (site?.toString() || 'https://aipromptindex.io').replace(/\/$/, '');

  const linkset = {
    linkset: [
      {
        anchor: `${siteUrl}/catalog.json`,
        'service-desc': [
          {
            href: `${siteUrl}/openapi.json`,
            type: 'application/openapi+json',
          },
        ],
        'service-doc': [
          {
            href: `${siteUrl}/llms.txt`,
            type: 'text/plain',
          },
        ],
      },
      {
        anchor: `${siteUrl}/`,
        describedby: [
          {
            href: `${siteUrl}/llms.txt`,
            type: 'text/plain',
          },
          {
            href: `${siteUrl}/llms-full.txt`,
            type: 'text/plain',
          },
        ],
        item: [
          {
            href: `${siteUrl}/catalog.json`,
            type: 'application/json',
          },
          {
            href: `${siteUrl}/search-index.json`,
            type: 'application/json',
          },
          {
            href: `${siteUrl}/rss.xml`,
            type: 'application/rss+xml',
          },
        ],
      },
    ],
  };

  return new Response(JSON.stringify(linkset, null, 2), {
    headers: {
      'Content-Type': 'application/linkset+json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    },
  });
};
