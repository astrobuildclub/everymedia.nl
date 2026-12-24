import { defineField, defineType, } from "sanity";
import { LinkIcon } from "@sanity/icons";

export const labelLinkType = defineType({
    name: 'labelLink',
    title: 'Label Link',
    type: 'object',
    icon: LinkIcon,
    fields: [
        defineField({
            name: 'label',
            title: 'Label',
            type: 'string',
        }),
        defineField({
            name: 'link',
            title: 'Link',
            type: 'link',
        })
    ],
    preview: {
        select: {
            title: 'label',
            type: 'link.type',
            page: 'link.internalLink.pageTitle',
            slug: 'link.internalLink.slug.current',
            url: 'link.url',
            email: 'link.email',
            phone: 'link.phone',
        },
        // Laat zien waar de link heen gaat, zodat een link zonder doel opvalt.
        prepare({ title, type, page, slug, url, email, phone }) {
            const targets: Record<string, string | undefined> = {
                internal: page || slug,
                external: url,
                email,
                phone,
            }
            const target = targets[type || 'internal']
            return {
                title: title || 'Link zonder tekst',
                subtitle: target ? `→ ${target}` : '⚠ Geen doel gekozen',
            }
        },
    },
})