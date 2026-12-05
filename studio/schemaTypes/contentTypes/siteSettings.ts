import { defineField, defineType } from 'sanity'
import { CogIcon } from '@sanity/icons'
import { defaultLanguage, supportedLanguages } from '../utils/supportedLanguage';

/**
 * Site-instellingen zijn een singleton per taal met een vaste ID:
 * `siteSettings` (NL) en `siteSettings-<taal>` voor andere talen.
 * Zie deskStructure en sanity.config.ts (acties en templates).
 */
export const siteSettingsId = (language: string) =>
  language === defaultLanguage.id ? 'siteSettings' : `siteSettings-${language}`

export const siteSettingsIds = supportedLanguages.map((language) => siteSettingsId(language.id))

export const siteSettingsType = defineType({
  name: 'siteSettings',
  type: 'document',
  icon: CogIcon,
  title: 'Site Settings',
  groups: [
    { name: 'website', title: 'Website' },
    { name: 'statistiek', title: 'Statistiek' },
    { name: 'seo', title: 'SEO & HTML Schema Options' },
    { name: 'social', title: 'Social' },
    { name: 'contact', title: 'Contact' },
    { name: 'header', title: 'Header' },
    { name: 'footer', title: 'Footer' },
  ],
  fields: [
    defineField({
      name: 'language',
      type: 'string',
      readOnly: true,
      hidden: true,
      group: "website",
      // Gezet via de template in sanity.config.ts (per taal).
      initialValue: defaultLanguage.id,
    }),
    defineField({
      name: 'pageTitle',
      type: 'string',
      description: "This field is only used for CMS.",
      group: 'website',
    }),
    defineField({
      name: "header",
      title: "Header",
      type: "header",
      validation: (Rule) => Rule.required(),
      group: "header",
    }),
    defineField({
      name: "footer",
      title: "Footer",
      type: "footer",
      validation: (Rule) => Rule.required(),
      group: "footer",
    }),
    // Website Group
    defineField({
      name: 'title',
      type: 'string',
      title: 'Title',
      group: 'website',
    }),
    defineField({
      name: 'tagline',
      type: 'string',
      title: 'Tagline',
      group: 'website',
    }),
    defineField({
      name: 'description',
      type: 'text',
      title: 'Description',
      rows: 3,
      description: 'A short description of your website',
      group: 'website',
    }),

    defineField({
      name: 'timezone',
      type: 'string',
      title: 'Timezone',
      group: 'website',
      options: {
        list: [
          { title: 'UTC', value: 'UTC' },
          { title: 'Europe/Amsterdam', value: 'Europe/Amsterdam' },
          { title: 'America/New York', value: 'America/New_York' },
          { title: 'America/Chicago', value: 'America/Chicago' },
          { title: 'America/Denver', value: 'America/Denver' },
          { title: 'America/Los Angeles', value: 'America/Los_Angeles' },
          { title: 'America/Sao Paulo', value: 'America/Sao_Paulo' },
          {
            title: 'America/Argentina/Buenos Aires',
            value: 'America/Argentina/Buenos_Aires',
          },
          { title: 'Europe/London', value: 'Europe/London' },
          { title: 'Europe/Berlin', value: 'Europe/Berlin' },
          { title: 'Europe/Paris', value: 'Europe/Paris' },
          { title: 'Europe/Moscow', value: 'Europe/Moscow' },
          { title: 'Asia/Tokyo', value: 'Asia/Tokyo' },
          { title: 'Asia/Shanghai', value: 'Asia/Shanghai' },
          { title: 'Asia/Dubai', value: 'Asia/Dubai' },
          { title: 'Asia/Singapore', value: 'Asia/Singapore' },
          { title: 'Asia/Kolkata', value: 'Asia/Kolkata' },
          { title: 'Australia/Sydney', value: 'Australia/Sydney' },
          { title: 'Australia/Melbourne', value: 'Australia/Melbourne' },
          { title: 'Pacific/Auckland', value: 'Pacific/Auckland' },
          { title: 'Pacific/Honolulu', value: 'Pacific/Honolulu' },
          { title: 'Africa/Johannesburg', value: 'Africa/Johannesburg' },
          { title: 'Africa/Lagos', value: 'Africa/Lagos' },
        ],
      },
    }),

    defineField({
      name: 'metaTags',
      type: 'array',
      title: 'Meta Tags',
      group: 'website',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'name', type: 'string', title: 'Name' },
            { name: 'content', type: 'string', title: 'Content' },
          ],
        },
      ],
    }),

    // Statistiek (~/Code/_standards/CONSENT.md §2). Cookieloos (Umami,
    // Plausible) laadt zonder banner; Google Analytics pas na toestemming.
    defineField({
      name: 'analytics',
      title: 'Statistiek',
      type: 'object',
      group: 'statistiek',
      options: { collapsible: false },
      fields: [
        defineField({
          name: 'dienst',
          title: 'Dienst',
          type: 'string',
          initialValue: 'geen',
          options: {
            layout: 'radio',
            list: [
              { title: 'Geen', value: 'geen' },
              { title: 'Umami (cookieloos, geen banner)', value: 'umami' },
              { title: 'Plausible (cookieloos, geen banner)', value: 'plausible' },
              { title: 'Google Analytics (met cookiebanner)', value: 'google' },
            ],
          },
        }),
        defineField({
          name: 'umamiId',
          title: 'Umami website-ID',
          type: 'string',
          hidden: ({ parent }) => parent?.dienst !== 'umami',
          validation: (Rule) =>
            Rule.custom((value, { parent }) =>
              (parent as { dienst?: string })?.dienst === 'umami' && !value ? 'Verplicht bij Umami' : true,
            ),
        }),
        defineField({
          name: 'umamiScript',
          title: 'Umami-script',
          description: 'Leeg = Umami Cloud (https://cloud.umami.is/script.js)',
          type: 'url',
          hidden: ({ parent }) => parent?.dienst !== 'umami',
        }),
        defineField({
          name: 'plausibleDomein',
          title: 'Plausible-domein',
          description: 'Bijvoorbeeld everymedia.nl',
          type: 'string',
          hidden: ({ parent }) => parent?.dienst !== 'plausible',
          validation: (Rule) =>
            Rule.custom((value, { parent }) =>
              (parent as { dienst?: string })?.dienst === 'plausible' && !value ? 'Verplicht bij Plausible' : true,
            ),
        }),
        defineField({
          name: 'plausibleScript',
          title: 'Plausible-script',
          description: 'Leeg = https://plausible.io/js/script.js',
          type: 'url',
          hidden: ({ parent }) => parent?.dienst !== 'plausible',
        }),
        defineField({
          name: 'googleId',
          title: 'GA4 meet-ID',
          description: 'Begint met G-. Laadt pas nadat de bezoeker toestemming geeft.',
          type: 'string',
          hidden: ({ parent }) => parent?.dienst !== 'google',
          validation: (Rule) =>
            Rule.custom((value, { parent }) => {
              if ((parent as { dienst?: string })?.dienst !== 'google') return true
              if (!value) return 'Verplicht bij Google Analytics'
              return /^G-[A-Z0-9]+$/.test(value) ? true : 'Een GA4-ID begint met G- (bijv. G-ABC123XYZ)'
            }),
        }),
      ],
    }),

    // SEO & HTML Schema Options Group
    // Replace with SEO plugin for default values when page has no SEO settings

    defineField({
      name: 'shareImage',
      type: 'image',
      title: 'Share Image',
      group: 'seo',
    }),

    defineField({
      name: 'defaultPageTitle',
      type: 'string',
      title: 'Default Page Title',
      description: 'The default title (max 60 characters) of your website',
      validation: (Rule) => Rule.max(60).warning('SEO-best practice: around 60 characters max'),
      group: 'seo',
    }),
    defineField({
      name: 'defaultPageDescription',
      type: 'text',
      title: 'Default Page Description',
      description: 'A short description (max 160 characters) of your website',
      validation: (Rule) => Rule.max(160).warning('SEO-best practice: around 160 characters max'),

      rows: 2,
      group: 'seo',
    }),
    defineField({
      name: 'schemaMarkup',
      type: 'schemaMarkup',
      title: 'Schema Markup',
      group: 'seo',
      // De site gebruikt dit veld niet. Bewaard zodat de data blijft staan.
      readOnly: true,
      deprecated: {reason: 'Wordt niet op de site gebruikt. Structured data komt uit de code.'},
    }),

    // Social Group
    defineField({
      name: 'socialAccounts',
      type: 'array',
      title: 'Social Accounts',
      group: 'social',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'name', type: 'string', title: 'Name' },
            { name: 'url', type: 'url', title: 'URL' },
          ],
        },
      ],
    }),

    // Contact Group
    defineField({
      name: 'phone',
      type: 'string',
      title: 'Phone',
      group: 'contact',
    }),
    defineField({
      name: 'email',
      type: 'email',
      title: 'Email',
      group: 'contact',
    }),
    defineField({
      name: 'kvk',
      type: 'string',
      title: 'KVK',
      group: 'contact',
    }),
    defineField({
      name: 'btw',
      type: 'string',
      title: 'BTW',
      group: 'contact',
    }),
    defineField({
      name: 'address',
      type: 'string',
      title: 'Address',
      group: 'contact',
    }),
    defineField({
      name: 'termsAndConditions',
      type: 'file',
      title: 'Terms & Conditions',
      group: 'contact',
    }),
    defineField({
      name: 'privacyPolicy',
      type: 'file',
      title: 'Privacy Policy',
      group: 'contact',
    }),
  ],
  preview: {
    select: {
      title: "pageTitle",
      language: "language"
    },
    prepare({ title, language }) {
      const baseLanguage = supportedLanguages?.find((lan) => lan?.id === language)?.title || "Unknown"
      return {
        title: title || "Site Settings",
        subtitle: `${baseLanguage} Language`,
      };
    },
  },
})
