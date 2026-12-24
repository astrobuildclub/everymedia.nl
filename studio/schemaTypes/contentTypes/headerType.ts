import { defineField, defineType } from "sanity";
import { TagIcon } from "@sanity/icons";

export const headerType = defineType({
    name: "header",
    title: "Header",
    type: "document",
    fields: [
        defineField({
            name: "title",
            title: "Title",
            type: "string",
            description: "This field is only used for CMS.",
        }),
        defineField({
            name: "logo",
            title: "Logo",
            type: "sanityImage",
        }),
        defineField({
            name: "menu",
            title: "Menu",
            description:
                "Van boven naar beneden, precies zoals op de site. Een kopje geldt voor alle links eronder, tot het volgende kopje. Sleep om de volgorde te wijzigen.",
            type: "array",
            of: [
                { type: "labelLink", title: "Link" },
                {
                    name: "menuHeading",
                    title: "Kopje",
                    type: "object",
                    icon: TagIcon,
                    fields: [
                        defineField({
                            name: "title",
                            title: "Tekst",
                            type: "string",
                            validation: (Rule) => Rule.required(),
                        }),
                    ],
                    preview: {
                        select: { title: "title" },
                        prepare: ({ title }) => ({
                            title: (title || "Leeg kopje").toUpperCase(),
                            subtitle: "Kopje",
                        }),
                    },
                },
            ],
        }),
        // Oude opzet (groepen met links). De site valt hierop terug zolang `menu`
        // leeg is; weg zodra productie op `menu` draait.
        defineField({
            name: "navItems",
            title: "Nav Items (oud)",
            hidden: true,
            type: 'array',
            of: [
                ({
                    name: 'navItem',
                    title: 'Nav Item',
                    type: 'object',
                    fields: [
                        defineField({
                            name: 'headline',
                            title: 'Headline',
                            type: 'string',
                        }),
                        defineField({
                            name: 'labelLinks',
                            title: 'Label Links',
                            type: 'array',
                            of: [{ type: "labelLink" }],
                        }),
                    ],
                    preview: {
                        select: {
                            title: 'headline',
                        },
                        prepare(selection) {
                            const { title } = selection
                            return {
                                title: title || 'Nav Item',
                            }
                        },
                    },
                }),
            ],
        }),
    ],
})
