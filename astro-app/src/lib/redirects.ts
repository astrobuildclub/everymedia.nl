/**
 * Vaste 301-redirects: oude URL → nieuwe URL. Uitleg en werkwijze:
 * docs/REDIRECTS.md. Test met `node scripts/check-redirects.mjs <basis-URL>`.
 *
 * - Sleutel: pad zonder trailing slash, kleine letters.
 * - Waarde: nieuw pad (NL zonder taalprefix) of een volledige URL.
 * - `/nl/...` → `/...` regelt de middleware zelf; die hoeft hier niet in.
 */
export const redirects: Record<string, string> = {
  // Oude site www.everymedia.nl (sitemap van 2026-12-03). Pas actief zodra
  // het domein naar deze site wijst; /contact bestaat in beide.
  "/cases": "/projects",
  "/film": "/audience/film",
  "/team": "/over-ons",
  "/annefrank": "/projects/anne-frank-video-dagboek",
  "/thelastsummer": "/projects/de-laatste-zomer",
  // Nog geen eigen pagina; tijdelijk naar de home (zie docs/REDIRECTS.md).
  "/services": "/",
  "/delivery": "/",
  "/privacy-statement": "/",
  "/copy-of-privacy-statement": "/",
};

/** Doel voor een pad, of undefined als er geen redirect is. */
export function findRedirect(pathname: string): string | undefined {
  const key = pathname.toLowerCase().replace(/\/+$/, "") || "/";
  return redirects[key];
}
