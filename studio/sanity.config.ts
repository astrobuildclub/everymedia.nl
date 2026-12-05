import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'
import {linkField} from 'sanity-plugin-link-field'
import {seoMetaFields} from 'sanity-plugin-seo'
import {noteField} from 'sanity-plugin-note-field'
import {linkableSchemaTypes} from './schemaTypes/contentTypes'
import {deskStructure} from './deskStructure/deskStructure'
import {nlNLLocale} from '@sanity/locale-nl-nl'
import {presentationTool} from 'sanity/presentation'
import {resolve} from './presentation/resolve'
import {siteSettingsIds} from './schemaTypes/contentTypes/siteSettings'
// Tabblad Handleiding (~/Code/_standards/SANITY.md §7): eerst de Every Media-tekst, dan de algemene uitleg.
import {handleiding} from './handleiding/handleiding'
import algemeen from './handleiding/algemeen.md?raw'
import site from './docs/handleiding.md?raw'

// Singletons op document-ID (~/Code/_standards/SANITY.md §0): niet te
// verwijderen, dupliceren of opnieuw aan te maken.
const singletonIds = new Set(siteSettingsIds)
const singletonActions = new Set(['publish', 'discardChanges', 'restore'])

// Ingebouwd op /admin is de site dezelfde origin (ook in deploy previews).
// Los gestart met `sanity dev` (poort 3333) valt hij terug op de dev-server.
const previewOrigin =
  typeof location !== 'undefined' && location.pathname.startsWith('/admin')
    ? location.origin
    : 'http://localhost:4321'

export default defineConfig({
  name: 'default',
  title: 'Every Media',

  projectId: 'mqkdg673',
  dataset: 'production',

  plugins: [
    // Studio-interface in het Nederlands.
    nlNLLocale(),
    structureTool({
      structure: deskStructure,
    }),
    handleiding({inhoud: [site, algemeen]}),
    visionTool(),
    linkField({
      linkableSchemaTypes: linkableSchemaTypes,
    }),
    presentationTool({
      resolve: resolve,
      // Visual Editing volgens ~/Code/_standards/SANITY.md §3: de site zet via
      // /api/preview een ondertekende cookie (alleen met geldig secret).
      previewUrl: {
        initial: previewOrigin,
        previewMode: {
          enable: '/api/preview',
          disable: '/api/preview/disable',
        },
      },
    }),
    // Alleen de SEO-velden; geen tabbladen SEO Health/Optimizer/Workflow.
    seoMetaFields({dashboard: false}),
    noteField(),
  ],

  schema: {
    types: schemaTypes,
    templates: (prev) => [
      ...prev.filter((template) => template.schemaType !== 'siteSettings'),
      // Alleen voor de singleton in de structuur: zet de taal van het document.
      {
        id: 'siteSettings-language',
        title: 'Site-instellingen',
        schemaType: 'siteSettings',
        parameters: [{name: 'language', type: 'string'}],
        value: ({language}: {language: string}) => ({language}),
      },
    ],
  },

  // Vision (GROQ-zoekgereedschap) alleen voor beheerders; de redactie ziet hem niet.
  tools: (prev, {currentUser}) =>
    currentUser?.roles.some((role) => role.name === 'administrator')
      ? prev
      : prev.filter((tool) => tool.name !== 'vision'),

  document: {
    actions: (prev, {schemaType, documentId}) =>
      schemaType === 'siteSettings' || singletonIds.has(documentId ?? '')
        ? prev.filter(({action}) => action && singletonActions.has(action))
        : prev,
    // Niet in het globale "Nieuw document"-menu.
    newDocumentOptions: (prev) =>
      prev.filter(({templateId}) => templateId !== 'siteSettings-language'),
  },
})
