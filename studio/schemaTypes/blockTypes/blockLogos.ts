import {defineField, defineType} from 'sanity'
import {SquareIcon} from '@sanity/icons'
import LogoUploadInput from '../utils/LogoUploadInput'
import {formatMb, LOGO_ACCEPT, LOGO_MAX_BYTES, LOGO_MAX_MB} from '../utils/logoFiles'

type Logo = {_key: string; alt?: string; asset?: {_ref?: string}}

export const blockLogos = defineType({
  name: 'blockLogos',
  title: 'Logo grid',
  type: 'object',
  icon: SquareIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
    }),
    defineField({
      name: 'logos',
      title: 'Logos',
      type: 'array',
      description:
        'Logo\'s komen in gelijke vierkanten en worden vanzelf optisch even groot. Gebruik SVG of PNG met transparante achtergrond, donker van kleur en strak bijgesneden (geen witruimte rondom). Vul bij Alt de naam van de organisatie in.',
      of: [{type: 'sanityImage', options: {hotspot: true, accept: LOGO_ACCEPT}}],
      options: {layout: 'grid'},
      components: {input: LogoUploadInput},
      validation: (Rule) => [
        // Ook logo's die via de mediabibliotheek of "Voeg item toe" komen.
        Rule.custom(async (logos, context) => {
          const refs = ((logos as Logo[] | undefined) || []).flatMap(({asset}) => asset?._ref || [])
          if (refs.length === 0) return true
          const tooBig = await context
            .getClient({apiVersion: '2025-01-01'})
            .fetch<{name?: string; size: number}[]>(
              '*[_id in $refs && size > $max]{"name": originalFilename, size}',
              {refs, max: LOGO_MAX_BYTES},
            )
          if (tooBig.length === 0) return true
          const list = tooBig.map(({name, size}) => `${name || 'logo'} (${formatMb(size)})`)
          return `Te groot, maximaal ${LOGO_MAX_MB} MB per logo: ${list.join(', ')}`
        }),
        Rule.custom((logos) =>
          (logos as Logo[] | undefined)?.some((logo) => !logo?.alt)
            ? 'Vul bij elk logo de naam van de organisatie in bij Alt.'
            : true,
        ).warning(),
      ],
    }),
  ],
  preview: {
    select: {
      title: 'title',
    },
    prepare({title}) {
      return {
        title: title || 'Logo grid',
      }
    },
  },
})
