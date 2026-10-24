import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';
import { join } from 'node:path';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const base = `/${(process.env.BASE_PATH || '/').replace(/^\/+|\/+$/g, '')}`.replace(/\/$/, '');
const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

test('published articles and their content are present in the static HTML', async () => {
  const index = await read('dist/index.html');
  const filenames = (await readdir(new URL('content/posts/', root))).filter(name => name.endsWith('.mdoc'));
  for (const filename of filenames) {
    const source = await read(`content/posts/${filename}`);
    const slug = filename.replace(/\.mdoc$/, '');
    const output = `dist/articles/${slug}/index.html`;
    if (/^status:\s*["']?published["']?\s*$/m.test(source)) {
      const html = await read(output);
      assert.match(index, new RegExp(`href="${escapeRegex(base)}/articles/${escapeRegex(slug)}/"`));
      assert.match(html, /<h1 id="article-title"/);
      assert.match(html, /id="article-sections"><article>/);
      const firstParagraph = source.split(/^---\s*$/m).slice(2).join('\n').split('\n\n').find(text => text.trim() && !text.trim().startsWith('#'))?.trim();
      if (firstParagraph && !/[<>*_\[\]`]/.test(firstParagraph)) assert.ok(html.includes(firstParagraph), `Missing article body: ${slug}`);
      for (const [, anchor] of html.matchAll(/<a href="#([^"]+)"><span class="mono">/g)) assert.ok(html.includes(`id="${anchor}"`), `Missing TOC target: ${slug}#${anchor}`);
    } else {
      await assert.rejects(access(new URL(output, root)), { code: 'ENOENT' });
      assert.ok(!index.includes(`data-slug="${slug}"`), `Draft in index: ${slug}`);
    }
  }
});

test('website dependencies and published files contain no editor application', async () => {
  const pkg = JSON.parse(await read('package.json'));
  assert.ok(!Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).some(name => name.startsWith('@keystatic/') || name === 'react'));
  async function walk(dir) {
    const files = [];
    for (const entry of await readdir(new URL(dir, root), { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) files.push(...await walk(path));
      else files.push(path);
    }
    return files;
  }
  for (const path of await walk('dist')) {
    assert.doesNotMatch(path, /(?:^|\/)(?:keystatic|admin|api|node_modules|content)(?:\/|\.)/i);
    if (/\.(?:html|js|json)$/.test(path)) assert.doesNotMatch(await read(path), /@keystatic\/|api\/keystatic|keystatic\.config/);
  }
});

test('static URLs respect the deployment base and legacy links have a destination', async () => {
  const index = await read('dist/index.html');
  assert.ok(index.includes(`href="${base}/styles.css"`));
  assert.ok(index.includes(`src="${base}/This%20is%20Leo.png"`));
  assert.match(await read('dist/article.html'), /location\.replace/);
  assert.match(await read('dist/404.html'), /這一卷/);
});
