import Image from "next/image";

export function ArticleHeroImage({ src, alt, width, height }: { src: string; alt: string; width: number; height: number }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-navy/10 bg-navy/5">
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority
        sizes="(min-width: 896px) 848px, calc(100vw - 48px)"
        className="block h-auto w-full"
      />
    </div>
  );
}
