import type {
  LabelLinkType,
  RichTextSimpleType,
  SanityImageType,
} from "./global";

{
  /* Nav Item */
}

export interface NavItemType {
  _type: "navItem";
  headline?: string;
  labelLinks: LabelLinkType[];
}

{
  /* Menu: platte lijst van links en kopjes */
}

export interface MenuHeadingType {
  _type: "menuHeading";
  title?: string;
}

{
  /* Header */
}

export interface HeaderType {
  _type?: "header";
  _id?: string;
  logo?: SanityImageType;
  menu?: (LabelLinkType | MenuHeadingType)[];
  /** Oude opzet; terugval zolang `menu` leeg is. */
  navItems?: NavItemType[];
}

{
  /* Footer Link */
}

export interface FooterLinkType {
  _type: "footerLink";
  title?: string;
  select: "labelLinks" | "body";
  labelLinks: LabelLinkType[];
  body: RichTextSimpleType;
}

{
  /* Footer */
}

export interface FooterType {
  _type: "footer";
  _id?: string;
  title: RichTextSimpleType;
  footerLinks: FooterLinkType[];
}

{
  /* Layout Props Type */
}

export interface LayoutPropsType {
  _id?: string;
  _type?: "siteSettings";
  language: string;
  header: HeaderType;
  footer: FooterType;
}
