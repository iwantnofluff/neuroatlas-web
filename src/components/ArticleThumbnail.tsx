import Image from "next/image";
import { urlForImage } from "@/lib/sanity/image";
import type { Article } from "@/lib/journal-types";

const FALLBACK_DIMENSIONS = { width: 1600, height: 900 };
const HOVER_ZOOM =
  "transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]";

type ThumbnailProps = {
  article: Pick<Article, "image" | "imageDimensions" | "imageAlt" | "title">;
  maxWidth: number;
  sizes: string;
  priority?: boolean;
  rounded?: string;
};

/** The whole image at its own aspect ratio, for the article page. */
export function ArticleThumbnail({ article, maxWidth, sizes, priority = false, rounded = "rounded-2xl" }: ThumbnailProps) {
  const source = article.imageDimensions ?? FALLBACK_DIMENSIONS;
  const width = Math.min(source.width, maxWidth);
  const height = Math.round((width * source.height) / source.width);
  return (
    <div className={`overflow-hidden border border-navy/10 bg-navy/5 ${rounded}`}>
      <Image
        src={urlForImage(article.image).width(width).fit("max").url()}
        alt={article.imageAlt ?? article.title}
        width={width}
        height={height}
        priority={priority}
        sizes={sizes}
        className="block h-auto w-full"
      />
    </div>
  );
}

/** A uniform 16:9 card frame that still shows the whole image: images of
 *  another shape sit over a blurred copy of themselves instead of being
 *  cropped, so text baked into a thumbnail's edges stays readable. */
export function ArticleCardImage({ article, maxWidth, sizes, priority = false, rounded = "rounded-2xl" }: ThumbnailProps) {
  return (
    <div className={`relative aspect-video overflow-hidden border border-navy/10 bg-navy ${rounded}`}>
      <Image
        src={urlForImage(article.image).width(96).fit("max").url()}
        alt=""
        aria-hidden="true"
        fill
        sizes="96px"
        className="scale-110 object-cover opacity-70 blur-2xl"
      />
      <Image
        src={urlForImage(article.image).width(maxWidth).fit("max").url()}
        alt={article.imageAlt ?? article.title}
        fill
        priority={priority}
        sizes={sizes}
        className={`object-contain ${HOVER_ZOOM}`}
      />
    </div>
  );
}
