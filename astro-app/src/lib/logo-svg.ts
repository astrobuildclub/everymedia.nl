/**
 * Witte SVG-logo's leesbaar maken op een licht vlak: (bijna) wit wordt donker.
 *
 * - `auto`: alleen als het hele logo wit is. Bij wit naast andere kleuren is
 *   niet te zien of het wit losse tekst is of in een gekleurd vlak staat.
 * - `dark`: al het wit wordt donker (keuze per logo in de Studio).
 */
export type LogoMode = "auto" | "dark";

const DARK = "#000";
const LIGHT_FROM = 235; // elk kanaal minstens zo licht = wit

/** Kleur → is hij (bijna) wit? `null` = geen kleur (none, transparent, url()). */
const isWhite = (value: string): boolean | null => {
  const color = value.trim().toLowerCase();
  if (!color || color === "none" || color === "transparent" || color.startsWith("url(")) return null;
  if (color === "white" || color === "snow" || color === "ivory") return true;
  const hex = color.match(/^#([0-9a-f]{3,8})$/)?.[1];
  if (hex) {
    const full = hex.length < 6 ? [...hex].map((c) => c + c).join("") : hex;
    return [0, 2, 4].every((i) => parseInt(full.slice(i, i + 2), 16) >= LIGHT_FROM);
  }
  const rgb = color.match(/^rgba?\(([^)]+)\)$/)?.[1];
  if (rgb) {
    const channels = rgb.split(/[\s,/]+/).filter(Boolean).slice(0, 3);
    return channels.every((c) => (c.endsWith("%") ? parseFloat(c) * 2.55 : parseFloat(c)) >= LIGHT_FROM);
  }
  return false;
};

// fill="#fff", style="fill:#fff" en .cls{fill:#fff}
const PAINT = /(?<![\w-])(fill|stroke|stop-color)(\s*=\s*["']\s*|\s*:\s*)([^"';}<>]+)/gi;
// Wit in een masker of clipPath betekent "zichtbaar", geen kleur.
const MASKS = /<(mask|clipPath)\b[\s\S]*?<\/\1\s*>/gi;
const SHAPES = new Set(["path", "rect", "circle", "ellipse", "polygon", "polyline", "line", "text", "use"]);
// Vormen hierbinnen tekenen niets op hun eigen plek of zijn geen kleurvlak.
const NON_DRAWING = /<(defs|metadata|title|desc)\b[\s\S]*?<\/\1\s*>/gi;

/** Een vorm zonder kleur (ook niet geërfd) is zwart: dan is het logo niet helemaal wit. */
const hasUnpaintedShape = (svg: string) => {
  const painted = new Set(
    [...svg.matchAll(/([^{}<>]+)\{([^}]*)\}/g)]
      .filter(([, , rules]) => /(?<![\w-])fill\s*:/i.test(rules))
      .flatMap(([, selectors]) => [...selectors.matchAll(/\.([\w-]+)/g)].map(([, name]) => name)),
  );
  const stack: boolean[] = [];
  const body = svg.replace(/<style\b[\s\S]*?<\/style\s*>/gi, "").replace(NON_DRAWING, "");
  for (const [tag, close, name, attrs = ""] of body.matchAll(/<(\/?)([a-z][\w:-]*)((?:"[^"]*"|'[^']*'|[^"'>])*)>/gi)) {
    if (close) {
      stack.pop();
      continue;
    }
    const classes = attrs.match(/(?<![\w-])class\s*=\s*["']([^"']*)/i)?.[1].split(/\s+/) || [];
    const own = /(?<![\w-])fill\s*[=:]/i.test(attrs) || classes.some((c) => painted.has(c));
    const inherited = own || (stack.at(-1) ?? false);
    if (SHAPES.has(name) && !inherited) return true;
    if (!tag.endsWith("/>")) stack.push(inherited);
  }
  return false;
};

export function recolorLogo(svg: string, mode: LogoMode): string {
  const masks: string[] = [];
  const visible = svg.replace(MASKS, (mask) => `<!--mask-${masks.push(mask) - 1}-->`);

  const colors = [...visible.matchAll(PAINT)].map(([, , , value]) => isWhite(value));
  if (!colors.includes(true)) return svg;
  if (mode === "auto") {
    const mixed = colors.includes(false) || /<image\b/i.test(visible) || hasUnpaintedShape(visible);
    if (mixed) return svg;
  }

  return visible
    .replace(PAINT, (match, property, separator, value) =>
      isWhite(value) ? `${property}${separator}${DARK}` : match,
    )
    .replace(/<!--mask-(\d+)-->/g, (_, index) => masks[Number(index)]);
}
