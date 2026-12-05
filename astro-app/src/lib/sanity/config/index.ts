export const projectId = import.meta.env.PUBLIC_SANITY_STUDIO_PROJECT_ID || "mqkdg673"

export const dataset = import.meta.env.PUBLIC_SANITY_STUDIO_DATASET || "production"

export const useCdn = false;

export const apiVersion = "2025-03-26";

export const readToken = import.meta.env.SANITY_API_READ_TOKEN || "";

export const VITE_SITE_URL = import.meta.env.VITE_SITE_URL || "";

// De Studio is ingebouwd in de site (@sanity/astro, studioBasePath). Vast pad,
// geen env: stega en overlays openen altijd de Studio op dezelfde origin.
export const sanityStudioUrl = "/admin";