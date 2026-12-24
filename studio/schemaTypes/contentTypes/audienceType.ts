import {defineType, defineField} from 'sanity'
import {directVideoUrlDescription, directVideoUrlValidation} from '../options/videoUrl'
import {UsersIcon} from '@sanity/icons'
import {richTextSimple} from '../options/richTextOptions'
import {isUniqueWithinLocale} from '../utils/IsUniqueWithinLocale'
import {defaultLanguage} from '../utils/supportedLanguage'

export const audienceType = defineType({
  name: 'audience',
  type: 'document',
  icon: UsersIcon,
  title: 'Audiences',
  groups: [
    {name: 'hero', title: 'Hero'},
    {name: 'content', title: 'Content'},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({
      name: 'language',
      type: 'string',
      // Eén taal (NL): de site filtert op language, dus nieuwe documenten krijgen 'nl'.
      initialValue: defaultLanguage.id,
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
      name: 'heroPoster',
      title: 'Poster / still',
      type: 'sanityImage',
      group: 'hero',
      hidden: ({parent}) => parent?.select !== 'heroVideo',
      description:
        'Stilstaand beeld uit de video (bij voorkeur het eerste frame), liggend en minstens 1920 px breed. Je ziet het tot de video speelt. Leeg: de poster van een project met dezelfde video, anders de thumbnail van Vimeo (alleen bij openbare video\'s).',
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
      title: 'Content',
      of: [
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
    select: {title: 'pageTitle'},
    prepare: ({title}) => ({title: title || 'Audience'}),
  },
})
