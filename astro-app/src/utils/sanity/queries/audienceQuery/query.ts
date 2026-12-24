import groq from "groq";
import { defaultSeoProps, layoutProps, pagebuilder, seo } from "../../helperQueries";
import { heroViewFields } from "../../helper/commonFields";
import { imageFields } from "../../helper/imageFields";

const groqQuery = groq`*[_type == "audience" && slug.current==$slug && language == $language][0]{

_type,
_id,
"slug":slug.current,
${seo},
${pagebuilder},
"layoutProps":${layoutProps},
"defaultSeoProps":${defaultSeoProps},
language,
${heroViewFields},
// Zonder eigen poster: die van een project met dezelfde video.
"heroPoster": coalesce(
  heroPoster,
  *[_type == "project" && defined(heroVideo) && heroVideo == ^.heroVideo && defined(poster.asset)] | order(_updatedAt desc)[0].poster
){
${imageFields}
},

}`;

const audienceSlugQuery = groq`
*[_type == "audience" && defined(slug.current) ]{
"slug":slug.current,
language
}
`

const translationsQuery = groq`
 * [ _type == "audience" && _id == $id][0] {

_type,
slug,
language,
"_translations": *[_type == "translation.metadata" && references(^._id)].translations[].value->{
_type,
title,
slug,
language
},

}`;

export const query = {
    groqQuery,
    audienceSlugQuery,
    translationsQuery,
};