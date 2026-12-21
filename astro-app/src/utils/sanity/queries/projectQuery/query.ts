import groq from "groq";
import { defaultSeoProps, layoutProps, pagebuilder, seo } from "../../helperQueries";
import { heroViewFields } from "../../helper/commonFields";
import { imageFields } from "../../helper/imageFields";

const groqQuery = groq`*[_type == "project" && slug.current==$slug && language == $language][0]{

_type,
_id,
"slug":slug.current,
${seo},
${pagebuilder},
"layoutProps":${layoutProps},
"defaultSeoProps":${defaultSeoProps},
language,
client,
tag,
${heroViewFields},
// Projecten hebben geen eigen hero-poster: de kaartposter dient ook als poster van de hero-video.
"heroPoster": poster{
${imageFields}
},

}`;

const projectSlugQuery = groq`
*[_type == "project" && defined(slug.current) ]{
"slug":slug.current,
language
}
`

const translationsQuery = groq`
 * [ _type == "project" && _id == $id][0] {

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
    projectSlugQuery,
    translationsQuery,
};