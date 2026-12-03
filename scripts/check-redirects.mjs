#!/usr/bin/env node
// Controleert de redirects en de taal-URL's tegen een draaiende site.
// Gebruik: node scripts/check-redirects.mjs https://deploy-preview-24--everymedia.netlify.app
// Zie docs/REDIRECTS.md.
import { readFileSync } from "node:fs";

const base = (process.argv[2] || "http://localhost:4321").replace(/\/$/, "");

// Rijen uit astro-app/src/lib/redirects.ts ("oud": "nieuw").
const source = readFileSync(new URL("../astro-app/src/lib/redirects.ts", import.meta.url), "utf8");
const table = [...source.matchAll(/^\s*"(\/[^"]*)":\s*"([^"]+)"/gm)].map(([, from, to]) => ({
  path: from,
  status: 301,
  location: to,
}));

const fixed = [
  { path: "/", status: 200 },
  { path: "/contact", status: 200 },
  { path: "/projects", status: 200 },
  { path: "/nl", status: 301, location: "/" },
  { path: "/nl/contact", status: 301, location: "/contact" },
  { path: "/nl/contact?x=1", status: 301, location: "/contact?x=1" },
  { path: "/deze-pagina-bestaat-niet", status: 404 },
  { path: "/sitemap.xml", status: 200 },
];

let failed = 0;
for (const check of [...fixed, ...table]) {
  const res = await fetch(base + check.path, { redirect: "manual" });
  const location = res.headers.get("location")?.replace(base, "") ?? undefined;
  const ok = res.status === check.status && (!check.location || location === check.location);
  if (!ok) failed++;
  console.log(
    `${ok ? "ok  " : "FOUT"} ${check.path} → ${res.status}${location ? ` ${location}` : ""}` +
      (ok ? "" : `  (verwacht ${check.status}${check.location ? ` ${check.location}` : ""})`),
  );
}

console.log(failed ? `\n${failed} fout(en)` : "\nAlles goed");
process.exit(failed ? 1 : 0);
