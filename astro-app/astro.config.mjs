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
      // Studio ingebouwd op /admin (~/Code/_standards/SANITY.md §3). De config
      // staat in studio/ en wordt via astro-app/sanity.config.ts doorgegeven.
      studioBasePath: "/admin",
      stega: {
        studioUrl: sanityStudioUrl,
      },
    }),
  ],
  vite: {
    plugins: [],
    // Dev: wat de Studio (/admin) en de site laden vooraf bundelen. Anders vindt
    // Vite ze pas onderweg, bundelt opnieuw en geeft de Studio "504 Outdated
    // Optimize Dep" of een zwart scherm. Zie je in de logs "new dependencies
    // optimized", zet die dan hier bij.
    optimizeDeps: {
      include: [
        "sanity",
        "sanity/structure",
        "sanity/presentation",
        "@sanity/vision",
        "@sanity/assist",
        "@sanity/locale-nl-nl",
        "@sanity/icons",
        "@sanity/ui",
        "@sanity/visual-editing",
        "sanity-plugin-link-field",
        "sanity-plugin-seo",
        "sanity-plugin-note-field",
        "marked",
        "styled-components",
        "react",
        "react-dom",
        "react-dom/client",
        "react-is",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "@portabletext/react",
        // ClientRouter (<ClientRouter />): anders pas ontdekt bij het eerste paginabezoek.
        "astro/virtual-modules/transitions-events.js",
        "astro/virtual-modules/transitions-router.js",
        "astro/virtual-modules/transitions-swap-functions.js",
        "astro/virtual-modules/transitions-types.js",
      ],
    },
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
