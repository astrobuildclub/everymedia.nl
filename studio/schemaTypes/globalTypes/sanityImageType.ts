import { defineField, defineType, } from "sanity";
import { ImageIcon } from '@sanity/icons'


export const sanityImageType =  defineType({
    name: "sanityImage",
    title: "Sanity Image",
    type: "image",
    icon: ImageIcon,
    options: {
        hotspot: true,
    },
    fields: [
        defineField({
            name: "alt",
            title: "Alt",
            type: "string",
        }),
        defineField({
            name: "hasCaption",
            title: "Has Caption",
            type: "boolean",
            initialValue: false
        }),
        defineField({
            name: "caption",
            title: "Caption",
            type: 'text',
            hidden: ({ parent }) => !parent?.hasCaption,
            rows:5
        }),
        defineField({
            name: "logoColor",
            title: "Wit in het logo",
            type: "string",
            description:
                "Logo's staan op een licht vlak. Automatisch maakt alleen logo's donker die helemaal wit zijn. Heeft het logo witte tekst naast kleur, kies dan 'Wit wordt donker'.",
            options: {
                list: [
                    { title: "Automatisch", value: "auto" },
                    { title: "Wit wordt donker", value: "dark" },
                    { title: "Niet aanpassen", value: "keep" },
                ],
                layout: "radio",
            },
            // Alleen bij SVG's in een Logo grid (veld `logos`).
            hidden: ({ parent, path }) =>
                !path.includes("logos") || !parent?.asset?._ref?.endsWith("-svg"),
        }),
    ],
    preview: {
        select: {
            imageUrl: "asset",
            alt: "alt",
            caption: "caption"
        },
        prepare(select) {
            const { imageUrl, alt, caption } = select;
            return {
                title: alt ? `Alternative text : ${alt}` : null,
                media: imageUrl && imageUrl,
                description: caption ? `Caption : ${caption}` : null
            };
        },
    },
})
