import { localizePath } from "../helperFunctions";

export const routes = {
  home: () => `/`,
  project: ({ slug, language }: { slug: string; language: string }) =>
    localizePath(language, `/projects/${slug}`),
  audience: ({ slug, language }: { slug: string; language: string }) =>
    localizePath(language, `/audience/${slug}`),
};
