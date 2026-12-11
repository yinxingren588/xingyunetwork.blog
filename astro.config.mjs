import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwind from '@tailwindcss/vite';
import guideSearchParagraphs from './src/plugins/guide-search-paragraphs.mjs';
import prefixBuildLinks from './src/plugins/prefix-build-links.mjs';

const base = (process.env.PAGES_BASE_PATH ?? '').replace(/\/$/, '');

export default defineConfig({
  site: process.env.PAGES_ORIGIN || 'https://xingyunetwork.blog',
  base: base || '/',
  trailingSlash: 'always',
  output: 'static',
  markdown: { rehypePlugins: [guideSearchParagraphs] },
  integrations: [mdx(), sitemap({
    filter: (url) => !['/404/', '/search/'].includes(new URL(url).pathname.slice(base.length)),
  }), ...(base ? [prefixBuildLinks(base)] : [])],
  vite: { plugins: [tailwind()] },
});
