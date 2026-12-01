import { notFound, permanentRedirect } from "next/navigation";
import { articlePath, categoryFromSlug, getArticleByPreviousSlug, getArticleBySlug } from "@/lib/journal";

/** /journal/{category} opens the journal on that category's tab. Any other
 *  single segment is an article's old flat address (or an earlier slug),
 *  which redirects permanently to the article's current URL. */
export default async function JournalSegmentPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: segment } = await params;
  if (categoryFromSlug(segment)) permanentRedirect(`/journal?category=${segment}`);

  const article = (await getArticleBySlug(segment)) ?? (await getArticleByPreviousSlug(segment));
  if (article) permanentRedirect(articlePath(article));
  notFound();
}
