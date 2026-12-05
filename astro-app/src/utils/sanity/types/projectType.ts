import type { SanityDocument } from "sanity";
import type { SeoType } from "./seoType";
import type { LayoutPropsType } from "./layoutType";
import type { PagebuilderType } from "./pagebuilderType";
import type { RichTextSimpleType, SanityImageType } from "./global";
import type { DefaultSeoPropsType, Slug } from "./common";

/** Projecttype of doelgroep zoals gebruikt in de projectfilters. */
export interface ProjectFilterOption {
  title: string;
  slug: string;
}

export interface ProjectType extends SanityDocument {
  _id: string;
  _type: string;
  slug: string | Slug;
  seo: SeoType;
  pagebuilder: PagebuilderType[];
  layoutProps: LayoutPropsType;
  defaultSeoProps: DefaultSeoPropsType;
  language: string;
  pageTitle: string;
  title: string;
  subtitle: string;
  intro: RichTextSimpleType;
  /** Korte tekst voor projectkaarten; leeg = intro. */
  excerpt?: string | null;
  /** Still op kaarten en poster van de video. */
  poster?: SanityImageType | null;
  select: "heroVideo" | "heroImage";
  heroVideo: string;
  /** Alleen in de projectquery: de kaartposter als poster van de hero-video. */
  heroPoster?: SanityImageType | null;
  heroImage: SanityImageType;
  tag: string;
  client: string;
  categories?: ProjectFilterOption[] | null;
  audiences?: ProjectFilterOption[] | null;
}
