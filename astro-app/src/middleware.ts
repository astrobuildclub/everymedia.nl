import { defineMiddleware } from "astro:middleware";
import { defaultLanguage, supportedLocales } from "./lib/helperFunctions";
import { findRedirect } from "./lib/redirects";
import {
  PREVIEW_COOKIE,
  isValidPreviewCookie,
  runWithVisualEditing,
} from "./lib/sanity/visual-editing";

const defaultLocale = defaultLanguage.id;

// Eerste padsegmenten die geen pagina zijn: die laten we met rust.
const SYSTEM_SEGMENTS = new Set(["api", "admin", "studio", "404"]);

/**
 * Taal in de URL. De pagina's staan onder src/pages/[locale]/, maar NL (de
 * standaardtaal) heeft geen prefix:
 * - /nl/...      → 301 naar /...
 * - /...         → intern herschreven naar /nl/... (de URL blijft /...)
 * - /en/...      → alleen als "en" in supportedLanguages staat; anders valt
 *                  het als NL-pad door naar een 404.
 */
function localeRoute(url: URL): { redirect?: string; rewrite?: string } {
  const { pathname, search } = url;
  const [, first = ""] = pathname.split("/");

  if (first === defaultLocale) {
    return { redirect: (pathname.slice(defaultLocale.length + 1) || "/") + search };
  }

  const isOtherLocale = supportedLocales.includes(first);
  const isSystem =
    SYSTEM_SEGMENTS.has(first) ||
    first.startsWith("_") || // /_astro, /_image, /_server-islands
    first.startsWith("@") || // Vite in dev
    /\.[a-z0-9]+$/i.test(pathname); // bestanden (sitemap.xml, robots.txt, ...)

  if (isOtherLocale || isSystem) return {};
  return { rewrite: `/${defaultLocale}${pathname === "/" ? "" : pathname}${search}` };
}

export const onRequest = defineMiddleware(async (context, next) => {
  // Vaste redirects (oude site, hernoemde pagina's): src/lib/redirects.ts.
  const target = findRedirect(context.url.pathname);
  if (target) return context.redirect(target + context.url.search, 301);

  const { redirect, rewrite } = localeRoute(context.url);
  if (redirect) return context.redirect(redirect, 301);

  // De ondertekende cookie is de beveiliging; Sec-Fetch-Dest beperkt het tot
  // de iframe van de Presentation tool.
  const hasPreviewCookie = isValidPreviewCookie(
    context.cookies.get(PREVIEW_COOKIE)?.value,
  );
  const inIframe = context.request.headers.get("sec-fetch-dest") === "iframe";
  const visualEditing = hasPreviewCookie && inIframe;
  context.locals.visualEditing = visualEditing;

  // Zo kan loadQuery() de status lezen zonder dat elke page of component
  // hem moet doorgeven.
  const response = await runWithVisualEditing(visualEditing, () =>
    rewrite ? next(rewrite) : next(),
  );

  // Met preview-cookie nooit cachen: de inhoud verschilt per iframe/tab.
  if (hasPreviewCookie) {
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("Vary", "Cookie, Sec-Fetch-Dest");
  }

  return response;
});
