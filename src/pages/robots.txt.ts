import type { APIRoute } from 'astro';

// Preview phase: nothing is indexed until the domain is live (docs/STATUS.md).
export const GET: APIRoute = () =>
  new Response('User-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain' } });
