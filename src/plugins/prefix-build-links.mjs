import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { parse, serialize } from 'parse5';

const urlAttributes = new Set(['href', 'src', 'action']);

// Keep authored Astro and Markdown links root-relative across hosting targets.
function prefixLinks(node, base) {
  for (const attribute of node.attrs ?? []) {
    const { name, value } = attribute;
    if (urlAttributes.has(name) && /^\/(?!\/)/.test(value) && value !== base && !value.startsWith(`${base}/`)) {
      attribute.value = `${base}${value}`;
    }
  }
  for (const child of node.childNodes ?? []) prefixLinks(child, base);
}

export default function prefixBuildLinks(base) {
  return {
    name: 'prefix-build-links',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const entries = await readdir(fileURLToPath(dir), { recursive: true, withFileTypes: true });
        await Promise.all(entries.filter((entry) => entry.isFile() && entry.name.endsWith('.html')).map(async (entry) => {
          const path = join(entry.parentPath, entry.name);
          const document = parse(await readFile(path, 'utf8'));
          prefixLinks(document, base);
          await writeFile(path, serialize(document));
        }));
      },
    },
  };
}
