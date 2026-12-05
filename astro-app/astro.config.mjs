// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sanityIntegration from "@sanity/astro";
import {
  apiVersion,
  dataset,
  projectId,
  sanityStudioUrl,
  useCdn,
} from "./src/lib/sanity";
import netlify from "@astrojs/netlify";
import icon from "astro-icon";

// https://astro.build/config
// Talen: geen Astro-i18n-routing. NL staat zonder prefix, andere talen met
// (/en/...); dat regelt src/middleware.ts op basis van supportedLanguages.
export default defineConfig({
  output: "server",
  adapter: netlify(),
  integrations: [
    // Iconen via Iconify; Phosphor-set: <Icon name="ph:…" /> (https://phosphoricons.com)
    icon(),
    react(),
    sanityIntegration({
      projectId: projectId,
      dataset: dataset,
      apiVersion: apiVersion,
      useCdn: useCdn,
      stega: {
        studioUrl: sanityStudioUrl,
      },
    }),
  ],
  vite: {
    plugins: [],
  },
  image: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
});
