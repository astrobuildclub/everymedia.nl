import { clsx, type ClassValue } from "clsx";


export function cn(...inputs: ClassValue[]) {
  return (clsx(inputs));
}

export const generateFormattedIndex = (index: number) => {
  const updatedCount = index + 1;
  const formattedIndex = updatedCount < 10 ? `0${updatedCount}` : updatedCount;
  return formattedIndex;
};

export const defaultLanguage =  { id: 'nl', title: 'Dutch' };

export const supportedLanguages = [
  defaultLanguage,
];

export const supportedLocales = supportedLanguages.map((item) => item.id);

/**
 * URL voor een pad in een taal. De standaardtaal (NL) staat zonder prefix
 * (/over-ons), andere talen met (/en/about). Een taal bestaat pas op de site
 * als hij in supportedLanguages staat; zie src/middleware.ts.
 */
export function localizePath(language: string | undefined, path = "/") {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (!language || language === defaultLanguage.id) return clean;
  return clean === "/" ? `/${language}` : `/${language}${clean}`;
}

/**
 * Domein voor absolute URL's (sitemap, robots.txt). VITE_SITE_URL als die
 * gezet is, anders het domein van het verzoek: klopt dan vanzelf op
 * productie, deploy previews en localhost.
 */
export function siteOrigin(url: URL) {
  const fromEnv = import.meta.env.VITE_SITE_URL as string | undefined;
  return (fromEnv || url.origin).replace(/\/$/, "");
}

export function getLangFromUrl(url: URL) {
  const [, lang] = url.pathname.split('/');
  const isSupported = supportedLanguages?.some((l) => l?.id === lang);
  return isSupported ? lang : defaultLanguage.id;
}

export const formatDynamicLayout = <T>(items: T[], pattern: number[]): T[][] => {
  const result: T[][] = [];
  let i = 0;
  let patternIndex = 0;

  while (i < items?.length) {
    const groupSize = pattern[patternIndex % pattern?.length];
    result?.push(items?.slice(i, i + groupSize));
    i += groupSize;
    patternIndex++;
  }

  return result;
};
