import type { APIRoute } from "astro";
import { getSecret } from "astro:env/server";
import { sanityClient } from "sanity:client";
import { validatePreviewUrl } from "@sanity/preview-url-secret";
import {
  PREVIEW_COOKIE,
  PREVIEW_MAX_AGE,
  createPreviewCookieValue,
} from "../../lib/sanity/visual-editing";

export const prerender = false;

export const GET: APIRoute = async ({ request, cookies, redirect }) => {
  const token = getSecret("SANITY_API_READ_TOKEN");
  if (!token) {
    return new Response("SANITY_API_READ_TOKEN ontbreekt", { status: 500 });
  }

  const { isValid, redirectTo = "/" } = await validatePreviewUrl(
    sanityClient.withConfig({ token }),
    request.url,
  );

  if (!isValid) {
    return new Response("Ongeldig preview-secret", { status: 401 });
  }

  cookies.set(PREVIEW_COOKIE, createPreviewCookieValue(token), {
    path: "/",
    maxAge: PREVIEW_MAX_AGE,
    httpOnly: true,
    secure: import.meta.env.PROD,
    // In productie 'none' (SANITY.md §3): werkt ook als de Studio op een ander
    // domein draait, zoals de oude every-media.sanity.studio tijdens de overstap.
    sameSite: import.meta.env.PROD ? "none" : "lax",
  });

  return redirect(redirectTo, 307);
};
