import type { ReactNode } from "react";
import Link from "next/link";
import { PortableText, type PortableTextBlock, type PortableTextComponents } from "next-sanity";
import { Reveal } from "@/components/Reveal";
import { siteUrl } from "@/lib/nav";
import { linkArticleSections } from "@/lib/articleSections";

const HEADING = "scroll-mt-28 text-balance font-serif font-normal uppercase tracking-normal text-navy";
const LINK =
  "text-navy underline decoration-gold-deep decoration-2 underline-offset-4 transition-colors hover:decoration-navy";

function revealed(index: number, children: ReactNode) {
  return (
    <Reveal delay={Math.min(index, 6) * 0.06} y={20}>
      {children}
    </Reveal>
  );
}

const SITE_HOST = new URL(siteUrl).hostname.replace(/^www\./, "");

function sitePath(href: string) {
  if (href.startsWith("/") || href.startsWith("#")) return href;
  if (!URL.canParse(href)) return null;
  const url = new URL(href);
  const internal = /^https?:$/.test(url.protocol) && url.hostname.replace(/^www\./, "") === SITE_HOST;
  return internal ? `${url.pathname}${url.search}${url.hash}` : null;
}

function articleComponents(headingIds: Map<string, string>): PortableTextComponents {
  const idFor = (key?: string) => headingIds.get(key ?? "");
  return {
    block: {
      normal: ({ children, index }) =>
        revealed(index, <p className="text-pretty text-lg leading-relaxed text-ink/80">{children}</p>),
      h2: ({ children, index, value }) =>
        revealed(index, <h2 id={idFor(value._key)} className={`${HEADING} mt-8 text-3xl leading-tight lg:text-4xl`}>{children}</h2>),
      h3: ({ children, index, value }) =>
        revealed(index, <h3 id={idFor(value._key)} className={`${HEADING} mt-6 text-2xl leading-snug`}>{children}</h3>),
      h4: ({ children, index, value }) =>
        revealed(index, <h4 id={idFor(value._key)} className={`${HEADING} mt-4 text-lg leading-snug text-navy/80`}>{children}</h4>),
      blockquote: ({ children, index }) =>
        revealed(
          index,
          <blockquote className="border-l-2 border-gold-deep pl-6 text-pretty text-xl leading-relaxed text-navy">
            {children}
          </blockquote>,
        ),
    },
    list: {
      bullet: ({ children }) => <ul className="list-disc space-y-2 pl-6 text-lg leading-relaxed text-ink/80 marker:text-gold-deep">{children}</ul>,
      number: ({ children }) => <ol className="list-decimal space-y-2 pl-6 text-lg leading-relaxed text-ink/80 marker:text-gold-deep">{children}</ol>,
    },
    marks: {
      link: ({ children, value }) => {
        const href: string = value?.href ?? "";
        if (href.startsWith("#")) return <a href={href} className={LINK}>{children}</a>;
        const path = sitePath(href);
        if (path) return <Link href={path} className={LINK}>{children}</Link>;
        const external = /^https?:/.test(href);
        return (
          <a
            href={href}
            className={LINK}
            {...(external && { target: "_blank", rel: "noopener noreferrer" })}
          >
            {children}
          </a>
        );
      },
    },
  };
}

export function ArticleBody({ value, hasFaq }: { value: PortableTextBlock[]; hasFaq: boolean }) {
  const { body, headingIds } = linkArticleSections(value, hasFaq);
  return (
    <div className="mt-12 grid gap-6">
      <PortableText value={body} components={articleComponents(headingIds)} />
    </div>
  );
}
