import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * Vervangt `@operationnation/sanity-plugin-schema-markup` (alleen Sanity 3, niet
 * meer onderhouden). Zelfde type- en veldnamen, zodat de bestaande data in
 * Site-instellingen gewoon blijft staan. De site rendert dit niet; het veld is
 * daarom alleen-lezen en gemarkeerd als verouderd. JSON-LD komt, als het nodig
 * is, uit de code (zie ~/Code/_standards/SEO.md).
 */

const organizationType = defineType({
  name: "organization",
  title: "Organization",
  type: "object",
  fields: [
    defineField({ name: "type", type: "string", initialValue: "Organization" }),
    defineField({ name: "name", type: "string" }),
    defineField({ name: "alternateName", type: "string" }),
    defineField({ name: "url", type: "url" }),
    defineField({ name: "logo", type: "image" }),
  ],
  preview: {
    select: { title: "name", subtitle: "type" },
  },
});

const webPageType = defineType({
  name: "webPageType",
  title: "WebPage",
  type: "object",
  fields: [
    defineField({ name: "type", type: "string", initialValue: "WebPage" }),
    defineField({ name: "name", type: "string" }),
    defineField({ name: "description", type: "text", rows: 2 }),
    defineField({ name: "image", type: "image" }),
    defineField({
      name: "publisher",
      type: "object",
      fields: [defineField({ name: "type", type: "string" })],
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "type" },
  },
});

export const schemaMarkupType = defineType({
  name: "schemaMarkup",
  title: "Schema Markup",
  type: "array",
  of: [
    defineArrayMember({ type: "organization" }),
    defineArrayMember({ type: "webPageType" }),
  ],
});

export const schemaMarkupTypes = [schemaMarkupType, organizationType, webPageType];
