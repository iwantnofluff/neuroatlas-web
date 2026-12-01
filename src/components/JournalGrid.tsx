"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";
import { CATEGORIES, type Article, type ArticleCategory } from "@/lib/journal-types";
import { urlForImage } from "@/lib/sanity/image";

type Filter = "All" | ArticleCategory;

const FILTERS: Filter[] = ["All", ...CATEGORIES];

function gridVariants(reduceMotion: boolean): Variants {
  return {
    hidden: {},
    visible: { transition: { staggerChildren: reduceMotion ? 0 : 0.08 } },
  };
}

function cardVariants(reduceMotion: boolean): Variants {
  return {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduceMotion ? 0 : 0.5, ease: [0.16, 1, 0.3, 1] },
    },
  };
}

export function JournalGrid({ articles }: { articles: Article[] }) {
  const [active, setActive] = useState<Filter>("All");
  const reduceMotion = useSafeReducedMotion();
  const filtered = active === "All" ? articles : articles.filter((a) => a.category === active);

  return (
    <div>
      <div
        className="flex gap-2 overflow-x-auto px-6 pb-2 [&::-webkit-scrollbar]:hidden lg:justify-center lg:overflow-visible lg:px-0"
        style={{ scrollbarWidth: "none" }}
      >
        {FILTERS.map((filter) => (
          <motion.button
            key={filter}
            type="button"
            onClick={() => setActive(filter)}
            whileHover={{ scale: reduceMotion ? 1 : 1.05 }}
            whileTap={{ scale: reduceMotion ? 1 : 0.96 }}
            className={cn(
              "relative shrink-0 whitespace-nowrap rounded-full px-5 py-2.5 text-sm transition-colors duration-300",
              active === filter ? "text-navy" : "text-mist hover:text-navy"
            )}
          >
            {filter}
            {active === filter && (
              <motion.span
                layoutId="journal-filter-pill"
                transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 -z-10 rounded-full border border-gold/30 bg-gradient-to-b from-cream to-gold/40"
              />
            )}
          </motion.button>
        ))}
      </div>

      <motion.div
        key={active}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        variants={gridVariants(reduceMotion)}
        className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
      >
        {filtered.map((article) => (
          <motion.div key={article.slug} variants={cardVariants(reduceMotion)}>
            <a href={`/journal/${article.slug}`} className="tap-press group block rounded-2xl">
              <div className="relative aspect-video overflow-hidden rounded-2xl border border-navy/10 bg-navy/5">
                <Image
                  src={urlForImage(article.image).width(800).height(450).fit("crop").url()}
                  alt={article.title}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                />
              </div>
              <p className="mt-4 text-xs tracking-[0.15em] text-gold-deep uppercase">
                {article.category}
              </p>
              <h3 className="mt-2 text-balance font-serif font-normal uppercase tracking-normal text-xl text-navy transition-transform duration-300 group-hover:-translate-y-0.5">
                {article.title}
              </h3>
              {article.standfirst && (
                <p className="mt-2 text-pretty text-sm text-mist">{article.standfirst}</p>
              )}
            </a>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
