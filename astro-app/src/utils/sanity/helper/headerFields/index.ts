import { labelLinkFields } from "../commonFields";
import { imageFields } from "../imageFields";


{
  /* Nav Item */
}

export const navItemFields = /* groq */ `
_type,
headline,
labelLinks[]{
${labelLinkFields}
}
`;

{
  /* Header */
}

export const headerFields = /* groq */ `
_id,
_type,
logo{
${imageFields}
},
menu[]{
_key,
_type,
_type == "menuHeading" => {
title
},
_type == "labelLink" => {
${labelLinkFields}
}
},
// Oude opzet: alleen gebruikt zolang menu leeg is.
navItems[]{
${navItemFields}
}
`;


