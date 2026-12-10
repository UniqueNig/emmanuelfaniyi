"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { NextProjectCard, ProjectCardBody, projectCardClass, type CardProject } from "./project-card";

export type RailProject = CardProject;

/**
 * Horizontal, snap-scrolling project strip. Mouse users can drag it; touch
 * users swipe natively. Arrows and a progress bar track the position.
 */
export function ProjectRail({ projects, contactHref }: { projects: RailProject[]; contactHref: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 0);
    setAtStart(el.scrollLeft < 8);
    setAtEnd(el.scrollLeft > max - 8);
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  const scrollByCard = (dir: 1 | -1) => {
    const el = track.current;
    const card = el?.querySelector<HTMLElement>("[data-card]");
    if (!el || !card) return;
    el.scrollBy({ left: dir * (card.offsetWidth + 20), behavior: "smooth" });
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !track.current) return;
    drag.current = { x: e.clientX, left: track.current.scrollLeft, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const el = track.current;
    if (!d || !el) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 4) {
      d.moved = true;
      el.style.scrollSnapType = "none";
      el.style.cursor = "grabbing";
    }
    el.scrollLeft = d.left - dx;
  };
  const endDrag = () => {
    const el = track.current;
    if (el) {
      el.style.scrollSnapType = "";
      el.style.cursor = "";
    }
    // Leave `moved` readable for the click that follows a drag.
    setTimeout(() => (drag.current = null), 0);
  };
  // Swallow the click that ends a drag so cards don't open by accident.
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current?.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <div>
      <div
        ref={track}
        onScroll={update}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={onClickCapture}
        className="no-scrollbar flex cursor-grab snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-6 px-6 pb-6 pt-2 select-none md:scroll-px-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] md:px-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]"
      >
        {projects.map((p, i) => (
          <motion.article
            key={p.slug}
            data-card
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.7, delay: Math.min(i, 4) * 0.07, ease: [0.16, 1, 0.3, 1] }}
            className={cn(projectCardClass, "w-[82vw] max-w-[380px] shrink-0 snap-start")}
          >
            <ProjectCardBody p={p} index={i} />
          </motion.article>
        ))}

        <NextProjectCard
          number={projects.length + 1}
          contactHref={contactHref}
          className="w-[82vw] max-w-[380px] shrink-0 snap-start"
        />
      </div>

      <div className="mx-auto mt-4 flex max-w-6xl items-center gap-4 px-6">
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-[color:var(--border)]">
          <div
            className="h-full rounded-full bg-brand-500 transition-[width] duration-200"
            style={{ width: `${Math.max(8, progress * 100)}%` }}
          />
        </div>
        <div className="flex gap-2">
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => scrollByCard(dir)}
              disabled={dir === -1 ? atStart : atEnd}
              aria-label={dir === -1 ? "Previous projects" : "Next projects"}
              className={cn(
                "inline-flex size-11 items-center justify-center rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] transition-all hover:border-brand-500/60 disabled:opacity-35"
              )}
            >
              {dir === -1 ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
