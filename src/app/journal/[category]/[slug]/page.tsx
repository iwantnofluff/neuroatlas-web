import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { ReadingProgressBar } from "@/components/ReadingProgressBar";
import { ArticleHeroImage } from "@/components/ArticleHeroImage";
import { articleDescription, articlePath, categorySlug, getAllArticlePaths, getArticleByPreviousSlug, getArticleBySlug } from "@/lib/journal";
import { urlForImage } from "@/lib/sanity/image";
import { siteUrl } from "@/lib/nav";
import { articleStructuredData } from "@/lib/structuredData";
import { JsonLd } from "@/components/JsonLd";
import { ArticleFaq } from "@/components/ArticleFaq";
import { ArticleBody } from "@/components/ArticleBody";

export async function generateStaticParams() {
  const paths = await getAllArticlePaths();
  return paths.map((article) => ({ category: categorySlug(article.category), slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return { title: "Article Not Found - NeuroAtlas" };
  }

  const title = article.seo?.metaTitle ?? `${article.title} - NeuroAtlas Journal`;
  const description = article.seo?.metaDescription || articleDescription(article);
  const ogImage =
    article.seo?.ogImage ??
    urlForImage(article.image).width(1200).height(630).fit("crop").url();
  const url = `${siteUrl}${articlePath(article)}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "article",
      publishedTime: article.publishedAt,
      authors: [article.author],
      images: [{ url: ogImage }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    const moved = await getArticleByPreviousSlug(slug);
    if (moved) permanentRedirect(articlePath(moved));
    notFound();
  }

  if (articlePath(article) !== `/journal/${category}/${slug}`) {
    permanentRedirect(articlePath(article));
  }

  const url = `${siteUrl}${articlePath(article)}`;
  const { width: sourceWidth, height: sourceHeight } = article.imageDimensions ?? { width: 1600, height: 900 };
  const heroWidth = Math.min(sourceWidth, 1696);
  const heroHeight = Math.round((heroWidth * sourceHeight) / sourceWidth);
  const ogImage =
    article.seo?.ogImage ??
    urlForImage(article.image).width(1200).height(630).fit("crop").url();
  return (
    <main className="bg-cream">
      <ReadingProgressBar />
      <JsonLd data={articleStructuredData(article, url, ogImage)} />
      <div className="mx-auto max-w-4xl px-6 pt-32 pb-20 md:pt-40 lg:pt-48">
        <Reveal y={20}>
          <Link
            href="/journal"
            className="inline-flex items-center gap-1.5 text-sm text-mist transition-colors hover:text-navy"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Journal
          </Link>
          <p className="mt-8 text-xs tracking-[0.15em] text-gold-deep uppercase">
            {article.category}
          </p>
          <h1 className="mt-3 text-balance font-serif font-normal uppercase tracking-normal text-4xl leading-tight text-navy lg:text-5xl">
            {article.title}
          </h1>
          {article.standfirst && (
            <p className="mt-6 text-pretty text-lg text-mist">
              {article.standfirst}
            </p>
          )}
          <p className="mt-6 text-sm text-mist/70">
            {article.author} &middot;{" "}
            <time dateTime={article.publishedAt}>
              {new Date(article.publishedAt).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </time>
          </p>
        </Reveal>

        <Reveal delay={0.1} y={20} className="mt-10">
          <ArticleHeroImage
            src={urlForImage(article.image).width(heroWidth).fit("max").url()}
            alt={article.title}
            width={heroWidth}
            height={heroHeight}
          />
        </Reveal>

        <ArticleBody value={article.body} hasFaq={article.faqs.length > 0} />

        <ArticleFaq faqs={article.faqs} />
      </div>
    </main>
  );
}
