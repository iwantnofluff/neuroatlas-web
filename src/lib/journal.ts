import { draftMode } from "next/headers";
import { sanityClient, isSanityConfigured } from "@/lib/sanity/client";
import { sanityFetch } from "@/lib/sanity/fetch";
import type { Article } from "@/lib/journal-types";

export type { ArticleCategory, ArticleSeo, Article } from "@/lib/journal-types";
export { CATEGORIES, articleDescription, articlePath, categoryFromSlug, categorySlug } from "@/lib/journal-types";

const ARTICLE_PROJECTION = /* groq */ `{
  "slug": slug.current,
  title,
  "standfirst": excerpt,
  category,
  "author": author->name,
  publishedAt,
  "updatedAt": _updatedAt,
  "faqs": coalesce(faqs[defined(question) && defined(answer)]{question, answer}, []),
  "body": coalesce(body[_type in ["block", "table", "image"]]{
    ...,
    _type == "image" => {"dimensions": asset->metadata.dimensions{width, height}}
  }, []),
  "image": mainImage,
  "imageAlt": mainImage.alt,
  "imageDimensions": mainImage.asset->metadata.dimensions{width, height},
  seo{
    metaTitle,
    metaDescription,
    "ogImage": ogImage.asset->url
  }
}`;

const IS_LIVE = /* groq */ `($includeScheduled || publishedAt <= now())`;

const ALL_ARTICLES_QUERY = /* groq */ `
  *[_type == "article" && defined(slug.current) && ${IS_LIVE}] | order(publishedAt desc) ${ARTICLE_PROJECTION}
`;

const ARTICLE_BY_SLUG_QUERY = /* groq */ `
  *[_type == "article" && slug.current == $slug && ${IS_LIVE}][0] ${ARTICLE_PROJECTION}
`;

const ALL_PATHS_QUERY = /* groq */ `
  *[_type == "article" && defined(slug.current) && publishedAt <= now()]{"slug": slug.current, category}
`;

const PATH_BY_PREVIOUS_SLUG_QUERY = /* groq */ `
  *[_type == "article" && defined(slug.current) && $slug in previousSlugs && ${IS_LIVE}][0]{"slug": slug.current, category}
`;

type RawArticle = Omit<Article, "author" | "seo" | "featured" | "imageDimensions" | "imageAlt"> & {
  imageAlt: string | null;
  imageDimensions: { width: number; height: number } | null;
  author: string | null;
  seo: {
    metaTitle: string | null;
    metaDescription: string | null;
    ogImage: string | null;
  } | null;
};

function toArticle(raw: RawArticle, featured: boolean): Article {
  return {
    slug: raw.slug,
    title: raw.title,
    standfirst: raw.standfirst?.trim() || null,
    category: raw.category,
    author: raw.author ?? "NeuroAtlas",
    publishedAt: raw.publishedAt,
    updatedAt: raw.updatedAt,
    faqs: raw.faqs ?? [],
    body: raw.body ?? [],
    image: raw.image,
    imageDimensions: raw.imageDimensions ?? undefined,
    imageAlt: raw.imageAlt?.trim() || undefined,
    featured,
    seo: raw.seo
      ? {
          metaTitle: raw.seo.metaTitle ?? undefined,
          metaDescription: raw.seo.metaDescription ?? undefined,
          ogImage: raw.seo.ogImage ?? undefined,
        }
      : undefined,
  };
}

/** Scheduled articles (a future publishedAt) stay off the site until their
 *  time comes, except in draft mode so editors can preview them. */
async function includeScheduled() {
  return (await draftMode()).isEnabled;
}

export async function getArticles(): Promise<Article[]> {
  const raw = await sanityFetch<RawArticle[]>(ALL_ARTICLES_QUERY, { includeScheduled: await includeScheduled() }, []);
  return raw.map((article, i) => toArticle(article, i === 0));
}

export async function getArticleBySlug(
  slug: string
): Promise<Article | undefined> {
  // `featured` is not read anywhere on the individual article page (only
  // the journal index uses it to pick the lead story), so this fetch
  // doesn't need the extra round trip getArticles() makes to compute it.
  const raw = await sanityFetch<RawArticle | null>(
    ARTICLE_BY_SLUG_QUERY,
    { slug, includeScheduled: await includeScheduled() },
    null
  );
  if (!raw) return undefined;
  return toArticle(raw, false);
}

export type ArticlePathParts = Pick<Article, "slug" | "category">;

/** The article that used to live at `slug`, for redirecting old addresses. */
export async function getArticleByPreviousSlug(slug: string) {
  return sanityFetch<ArticlePathParts | null>(PATH_BY_PREVIOUS_SLUG_QUERY, { slug, includeScheduled: await includeScheduled() }, null);
}

export async function getAllArticlePaths(): Promise<ArticlePathParts[]> {
  // Guarded the same way sanityFetch guards itself (see that file's own
  // comment) — this one bypasses sanityFetch entirely (it needs a fixed
  // 60s revalidate regardless of draft mode) and runs inside
  // generateStaticParams, which executes during `next build` — a real
  // request against the client's own placeholder project id here would
  // hang/fail the build too, not just at request time.
  if (!isSanityConfigured) return [];
  return sanityClient.fetch<ArticlePathParts[]>(ALL_PATHS_QUERY, {}, {
    next: { revalidate: 60 },
  });
}
