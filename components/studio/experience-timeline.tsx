"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { cn } from "@/lib/cn";

export type TimelineItem = {
  id: string;
  role: string;
  company: string;
  location: string | null;
  range: string;
  current: boolean;
  bullets: string[];
};

/** Vertical timeline whose line fills in as you scroll past it. */
export function ExperienceTimeline({ items }: { items: TimelineItem[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <ol ref={ref} className="relative flex flex-col gap-6">
      <span aria-hidden className="absolute bottom-2 left-[11px] top-2 w-0.5 bg-[color:var(--border)]" />
      <motion.span
        aria-hidden
        style={{ scaleY: fill }}
        className="absolute bottom-2 left-[11px] top-2 w-0.5 origin-top bg-brand-500"
      />
      {items.map((e, i) => (
        <motion.li
          key={e.id}
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="relative pl-12"
        >
          <span
            aria-hidden
            className={cn(
              "absolute left-0 top-6 flex size-6 items-center justify-center rounded-full border-2 bg-[color:var(--background)]",
              e.current ? "border-brand-500" : "border-[color:var(--border)]"
            )}
          >
            <span className={cn("size-2 rounded-full", e.current ? "animate-pulse bg-brand-500" : "bg-[color:var(--muted)]/50")} />
          </span>
          <article className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-6 transition-colors hover:border-brand-500/40">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[color:var(--muted)]">{e.range}</span>
              {e.current && (
                <span className="rounded-full bg-brand-500/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-accent-ink">
                  Now
                </span>
              )}
            </div>
            <h3 className="mt-2 text-2xl font-bold leading-tight">{e.role}</h3>
            <p className="mt-0.5 text-sm text-[color:var(--muted)]">
              {e.company}
              {e.location ? ` · ${e.location}` : ""}
            </p>
            {e.bullets.length > 0 && (
              <ul className="mt-4 flex flex-col gap-2">
                {e.bullets.map((b, j) => (
                  <li key={j} className="flex gap-3 text-sm leading-relaxed text-[color:var(--muted)]">
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-500" />
                    {b}
                  </li>
                ))}
              </ul>
            )}
          </article>
        </motion.li>
      ))}
    </ol>
  );
}
