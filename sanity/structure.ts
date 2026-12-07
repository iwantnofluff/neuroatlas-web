import type { StructureResolver } from "sanity/structure";

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      S.listItem()
        .title("Articles")
        .child(
          S.list()
            .title("Articles")
            .items([
              S.listItem()
                .title("All articles")
                .child(S.documentTypeList("article").title("All articles").defaultOrdering([{ field: "publishedAt", direction: "desc" }])),
              S.listItem()
                .title("Scheduled")
                .child(
                  S.documentList()
                    .title("Scheduled")
                    .schemaType("article")
                    .filter('_type == "article" && publishedAt > now()')
                    .defaultOrdering([{ field: "publishedAt", direction: "asc" }]),
                ),
              S.listItem()
                .title("Live")
                .child(
                  S.documentList()
                    .title("Live")
                    .schemaType("article")
                    .filter('_type == "article" && publishedAt <= now()')
                    .defaultOrdering([{ field: "publishedAt", direction: "desc" }]),
                ),
            ]),
        ),
      ...S.documentTypeListItems().filter((item) => item.getId() !== "article"),
    ]);
