import { buttonType } from "./buttonType";
import { labelLinkType } from "./labelLinkType";
import { sanityImageType } from "./sanityImageType";
import { schemaMarkupTypes } from "./schemaMarkupType";

export const globalTypes = [
    sanityImageType,
    buttonType,
    labelLinkType,
    ...schemaMarkupTypes,
];
