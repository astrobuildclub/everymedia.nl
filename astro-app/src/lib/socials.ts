import { stegaClean } from "@sanity/client/stega";
import type { SocialType } from "../utils";

/**
 * Social-accounts uit Site-instellingen → Social, klaar voor de header.
 *
 * Het icoon volgt uit het domein van de URL, niet uit de naam: die is vrije
 * tekst ("Insta", "LinkedIn "). De lijst is bewust vast: een onbekende
 * icoonnaam laat astro-icon een fout gooien, en de header staat op elke pagina.
 * Onbekend domein → wereldbol.
 */
const ICONS: Record<string, string> = {
  "instagram.com": "ph:instagram-logo",
  "linkedin.com": "ph:linkedin-logo",
  "facebook.com": "ph:facebook-logo",
  "youtube.com": "ph:youtube-logo",
  "tiktok.com": "ph:tiktok-logo",
  "x.com": "ph:x-logo",
  "twitter.com": "ph:x-logo",
  "threads.net": "ph:threads-logo",
  "threads.com": "ph:threads-logo",
  "whatsapp.com": "ph:whatsapp-logo",
  "wa.me": "ph:whatsapp-logo",
  "pinterest.com": "ph:pinterest-logo",
  "spotify.com": "ph:spotify-logo",
  "behance.net": "ph:behance-logo",
};
const FALLBACK_ICON = "ph:globe-simple";

export interface SocialLink {
  name: string;
  url: string;
  icon: string;
}

export function getSocialLinks(social: SocialType | undefined): SocialLink[] {
  return (social?.socialAccounts ?? []).flatMap((account) => {
    // Stega (Presentation) zet onzichtbare tekens in tekst: eerst eruit.
    const href = stegaClean(account?.url ?? "").trim();
    if (!URL.canParse(href)) return [];
    const { protocol, hostname } = new URL(href);
    if (protocol !== "https:" && protocol !== "http:") return [];

    const host = hostname.replace(/^www\./, "");
    const domain = Object.keys(ICONS).find(
      (key) => host === key || host.endsWith(`.${key}`)
    );
    return [
      {
        name: stegaClean(account?.name ?? "").trim() || host,
        url: href,
        icon: domain ? ICONS[domain] : FALLBACK_ICON,
      },
    ];
  });
}
