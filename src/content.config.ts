import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const optionalText = z.string().nullish().transform(value => value ?? '');
const list = optionalText.transform(value => value.split(',').map(s => s.trim()).filter(Boolean));
const utc = z.string().regex(/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d UTC$/)
  .transform(s => s.slice(0, 19).replace(' ', 'T') + '.000Z')
  .refine(s => Number.isFinite(Date.parse(s)) && new Date(s).toISOString() === s, 'Invalid UTC date')
  .transform(s => new Date(s));

const files = glob({ base: './src/content/kb', pattern: '*/*.md' });
const permalink = z.string().regex(/^\/kb\/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);
const kb = defineCollection({
  schema: z.object({
    locale: z.enum(['en', 'ru']),
    translationKey: z.string().trim().min(1),
    permalink,
    previousPermalink: permalink.optional(),
    title: z.string().trim().min(1),
    date: utc,
    excerpt: optionalText, image: optionalText, tags: list, sections: list,
  }),
  loader: {
    ...files,
    async load(context) {
      await files.load(context);
      // Validate the entire store, including cached entries on incremental builds.
      const seen = new Set<string>();
      const owners = new Map<string, string>();
      for (const { id, data } of context.store.values()) {
        if (!id.startsWith(`${data.locale}/`)) throw new Error(`Wrong locale directory: ${id}`);
        const path = String(data.permalink);
        const owner = owners.get(path);
        if (owner && owner !== data.translationKey) throw new Error(`Unrelated articles share ${path}`);
        owners.set(path, String(data.translationKey));
        const key = `${data.locale}:${data.translationKey}`;
        if (seen.has(key)) throw new Error(`Duplicate article ${key}`);
        seen.add(key);
      }
      for (const { data } of context.store.values()) {
        const alias = data.previousPermalink;
        if (typeof alias !== 'string') continue;
        if (data.locale !== 'en' || owners.has(alias)) throw new Error(`Invalid former English URL: ${alias}`);
        owners.set(alias, String(data.translationKey));
      }
    },
  },
});

export const collections = { kb };
