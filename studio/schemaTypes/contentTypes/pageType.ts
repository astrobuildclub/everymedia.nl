import {defineType, defineField} from 'sanity'
import {directVideoUrlDescription, directVideoUrlValidation} from '../options/videoUrl'
import {richTextSimple} from '../options/richTextOptions'
import {DocumentIcon} from '@sanity/icons'
import {isUniqueWithinLocale} from '../utils/IsUniqueWithinLocale'
import {supportedLanguages} from '../utils/supportedLanguage'

// Niet 'projects' en 'audience': dat zijn de overzichtspagina's (/projects);
// projecten en doelgroepen zelf staan een niveau dieper (/projects/<slug>).
const RESERVED_SLUGS = [
  'api',
  'admin',
  'studio',
  '404',
  'nl',
  'en',
  'de',
  'fr',
]

export const pageType = defineType({
  name: 'page',
  type: 'document',
  icon: DocumentIcon,
  title: 'Pages',
  groups: [
    {name: 'hero', title: 'Hero'},
    {name: 'content', title: 'Content'},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({
      name: 'language',
      type: 'string',
      readOnly: true,
      hidden: true,
      group: 'hero',
    }),
    defineField({
      name: 'pageTitle',
      type: 'string',
      description: 'This field is only used for CMS.',
      group: 'hero',
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {
        source: 'pageTitle',
        maxLength: 200,
        isUnique: isUniqueWithinLocale,
      },
      // Vaste routes en taalcodes (/en) kunnen geen paginaslug zijn: die URL's
      // zijn al van iets anders (astro-app/src/middleware.ts).
      validation: (Rule) =>
        Rule.custom((slug) => {
          const value = slug?.current
          if (!value) return true
          return RESERVED_SLUGS.includes(value)
            ? `"${value}" is een vaste route of taalcode; kies een andere slug.`
            : true
        }),
      group: 'hero',
    }),
    defineField({
      name: 'variants',
      title: 'Variants',
      type: 'string',
      options: {
        list: [
          {title: 'Homepage', value: 'homepage'},
          {title: 'Audience', value: 'audience'},
          {title: 'Project', value: 'project'},
          {title: 'Page', value: 'page'},
        ],
        layout: 'radio',
      },
      group: 'hero',
    }),
    defineField({
      name: 'title',
      type: 'string',
      group: 'hero',
    }),
    defineField({
      name: 'subtitle',
      type: 'string',
      group: 'hero',
    }),
    defineField({
      name: 'intro',
      type: 'array',
      title: 'Intro',
      of: richTextSimple,
      group: 'hero',
    }),
    defineField({
      name: 'select',
      title: 'Select',
      type: 'string',
      options: {
        list: [
          {title: 'Video', value: 'heroVideo'},
          {title: 'Image', value: 'heroImage'},
        ],
        layout: 'radio',
      },
      initialValue: 'heroVideo',
      group: 'hero',
    }),
    defineField({
      name: 'heroVideo',
      type: 'url',
      group: 'hero',
      hidden: ({parent}) => parent?.select !== 'heroVideo',
      description: directVideoUrlDescription,
      validation: directVideoUrlValidation,
    }),
    defineField({
      name: 'heroImage',
      type: 'sanityImage',
      group: 'hero',
      hidden: ({parent}) => parent?.select !== 'heroImage',
    }),
    defineField({
      name: 'pagebuilder',
      type: 'array',
      title: 'Pagebuilder',
      of: [
        {type: 'blockFeetSection'},
        {type: 'blockAudiencesOverviewSection'},
        {type: 'blockContact'},
        {type: 'blockCards'},
        {type: 'blockWorkSelection'},
        {type: 'blockFaqs'},
        {type: 'blockText'},
        {type: 'blockImage'},
        {type: 'blockIntro'},
        {type: 'blockTestimonial'},
        {type: 'blockLogos'},
        {type: 'blockMultiCol'},
        {type: 'blockVideo'},
        {type: 'blockWorkRelated'},
        {type: 'blockTeamMembers'},
        {type: 'blockImageGallery'},
        {type: 'blockEpisodes'},
        {type: 'blockRichText'},
        {type: 'featuredProjects'},
        {type: 'projectsListingSection'},
        {type: 'blockMediaGallery'},
        {type: 'blockTextMedia'},
      ],
      group: 'content',
    }),
    defineField({
      title: 'SEO',
      name: 'seo',
      type: 'seoMetaFields',
      group: 'seo',
    }),
  ],
  preview: {
    select: {
      title: 'pageTitle',
      language: 'language',
    },
    prepare({title, language}) {
      const baseLanguage =
        supportedLanguages?.find((lan) => lan?.id === language)?.title || 'Unknown'
      return {
        title: title || 'Page',
        subtitle: `${baseLanguage} Language`,
      }
    },
  },
})
