import { localizePath } from "../helperFunctions";

const prefixes: Record<string, string> = {
  project: "/projects",
  audience: "/audience",
};

export const resolveLink = ({
  slug,
  type,
  language,
}: {
  slug: string | undefined;
  type: string | undefined;
  language: string;
}) => {
  if (!slug || slug === "/") return localizePath(language, "/");
  if (slug.startsWith("/")) return slug;
  return localizePath(language, `${prefixes[type ?? ""] ?? ""}/${slug}`);
};
