import type { SanityImageSource } from "@sanity/image-url";
import type { PortableTextBlock } from "next-sanity";

export const CATEGORIES = [
  "Essentials",
  "Focus",
  "Pressure",
  "Recovery",
  "Founder Viewpoints",
  "Pilot Stories",
] as const;

export type ArticleCategory = (typeof CATEGORIES)[number];

export type ArticleSeo = {
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
};

export type Article = {
  slug: string;
  title: string;
  standfirst: string | null;
  category: ArticleCategory;
  author: string;
  publishedAt: string;
  /** When the article was last edited in Sanity. */
  updatedAt?: string;
  faqs: { question: string; answer: string }[];
  body: PortableTextBlock[];
  image: SanityImageSource;
  featured?: boolean;
  seo?: ArticleSeo;
};

const DESCRIPTION_LENGTH = 160;

/** The excerpt, or the opening of the body cut at a word boundary when the
 *  article has no excerpt, for meta and schema descriptions. */
export function articleDescription(article: Pick<Article, "standfirst" | "body">) {
  if (article.standfirst) return article.standfirst;
  const opening = article.body
    .map((block) => block.children.map((child) => (typeof child.text === "string" ? child.text : "")).join(""))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  if (opening.length <= DESCRIPTION_LENGTH) return opening || undefined;
  return `${opening.slice(0, opening.lastIndexOf(" ", DESCRIPTION_LENGTH - 1))}…`;
}

export function categorySlug(category: ArticleCategory) {
  return category.toLowerCase().replace(/\s+/g, "-");
}

export function categoryFromSlug(slug: string) {
  return CATEGORIES.find((category) => categorySlug(category) === slug);
}

export function articlePath(article: Pick<Article, "category" | "slug">) {
  return `/journal/${categorySlug(article.category)}/${article.slug}`;
}
