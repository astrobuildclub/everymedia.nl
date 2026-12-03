import type { APIRoute } from "astro";
import { siteOrigin } from "../lib/helperFunctions";

export const prerender = false;

export const GET: APIRoute = ({ url }) => {
  const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${siteOrigin(url)}/sitemap-0.xml</loc>
  </sitemap>
</sitemapindex>`;

  return new Response(sitemapIndexXml, {
    headers: { "Content-Type": "application/xml" },
  });
};
