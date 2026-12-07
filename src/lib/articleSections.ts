import type { PortableTextBlock } from "next-sanity";
import { isTextBlock, type ArticleBodyNode } from "@/lib/journal-types";

export const FAQ_SECTION_ID = "article-faq";

const TOC_HEADING = /^(table of contents|contents|in this article)$/i;
const HEADING_STYLES = new Set(["h2", "h3", "h4"]);
const MIN_WORD_OVERLAP = 0.5;

type Section = { id: string; text: string };

function blockText(block: PortableTextBlock) {
  return block.children.map((child) => (typeof child.text === "string" ? child.text : "")).join("");
}

function isListItem(node: ArticleBodyNode) {
  return isTextBlock(node) && Boolean(node.listItem);
}

function words(text: string) {
  return new Set(text.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean));
}

function wordOverlap(a: string, b: string) {
  const left = words(a);
  const right = words(b);
  const shared = [...left].filter((word) => right.has(word)).length;
  return shared / new Set([...left, ...right]).size;
}

function slugify(text: string) {
  return text
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Gives every H2–H4 an id and turns an authored table of contents (a list
 * under a "Table of contents" heading) into in-page links. Items map to the
 * H2 sections that follow, plus the FAQ block, by position when the counts
 * match and by word overlap otherwise, so the list's wording can differ
 * from the headings'. Items that already carry a link are left alone.
 */
export function linkArticleSections(body: ArticleBodyNode[], hasFaq: boolean) {
  const headingIds = new Map<string, string>();
  const used = new Set<string>([FAQ_SECTION_ID]);
  for (const block of body) {
    if (!isTextBlock(block) || !HEADING_STYLES.has(block.style ?? "")) continue;
    const base = slugify(blockText(block)) || "section";
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    headingIds.set(block._key ?? "", id);
  }

  const tocIndex = body.findIndex((block) => isTextBlock(block) && HEADING_STYLES.has(block.style ?? "") && TOC_HEADING.test(blockText(block).trim()));
  if (tocIndex === -1) return { body, headingIds };

  let end = tocIndex + 1;
  while (end < body.length && isListItem(body[end])) end++;
  const items = body.slice(tocIndex + 1, end).filter(isTextBlock);

  const sections: Section[] = body
    .slice(end)
    .filter(isTextBlock)
    .filter((block) => block.style === "h2")
    .map((block) => ({ id: headingIds.get(block._key ?? "") ?? "", text: blockText(block) }));
  if (hasFaq) sections.push({ id: FAQ_SECTION_ID, text: "FAQ frequently asked questions" });

  const byPosition = items.length === sections.length;
  const linked = items.map((item, index) => {
    if (item.markDefs?.some((def) => def._type === "link")) return item;
    const text = blockText(item);
    const target = byPosition
      ? sections[index]
      : sections
          .map((section) => ({ section, score: wordOverlap(text, section.text) }))
          .filter(({ score }) => score >= MIN_WORD_OVERLAP)
          .sort((a, b) => b.score - a.score)[0]?.section;
    if (!target?.id) return item;
    const key = `toc-${index}`;
    return {
      ...item,
      markDefs: [...(item.markDefs ?? []), { _type: "link", _key: key, href: `#${target.id}` }],
      children: item.children.map((child) =>
        child._type === "span" ? { ...child, marks: [...((child.marks as string[] | undefined) ?? []), key] } : child,
      ),
    };
  });

  return { body: [...body.slice(0, tocIndex + 1), ...linked, ...body.slice(end)], headingIds };
}
