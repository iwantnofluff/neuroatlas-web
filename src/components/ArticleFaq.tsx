"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";
import { FAQ_SECTION_ID } from "@/lib/articleSections";

/** An article's FAQ block as an accordion, first answer open. Closed
 *  answers stay in the server-rendered HTML (collapsed and inert), so the
 *  FAQPage structured data still matches content on the page. */
export function ArticleFaq({ faqs }: { faqs: { question: string; answer: string }[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const reduceMotion = useSafeReducedMotion();
  if (!faqs.length) return null;

  return (
    <section aria-labelledby={FAQ_SECTION_ID} className="mt-16 border-t border-navy/10 pt-12">
      <Reveal y={20}>
        <h2 id={FAQ_SECTION_ID} className="scroll-mt-28 text-balance font-serif font-normal uppercase tracking-normal text-2xl leading-tight text-navy lg:text-3xl">
          Frequently Asked Questions
        </h2>
      </Reveal>
      <Reveal y={16} className="mt-8 divide-y divide-navy/10 border-y border-navy/10">
        {faqs.map((faq, i) => {
          const isOpen = openIndex === i;
          const answerId = `article-faq-answer-${i}`;
          return (
            <div key={faq.question}>
              <h3>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  aria-controls={answerId}
                  className="group flex w-full items-center justify-between gap-6 py-6 text-left"
                >
                  <span className="text-pretty text-lg font-medium text-navy transition-colors group-hover:text-navy/70">
                    {faq.question}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      "size-5 shrink-0 text-gold-deep transition-transform duration-300",
                      isOpen && "rotate-180"
                    )}
                  />
                </button>
              </h3>
              <motion.div
                id={answerId}
                initial={false}
                animate={{ height: isOpen ? "auto" : 0 }}
                inert={!isOpen}
                transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <p className="pb-6 text-pretty text-base leading-relaxed text-ink/80">{faq.answer}</p>
              </motion.div>
            </div>
          );
        })}
      </Reveal>
    </section>
  );
}
