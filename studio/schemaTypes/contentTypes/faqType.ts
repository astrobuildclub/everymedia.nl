import { defineType, defineField } from 'sanity'
import { CaseIcon } from '@sanity/icons'
import { richTextSimple } from '../options/richTextOptions'
import {defaultLanguage, supportedLanguages} from '../utils/supportedLanguage'


export const faqType = defineType({
  name: 'faq',
  type: 'document',
  title: 'FAQ',
  icon: CaseIcon,
  fields: [
    defineField({
      name: 'language',
      type: 'string',
      // Eén taal (NL): de site filtert op language, dus nieuwe documenten krijgen 'nl'.
      initialValue: defaultLanguage.id,
      readOnly: true,
      hidden: true,
    }),
    defineField({ name: 'title', type: 'string', title: 'Title' }),
    defineField({ name: 'question', type: 'string', title: 'Question' }),
    defineField({
      name: 'answer',
      type: 'array',
      title: 'Answer',
      of: richTextSimple,
    }),
  ],
  preview: {
    select: {
      title: "question",
      language: "language"
    },
    prepare({ title, language }) {
      const baseLanguage = supportedLanguages?.find((lan) => lan?.id === language)?.title || "Unknown"
      return {
        title: title || "FAQ",
        subtitle: `${baseLanguage} Language`,
      };
    },
  },
})
