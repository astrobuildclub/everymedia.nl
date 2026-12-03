import type { APIRoute } from "astro";
import { localizePath, siteOrigin, supportedLocales } from "../lib/helperFunctions";
import { loadQuery } from "../lib/load-query";
import { sitemapQuery } from "../utils";

export interface SitemapEntry {
  url: string;
  imageUrl?: string;
  lastModified?: string | Date;
  changeFrequency?:
    | "always"
    | "hourly"
    | "daily"
    | "weekly"
    | "monthly"
    | "yearly"
    | "never";
  priority?: number;
}

export interface SanityData {
  language: string;
  path: string;
  _updatedAt: string;
  imageUrl?: string;
}

const defaultSitemapEntries = (siteUrl: string): SitemapEntry[] => supportedLocales.map(
  (locale) => {
    return {
      url: `${siteUrl}${localizePath(locale, "/")}`,
      priority: 1,
      lastModified: new Date().toISOString(),
      changeFrequency: "daily",
    };
  }
);

export const generateSitemapXml = (entries: SitemapEntry[]) => {
  const sitemapXmlEntries = entries
    .map((entry) => {
      return `
        <url>
         <loc>${entry?.url}</loc>
          ${entry.lastModified ? `<lastmod>${entry.lastModified}</lastmod>` : ""}
          ${entry.priority ? `<priority>${entry.priority}</priority>` : ""}
          ${entry.imageUrl ? `<image:image><image:loc>${entry.imageUrl}</image:loc></image:image>` : ""}
        </url>
        `;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
    <urlset
    xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
    xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
    xmlns:xhtml="http://www.w3.org/1999/xhtml"
    xmlns:mobile="http://www.google.com/schemas/sitemap-mobile/1.0"
    xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
    xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"
    >
      ${sitemapXmlEntries}
    </urlset>
    `;
};

export const GET: APIRoute = async ({ url }) => {
  const siteUrl = siteOrigin(url);
  const { data: sanityData } = await loadQuery<SanityData[]>({
    query: sitemapQuery.query.groqQuery,
  });

  // Alleen talen die op de site staan (supportedLanguages); een EN-document
  // zonder EN-site zou anders een 404 in de sitemap zijn.
  const dynamicEntries: SitemapEntry[] = (sanityData ?? [])
    .filter((route) => supportedLocales.includes(route?.language))
    .map((route: SanityData) => {
      return {
        url: `${siteUrl}${localizePath(route?.language, route?.path)}`,
        lastModified: new Date(route._updatedAt).toISOString(),
        priority: 0.5,
        imageUrl: route?.imageUrl,
      };
    }
  );

  const sitemapEntries = [...defaultSitemapEntries(siteUrl), ...dynamicEntries];
  const sitemapXml = generateSitemapXml(sitemapEntries);

  return new Response(sitemapXml, {
    headers: {
      "Content-Type": "application/xml",
    },
  });
};
