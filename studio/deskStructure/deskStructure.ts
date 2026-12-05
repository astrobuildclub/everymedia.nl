import { StructureBuilder } from 'sanity/structure'
import { CaseIcon, CogIcon, DocumentIcon, TagIcon, UserIcon, UsersIcon } from '@sanity/icons'
import { supportedLanguages } from '../schemaTypes/utils/supportedLanguage';
import { siteSettingsId } from '../schemaTypes/contentTypes/siteSettings';


// Site-instellingen: één document per taal met een vaste ID (singleton). Met
// één taal direct het document, met meer talen een lijstje per taal.
const siteSettingsDocument = (S: StructureBuilder, language: { id: string; title: string }) =>
  S.document()
    .schemaType('siteSettings')
    .documentId(siteSettingsId(language.id))
    .initialValueTemplate('siteSettings-language', { language: language.id })
    .title('Site-instellingen')

const siteSettingsItem = (S: StructureBuilder) => {
  const item = S.listItem().title('Site-instellingen').id('siteSettings').icon(CogIcon)
  if (supportedLanguages.length === 1) {
    return item.child(siteSettingsDocument(S, supportedLanguages[0]))
  }
  return item.child(
    S.list()
      .title('Site-instellingen')
      .items(
        supportedLanguages.map((language) =>
          S.listItem()
            .id(siteSettingsId(language.id))
            .title(language.title)
            .icon(CogIcon)
            .child(siteSettingsDocument(S, language)),
        ),
      ),
  )
}

// Eén taal (NL): per type direct de lijst, zonder tussenlaag per taal.
// De vertaalmetadata (translation.metadata) uit de oude meertaligheid staat
// nog in de dataset, maar hoort niet meer in de structuur.
const typeList = (S: StructureBuilder, type: string, title: string, icon: typeof DocumentIcon) =>
  S.listItem()
    .id(type)
    .title(title)
    .icon(icon)
    .schemaType(type)
    .child(S.documentTypeList(type).title(title))

export const deskStructure = (S: StructureBuilder) => {
  return S.list()
    .title('Content')
    .items([
      typeList(S, 'page', 'Pages', DocumentIcon),
      S.divider(),
      typeList(S, 'audience', 'Audience', UsersIcon),
      typeList(S, 'project', 'Project', CaseIcon),
      typeList(S, 'projectCategory', 'Project types', TagIcon),
      S.divider(),
      typeList(S, 'faq', 'Frequently Asked Question', CaseIcon),
      typeList(S, 'team', 'Team', UserIcon),
      S.divider(),
      siteSettingsItem(S),
    ])
}
