import Image from "next/image";
import { urlForImage } from "@/lib/sanity/image";
import type { Article } from "@/lib/journal-types";

const FALLBACK_DIMENSIONS = { width: 1600, height: 900 };

export function ArticleThumbnail({
  article,
  maxWidth,
  sizes,
  priority = false,
  hoverable = false,
  rounded = "rounded-2xl",
}: {
  article: Pick<Article, "image" | "imageDimensions" | "title">;
  maxWidth: number;
  sizes: string;
  priority?: boolean;
  hoverable?: boolean;
  rounded?: string;
}) {
  const source = article.imageDimensions ?? FALLBACK_DIMENSIONS;
  const width = Math.min(source.width, maxWidth);
  const height = Math.round((width * source.height) / source.width);
  return (
    <div className={`overflow-hidden border border-navy/10 bg-navy/5 ${rounded}`}>
      <Image
        src={urlForImage(article.image).width(width).fit("max").url()}
        alt={article.title}
        width={width}
        height={height}
        priority={priority}
        sizes={sizes}
        className={`block h-auto w-full ${hoverable ? "transition-[filter] duration-500 group-hover:brightness-110" : ""}`}
      />
    </div>
  );
}
