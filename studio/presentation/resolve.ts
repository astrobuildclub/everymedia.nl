import {defineLocations} from 'sanity/presentation'
import type {PresentationPluginOptions} from 'sanity/presentation'
import {defaultLanguage} from '../schemaTypes/utils/supportedLanguage'

// Zelfde regels als astro-app/src/lib/resolveLink: NL (standaardtaal) zonder
// prefix, andere talen met (/en/...).
const localizePath = (language: string | undefined, path: string) =>
  !language || language === defaultLanguage.id
    ? path
    : path === '/'
      ? `/${language}`
      : `/${language}${path}`

const prefixes: Record<string, string> = {project: '/projects', audience: '/audience'}

export const resolveLink = ({
  slug,
  type,
  language,
}: {
  slug: string | undefined
  type: string | undefined
  language: string
}) => {
  if (!slug || slug === '/') return localizePath(language, '/')
  return localizePath(language, `${prefixes[type ?? ''] ?? ''}/${slug}`)
}

export const resolve: PresentationPluginOptions['resolve'] = {
  locations: {
    page: defineLocations({
      select: {
        title: 'pageTitle',
        slug: 'slug.current',
        language: 'language',
        type: '_type',
      },
      resolve: (doc) => {
        return {
          locations: [
            {
              title: doc?.title || 'Untitled',
              href: resolveLink({slug: doc.slug, language: doc.language, type: doc.type}),
            },
          ],
        }
      },
    }),
    audience: defineLocations({
      select: {
        title: 'pageTitle',
        slug: 'slug.current',
        language: 'language',
        type: '_type',
      },
      resolve: (doc) => {
        return {
          locations: [
            {
              title: doc?.title || 'Untitled',
              href: resolveLink({slug: doc.slug, language: doc.language, type: doc.type}),
            },
          ],
        }
      },
    }),
    project: defineLocations({
      select: {
        title: 'pageTitle',
        slug: 'slug.current',
        language: 'language',
        type: '_type',
      },
      resolve: (doc) => {
        return {
          locations: [
            {
              title: doc?.title || 'Untitled',
              href: resolveLink({slug: doc.slug, language: doc.language, type: doc.type}),
            },
          ],
        }
      },
    }),
  },
}
