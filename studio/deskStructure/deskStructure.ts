import { StructureBuilder, StructureResolverContext } from 'sanity/structure'
import { CaseIcon, CogIcon, DocumentIcon, TagIcon, UserIcon, UsersIcon } from '@sanity/icons'
import { supportedLanguages } from '../schemaTypes/utils/supportedLanguage';
import { siteSettingsId } from '../schemaTypes/contentTypes/siteSettings';


const docTypes = ['translation.metadata']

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

export const deskStructure = (S: StructureBuilder, context: StructureResolverContext) => {
  return S.list()
    .title('Content')
    .items([
      S.listItem()
        .title("Pages")
        .icon(DocumentIcon)
        .child(
          S.list()
            .title('Pages')
            .items([
              ...supportedLanguages.map((language) =>
                S.listItem()
                  .title(`${language.title.toLocaleUpperCase()}`)
                  .icon(DocumentIcon)
                  .schemaType("page")
                  .child(
                    S.documentList()
                      .schemaType("page")
                      .title(`Page (${language.title})`)
                      .filter('_type == "page" && language == $language')
                      .params({ language: language.id })
                  )
              ),
            ])
        ),
      S.divider(),
      S.listItem()
        .title("Audience")
        .icon(UsersIcon)
        .child(
          S.list()
            .title('Audience')
            .items([
              ...supportedLanguages.map((language) =>
                S.listItem()
                  .title(`${language.title.toLocaleUpperCase()}`)
                  .icon(UsersIcon)
                  .schemaType("audience")
                  .child(
                    S.documentList()
                      .schemaType("audience")
                      .title(`Audience (${language.title})`)
                      .filter('_type == "audience" && language == $language')
                      .params({language: language.id}),
                  ),
              ),
            ]),
        ),
      S.listItem()
        .title("Project")
        .icon(CaseIcon)
        .child(
          S.list()
            .title('Project')
            .items([
              ...supportedLanguages.map((language) =>
                S.listItem()
                  .title(`${language.title.toLocaleUpperCase()}`)
                  .icon(CaseIcon)
                  .schemaType("project")
                  .child(
                    S.documentList()
                      .schemaType("project")
                      .title(`Project (${language.title})`)
                      .filter('_type == "project" && language == $language')
                      .params({language: language.id}),
                  ),
              ),
            ]),
        ),
      S.listItem()
        .title("Project types")
        .icon(TagIcon)
        .child(
          S.list()
            .title('Project types')
            .items([
              ...supportedLanguages.map((language) =>
                S.listItem()
                  .title(`${language.title.toLocaleUpperCase()}`)
                  .icon(TagIcon)
                  .schemaType("projectCategory")
                  .child(
                    S.documentList()
                      .schemaType("projectCategory")
                      .title(`Project types (${language.title})`)
                      .filter('_type == "projectCategory" && language == $language')
                      .params({language: language.id}),
                  ),
              ),
            ]),
        ),
      S.divider(),
      S.listItem()
        .title('Frequently Asked Question')
        .icon(CaseIcon)
        .child(
          S.list()
            .title('Frequently Asked Question')
            .items([
              ...supportedLanguages.map((language) =>
                S.listItem()
                  .title(`${language.title.toLocaleUpperCase()}`)
                  .icon(CaseIcon)
                  .schemaType('faq')
                  .child(
                    S.documentList()
                      .schemaType('faq')
                      .title(`Frequently Asked Question (${language.title})`)
                      .filter('_type == "faq" && language == $language')
                      .params({language: language.id}),
                  ),
              ),
            ]),
        ),
      S.listItem()
        .title("Team")
        .icon(UserIcon)
        .child(
          S.list()
            .title('Team')
            .items([
              ...supportedLanguages.map((language) =>
                S.listItem()
                  .title(`${language.title.toLocaleUpperCase()}`)
                  .icon(UserIcon)
                  .schemaType("team")
                  .child(
                    S.documentList()
                      .schemaType("team")
                      .title(`Team (${language.title})`)
                      .filter('_type == "team" && language == $language')
                      .params({ language: language.id })
                  )
              ),
            ])
        ),
      S.divider(),
      siteSettingsItem(S),
      S.divider(),
      ...S.documentTypeListItems().filter((item) => {
        return docTypes.includes(item.getId() ?? '')
      }
      ),
    ]);
}
