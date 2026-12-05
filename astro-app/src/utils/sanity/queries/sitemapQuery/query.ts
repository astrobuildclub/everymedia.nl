import groq from "groq";

const normalPage = /* groq */ `*[_type in ["page","audience","project"] && defined(slug.current) 
&& !(_id in path("drafts.**")) && ! (slug.current in ["/","404"])
&& seo.nofollowAttributes != true && !("noindex" in coalesce(seo.robotsMeta, []))]{

(_type == "page") => {
_updatedAt,
language,
"path": "/" + slug.current,
},

(_type == "audience") => {
_updatedAt,
language,
"path": "/audience/" + slug.current,
"imageUrl":heroImage.asset->url,
},

(_type == "project") => {
_updatedAt,
language,
"path": "/projects/" + slug.current,
"imageUrl":heroImage.asset->url,
},

}`;

const groqQuery = groq`${normalPage}`;

export const query = {
  groqQuery,
};
