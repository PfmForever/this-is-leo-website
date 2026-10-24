import type { APIRoute } from 'astro';
import { withBase } from '../lib/urls';

// Preserve links from the original prototype; real articles now have static URLs.
export const GET: APIRoute = () => new Response(`<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Opening tape — This is Leo.</title><p>正在打開錄影帶… <a href="${withBase()}#library">返回收藏架</a></p><script>
const query = new URLSearchParams(location.search);
const slug = query.get('post') || '';
const base = ${JSON.stringify(withBase()).replaceAll('<', '\\u003c')};
location.replace(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? base + 'articles/' + encodeURIComponent(slug) + '/' + (query.has('from') ? '?from=' + encodeURIComponent(query.get('from')) : '') + location.hash : base + '404.html');
</script></html>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
