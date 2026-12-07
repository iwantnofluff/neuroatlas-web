import type { DocumentBadgeComponent } from "sanity";
import { formatGoLive, isScheduled } from "../schemaTypes/article";

export const ScheduledBadge: DocumentBadgeComponent = ({ published, draft }) => {
  const publishedAt = (draft?.publishedAt ?? published?.publishedAt) as string | undefined;
  if (!publishedAt || !isScheduled(publishedAt)) return null;
  return {
    label: "Scheduled",
    title: `Goes live on the site ${formatGoLive(publishedAt)}`,
    color: "warning",
  };
};
