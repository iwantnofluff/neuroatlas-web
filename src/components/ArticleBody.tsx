import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { PortableText, type PortableTextComponents } from "next-sanity";
import { Reveal } from "@/components/Reveal";
import { siteUrl } from "@/lib/nav";
import { linkArticleSections } from "@/lib/articleSections";
import type { ArticleBodyImage, ArticleBodyNode, ArticleTable } from "@/lib/journal-types";
import { urlForImage } from "@/lib/sanity/image";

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
    marks: { link: linkMark },
    types: {
      table: ({ value, index }) => revealed(index, <ArticleTableView table={value} />),
      image: ({ value, index }) => revealed(index, <ArticleBodyImageView image={value} />),
    },
  };
}

const linkMark: NonNullable<PortableTextComponents["marks"]>[string] = ({ children, value }) => {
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
};

const cellComponents: PortableTextComponents = {
  block: { normal: ({ children }) => <p>{children}</p> },
  list: {
    bullet: ({ children }) => <ul className="list-disc space-y-1 pl-5 marker:text-gold-deep">{children}</ul>,
    number: ({ children }) => <ol className="list-decimal space-y-1 pl-5 marker:text-gold-deep">{children}</ol>,
  },
  marks: { link: linkMark },
};

const BODY_IMAGE_MAX_WIDTH = 1696;

function ArticleBodyImageView({ image }: { image: ArticleBodyImage }) {
  if (!image.asset) return null;
  const source = image.dimensions ?? { width: 1600, height: 900 };
  const width = Math.min(source.width, BODY_IMAGE_MAX_WIDTH);
  const height = Math.round((width * source.height) / source.width);
  return (
    <figure className="my-4 overflow-hidden rounded-2xl border border-navy/10 bg-navy/5">
      <Image
        src={urlForImage(image).width(width).fit("max").url()}
        alt={image.alt?.trim() ?? ""}
        width={width}
        height={height}
        sizes="(min-width: 896px) 848px, calc(100vw - 48px)"
        className="block h-auto w-full"
      />
    </figure>
  );
}

function ArticleTableView({ table }: { table: ArticleTable }) {
  const rows = table.rows ?? [];
  const headerRows = Math.min(table.headerRows ?? 0, rows.length);
  const renderRow = (row: (typeof rows)[number], header: boolean) => (
    <tr key={row._key} className={header ? "" : "border-t border-navy/10"}>
      {(row.cells ?? []).map((cell) => {
        const content = <div className="grid gap-2"><PortableText value={cell.value ?? []} components={cellComponents} /></div>;
        return header ? (
          <th key={cell._key} scope="col" className="px-5 py-4 text-left align-bottom text-xs font-normal tracking-[0.15em] text-gold-deep uppercase">
            {content}
          </th>
        ) : (
          <td key={cell._key} className="px-5 py-4 align-top">{content}</td>
        );
      })}
    </tr>
  );
  return (
    <div className="my-4 overflow-x-auto rounded-2xl border border-navy/10 bg-white/50 backdrop-blur-sm">
      <table className="w-full min-w-[32rem] border-collapse text-base leading-relaxed text-ink/80">
        {headerRows > 0 && (
          <thead className="border-b border-gold-deep/30 bg-navy/[0.03]">
            {rows.slice(0, headerRows).map((row) => renderRow(row, true))}
          </thead>
        )}
        <tbody>{rows.slice(headerRows).map((row) => renderRow(row, false))}</tbody>
      </table>
    </div>
  );
}

export function ArticleBody({ value, hasFaq }: { value: ArticleBodyNode[]; hasFaq: boolean }) {
  const { body, headingIds } = linkArticleSections(value, hasFaq);
  return (
    <div className="mt-12 grid grid-cols-1 gap-6">
      <PortableText value={body} components={articleComponents(headingIds)} />
    </div>
  );
}
