"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { NavGroup } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";

const CLOSE_DELAY_MS = 160;

export function NavDropdown({
  group,
  scrolled,
  triggerClassName,
}: {
  group: NavGroup;
  scrolled: boolean;
  triggerClassName: string;
}) {
  const [open, setOpen] = useState(false);
  const [openedForPath, setOpenedForPath] = useState<string | null>(null);
  const pathname = usePathname();
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduceMotion = useSafeReducedMotion();
  const isOpen = open && openedForPath === pathname;
  const isCurrent = group.children.some((child) => pathname === child.href || pathname.startsWith(`${child.href}/`));

  function show() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenedForPath(pathname);
    setOpen(true);
  }

  function hideSoon() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), CLOSE_DELAY_MS);
  }

  useEffect(() => {
    if (!isOpen) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      rootRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  useEffect(() => () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  return (
    <div
      ref={rootRef}
      className="relative"
      onPointerEnter={(event) => event.pointerType === "mouse" && show()}
      onPointerLeave={(event) => event.pointerType === "mouse" && hideSoon()}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => (isOpen ? setOpen(false) : show())}
        className={cn(triggerClassName, "inline-flex items-center gap-1", isCurrent && (scrolled ? "text-gold-deep" : "text-gold"))}
      >
        {group.label}
        <ChevronDown
          aria-hidden="true"
          className={cn("size-3.5 transition-transform duration-300", isOpen && "rotate-180")}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id={menuId}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-4"
          >
            <ul className="min-w-48 origin-top rounded-2xl border border-gold-deep/20 bg-cream/[0.96] p-2 shadow-[0_18px_40px_-18px_color-mix(in_oklab,var(--color-navy)_45%,transparent)] backdrop-blur-xl">
              {group.children.map((child) => {
                const current = pathname === child.href || pathname.startsWith(`${child.href}/`);
                return (
                  <li key={child.href}>
                    <Link
                      href={child.href}
                      aria-current={current ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "block whitespace-nowrap rounded-xl px-4 py-2.5 text-sm transition-colors duration-200",
                        "hover:bg-navy/5 hover:text-gold-deep focus-visible:bg-navy/5 focus-visible:text-gold-deep focus-visible:outline-none",
                        current ? "text-gold-deep" : "text-ink/80"
                      )}
                    >
                      {child.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
