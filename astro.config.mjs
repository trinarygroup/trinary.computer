import { globSync, renameSync, rmdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import tailwind from '@tailwindcss/vite';

// GitHub Pages serves /name from name.html but redirects directories to /name/.
const githubPages = {
  name: 'github-pages-urls',
  hooks: {
    'astro:build:done'({ dir }) {
      const cwd = fileURLToPath(dir);
      const routes = [
        '**/kb/*/index.html',
        '**/projects/setunws/{quick-start,documentation}/index.html',
        '**/projects/sinchron/fullscreen/index.html',
      ];
      for (const file of globSync(routes, { cwd })) {
        const index = join(cwd, file);
        renameSync(index, `${dirname(index)}.html`);
        rmdirSync(dirname(index));
      }
    },
  },
};

export default defineConfig({
  site: 'https://trinary.computer',
  output: 'static',
  integrations: [svelte(), githubPages],
  compressHTML: false, // Keep punched tape listings and historical program text intact.
  i18n: {
    locales: ['en', 'ru'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
  vite: { plugins: [tailwind()] },
});
