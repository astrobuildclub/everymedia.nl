import type { APIRoute } from "astro";

export const prerender = false;

// Oude korte link: de Studio staat op /admin (ingebouwd, @sanity/astro).
export const GET: APIRoute = ({ redirect }) => redirect("/admin", 301);
