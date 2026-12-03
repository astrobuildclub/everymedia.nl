import type { APIRoute } from "astro";
import { siteOrigin } from "../lib/helperFunctions";

export const prerender = false;

// Sitemap op het eigen domein (productie, deploy preview of localhost).
// Uitgebreide versie met AI-crawlers en llms.txt volgt met _standards/SEO.md §5.
export const GET: APIRoute = ({ url }) =>
  new Response(
    `User-agent: *
Allow: /

Sitemap: ${siteOrigin(url)}/sitemap.xml
`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
