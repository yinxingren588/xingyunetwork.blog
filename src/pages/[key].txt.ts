import type { APIRoute, GetStaticPaths } from 'astro';

export const getStaticPaths = (() => {
  const key = process.env.INDEXNOW_KEY;
  if (!key) return [];
  if (!/^[a-zA-Z0-9-]{8,128}$/.test(key)) throw new Error('INDEXNOW_KEY 格式无效');
  return [{ params: { key } }];
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params }) => new Response(params.key, {
  headers: { 'Content-Type': 'text/plain; charset=utf-8' },
});
