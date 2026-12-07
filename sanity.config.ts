import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { presentationTool, defineLocations } from "sanity/presentation";
import { schemaTypes } from "./sanity/schemaTypes";
import { neuroAtlasTheme } from "./sanity/theme";
import { publishWithSlugHistory } from "./sanity/actions/publishWithSlugHistory";
import { ScheduledBadge } from "./sanity/badges/scheduledBadge";
import { structure } from "./sanity/structure";
import { articlePath } from "./src/lib/journal-types";

const projectId =
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "placeholder-project-id";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
/** The embedded Studio previews the site it is served from. Next.js only
 *  inlines NEXT_PUBLIC_ variables into browser code, so the env fallback
 *  covers the standalone `sanity dev` Studio alone. */
const previewOrigin =
  typeof window !== "undefined"
    ? window.location.origin
    : process.env.SANITY_STUDIO_PREVIEW_ORIGIN || "http://localhost:3000";

export default defineConfig({
  name: "neuroatlas-journal",
  title: "NeuroAtlas Journal",
  basePath: "/studio",
  projectId,
  dataset,
  schema: { types: schemaTypes },
  plugins: [
    structureTool({ structure }),
    visionTool(),
    presentationTool({
      previewUrl: {
        initial: previewOrigin,
        previewMode: { enable: "/api/draft-mode/enable" },
      },
      resolve: {
        locations: {
          article: defineLocations({
            select: { title: "title", slug: "slug.current", category: "category" },
            resolve: (doc) => ({
              locations: [
                {
                  title: doc?.title || "Untitled",
                  href: doc?.slug && doc?.category ? articlePath({ slug: doc.slug, category: doc.category }) : "/journal",
                },
                { title: "Journal index", href: "/journal" },
              ],
            }),
          }),
        },
      },
    }),
  ],
  document: {
    actions: (prev, context) =>
      context.schemaType === "article"
        ? prev.map((action) => (action.action === "publish" ? publishWithSlugHistory(action) : action))
        : prev,
    badges: (prev, context) => (context.schemaType === "article" ? [ScheduledBadge, ...prev] : prev),
  },
  theme: neuroAtlasTheme,
});
