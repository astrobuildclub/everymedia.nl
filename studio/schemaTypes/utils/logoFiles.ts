/** Toegestane logobestanden: MIME-type → extensies. */
const LOGO_TYPES: Record<string, string[]> = {
  'image/svg+xml': ['svg'],
  'image/png': ['png'],
  'image/jpeg': ['jpg', 'jpeg'],
  'image/webp': ['webp'],
  'image/avif': ['avif'],
}
const extensions = Object.values(LOGO_TYPES).flat()

export const LOGO_ACCEPT = [
  ...Object.keys(LOGO_TYPES),
  ...extensions.map((extension) => `.${extension}`),
].join(',')
export const LOGO_TYPES_LABEL = 'SVG, PNG, JPG, WebP of AVIF'
export const LOGO_MAX_MB = 2
export const LOGO_MAX_BYTES = LOGO_MAX_MB * 1024 * 1024

export const formatMb = (bytes: number) =>
  `${(bytes / 1024 / 1024).toLocaleString('nl-NL', {maximumFractionDigits: 1})} MB`

type FileInfo = {name: string; type: string; size: number}

/** Reden waarom een bestand niet mag, of `null` als het goed is. */
export const checkLogoFile = ({name, type, size}: FileInfo): string | null => {
  const extension = name.includes('.') ? name.split('.').pop()!.toLowerCase() : ''
  // Sommige systemen geven geen type mee (vaak bij AVIF): dan telt de extensie.
  const allowed = type ? type in LOGO_TYPES : extensions.includes(extension)
  if (!allowed) return `geen ${LOGO_TYPES_LABEL}`
  if (size === 0) return 'leeg bestand'
  if (size > LOGO_MAX_BYTES) return `${formatMb(size)}, maximaal ${LOGO_MAX_MB} MB`
  return null
}

const NOISE =
  /^(logos?\d*|rgb|cmyk|pms|black|white|zwart|wit|colou?r|kleur|diap|positief|negatief|final|def|kopie|copy|v?\d+|\d+x\d+|\d+px)$/i

/** Voorstel voor de alt-tekst: "reuters-logo_RGB.svg" → "reuters". */
export const altFromFilename = (name: string): string | undefined =>
  name
    .replace(/\.[^.]+$/, '')
    .split(/[\s_\-().]+/)
    .filter((word) => word && !NOISE.test(word))
    .join(' ') || undefined
