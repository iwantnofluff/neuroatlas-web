import { useDocumentOperation, type DocumentActionComponent, type DocumentActionProps } from "sanity";

type SluggedDocument = { slug?: { current?: string }; previousSlugs?: string[] };

/**
 * Wraps the publish action for articles: when the slug about to be published
 * differs from the live one, the live slug is appended to `previousSlugs`
 * first, so the site can redirect the old address to the new one.
 */
export function publishWithSlugHistory(publish: DocumentActionComponent): DocumentActionComponent {
  const PublishWithSlugHistory = (props: DocumentActionProps) => {
    const result = publish(props);
    const { patch } = useDocumentOperation(props.id, props.type);
    if (!result) return result;

    const live = (props.published as SluggedDocument | null)?.slug?.current;
    const draft = props.draft as SluggedDocument | null;
    const next = draft?.slug?.current;
    const recorded = draft?.previousSlugs ?? [];

    return {
      ...result,
      onHandle: () => {
        if (live && next && live !== next && !recorded.includes(live)) {
          patch.execute([
            { setIfMissing: { previousSlugs: [] } },
            { insert: { after: "previousSlugs[-1]", items: [live] } },
          ]);
        }
        result.onHandle?.();
      },
    };
  };
  PublishWithSlugHistory.action = publish.action;
  return PublishWithSlugHistory;
}
