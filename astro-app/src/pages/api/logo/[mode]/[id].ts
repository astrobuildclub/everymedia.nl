// SVG-logo uit Sanity, waarbij wit zo nodig donker wordt (src/lib/logo-svg.ts).
// Het id is de bestandsnaam bij Sanity; die verandert met de inhoud, dus lang cachen mag.
import type { APIRoute } from "astro";
import { recolorLogo, type LogoMode } from "../../../../lib/logo-svg";
import { dataset, projectId } from "../../../../lib/sanity/config";

const MODES: LogoMode[] = ["auto", "dark"];
const ID = /^[a-f0-9]{40}-\d+x\d+$/;

export const GET: APIRoute = async ({ params }) => {
  const mode = params.mode as LogoMode;
  const id = params.id ?? "";
  if (!MODES.includes(mode) || !ID.test(id)) return new Response("Onbekend logo", { status: 404 });

  const source = await fetch(`https://cdn.sanity.io/images/${projectId}/${dataset}/${id}.svg`).catch(() => undefined);
  if (!source?.ok) return new Response("Geen logo", { status: source?.status === 404 ? 404 : 502 });

  return new Response(recolorLogo(await source.text(), mode), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      // Op ons eigen domein: een script in een geüploade SVG mag nooit draaien.
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=86400",
      "Netlify-CDN-Cache-Control": "public, durable, s-maxage=604800, stale-while-revalidate=2592000",
    },
  });
};
