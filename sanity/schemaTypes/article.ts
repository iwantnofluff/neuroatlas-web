import { defineArrayMember, defineField, defineType, type PortableTextPluginsProps } from "sanity";
import { CATEGORIES } from "../../src/lib/journal-types";

const SLUG_MAX_LENGTH = 80;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Turns a title into a URL slug: lowercase letters, digits and single
 *  hyphens only. Accents are dropped, "&" becomes "and", apostrophes vanish
 *  (isn't -> isnt), and it is cut at a word boundary under the max length. */
function slugifyTitle(title: string) {
  const slug = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['\u2018\u2019]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (slug.length <= SLUG_MAX_LENGTH) return slug;
  return slug.slice(0, SLUG_MAX_LENGTH).replace(/-[^-]*$/, "");
}

export function isScheduled(publishedAt?: string) {
  return Boolean(publishedAt) && new Date(publishedAt as string).getTime() > Date.now();
}

export function formatGoLive(publishedAt: string) {
  return new Date(publishedAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

const altTextField = defineField({
  name: "alt",
  title: "Alt text",
  description:
    "Describe what the image shows for people using screen readers and for search engines, e.g. \"Navy NeuroAtlas band on a wrist\". If the image carries words, include them. Leave out \"image of\".",
  type: "string",
  validation: (Rule) => Rule.required().max(150).warning("Add alt text so the image is accessible and readable by search engines"),
});

const linkAnnotation = {
  name: "link",
  title: "Link",
  type: "object",
  fields: [
    defineField({
      name: "href",
      title: "URL",
      description: "A site path such as /pricing, or a full https:// address.",
      type: "url",
      validation: (Rule) =>
        Rule.required().uri({ allowRelative: true, scheme: ["http", "https", "mailto", "tel"] }),
    }),
  ],
};

const tableMember = defineArrayMember({
  name: "table",
  title: "Table",
  type: "object",
  fields: [
    defineField({ name: "headerRows", title: "Header rows", type: "number", hidden: true }),
    defineField({
      name: "rows",
      title: "Rows",
      type: "array",
      of: [
        defineArrayMember({
          name: "row",
          title: "Row",
          type: "object",
          fields: [
            defineField({
              name: "cells",
              title: "Cells",
              type: "array",
              of: [
                defineArrayMember({
                  name: "cell",
                  title: "Cell",
                  type: "object",
                  fields: [
                    defineField({
                      name: "value",
                      title: "Content",
                      type: "array",
                      of: [
                        defineArrayMember({
                          type: "block",
                          styles: [{ title: "Normal", value: "normal" }],
                          lists: [
                            { title: "Bullet", value: "bullet" },
                            { title: "Numbered", value: "number" },
                          ],
                          marks: { annotations: [linkAnnotation] },
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
  preview: {
    select: { rows: "rows" },
    prepare: ({ rows }: { rows?: unknown[] }) => ({ title: "Table", subtitle: `${rows?.length ?? 0} rows` }),
  },
});

function withTableEditing(props: PortableTextPluginsProps) {
  return props.renderDefault({ ...props, plugins: { ...props.plugins, table: { enabled: true } } });
}

export const article = defineType({
  name: "article",
  title: "Article",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "media", title: "Media" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      group: "content",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      description:
        "The article's address: neuroatlas.in/journal/category/your-slug. Lowercase words joined by hyphens, no dates. If you change it after publishing, the old address redirects here automatically.",
      options: { source: "title", maxLength: SLUG_MAX_LENGTH, slugify: slugifyTitle },
      group: "content",
      validation: (Rule) =>
        Rule.required().custom((value: { current?: string } | undefined) => {
          const slug = value?.current ?? "";
          if (!slug) return true;
          if (!SLUG_PATTERN.test(slug)) return "Use lowercase letters, numbers and single hyphens only, e.g. what-is-neuroatlas";
          if (/\b(19|20)\d{2}\b/.test(slug.replace(/-/g, " "))) return "Leave dates out of the address so it stays valid over time";
          if (slug.length > SLUG_MAX_LENGTH) return `Keep it under ${SLUG_MAX_LENGTH} characters`;
          return true;
        }),
    }),
    defineField({
      name: "previousSlugs",
      title: "Previous slugs",
      description:
        "Old addresses that redirect to this article. Filled in automatically when you publish a changed slug; add one by hand only for a link that still points at an old address.",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      group: "seo",
    }),
    defineField({
      name: "author",
      title: "Author",
      type: "reference",
      to: [{ type: "author" }],
      group: "content",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      description: "Part of the article's address. Changing it after publishing redirects the old address automatically.",
      options: { list: [...CATEGORIES] },
      group: "content",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "mainImage",
      title: "Main Image",
      type: "image",
      options: { hotspot: true },
      fields: [altTextField],
      group: "media",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "excerpt",
      title: "Excerpt",
      type: "text",
      rows: 3,
      group: "content",
      validation: (Rule) => Rule.max(200),
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "array",
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Normal", value: "normal" },
            { title: "Heading 2", value: "h2" },
            { title: "Heading 3", value: "h3" },
            { title: "Heading 4", value: "h4" },
            { title: "Quote", value: "blockquote" },
          ],
          marks: { annotations: [linkAnnotation] },
        }),
        defineArrayMember({ type: "image", options: { hotspot: true }, fields: [altTextField] }),
        tableMember,
      ],
      components: { portableText: { plugins: withTableEditing } },
      group: "content",
    }),
    defineField({
      name: "faqs",
      title: "FAQs",
      description:
        "Optional. Shown under the article and marked up for search engines as an FAQ. Each answer should stand on its own.",
      type: "array",
      group: "content",
      validation: (Rule) => Rule.max(10),
      of: [
        defineArrayMember({
          type: "object",
          name: "faq",
          title: "Question",
          fields: [
            defineField({ name: "question", title: "Question", type: "string", validation: (Rule) => Rule.required() }),
            defineField({ name: "answer", title: "Answer", type: "text", rows: 3, validation: (Rule) => Rule.required() }),
          ],
          preview: { select: { title: "question", subtitle: "answer" } },
        }),
      ],
    }),
    defineField({
      name: "publishedAt",
      title: "Published At",
      description:
        "When the article goes live. Pick a future date and time, then publish, to schedule it: it stays hidden on the site until then and appears within a minute of that time.",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      group: "content",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "seo",
      group: "seo",
    }),
  ],
  preview: {
    select: { title: "title", category: "category", publishedAt: "publishedAt", media: "mainImage" },
    prepare: ({ title, category, publishedAt, media }) => ({
      title,
      media,
      subtitle: isScheduled(publishedAt) ? `${category} · Scheduled for ${formatGoLive(publishedAt)}` : category,
    }),
  },
});
