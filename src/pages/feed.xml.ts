import type { APIRoute } from 'astro';
import { catalog } from '../catalog';

const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export const GET: APIRoute = async ({ site }) => {
  const articles = (await catalog()).filter(p => p.article).sort((a,b) => b.date!.getTime() - a.date!.getTime());
  const items = articles.map(p => {
    const url = new URL(p.path, site);
    return `<item><title>${escape(p.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${p.date!.toUTCString()}</pubDate></item>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Trinary</title><link>${site}</link>
<description>Trinary · Тринари</description>${items.join('\n')}</channel></rss>`);
};
