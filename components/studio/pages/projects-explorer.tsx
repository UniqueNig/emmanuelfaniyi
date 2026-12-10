"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { NextProjectCard, ProjectCardBody, projectCardClass, type CardProject } from "../project-card";

/** Tag chips over a grid of Studio project cards; the grid ends with a "Your project, next." card. */
export function StudioProjectsExplorer({ projects, contactHref }: { projects: CardProject[]; contactHref: string }) {
  const [tag, setTag] = useState<string | null>(null);

  const tags = useMemo(() => {
    const count = new Map<string, number>();
    for (const p of projects) for (const t of p.tags) if (t.trim()) count.set(t.trim(), (count.get(t.trim()) ?? 0) + 1);
    return [...count.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [projects]);

  const shown = tag ? projects.filter((p) => p.tags.includes(tag)) : projects;

  return (
    <>
      {tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--muted)]">Type</span>
          <Chip label="Everything" count={projects.length} active={tag === null} onClick={() => setTag(null)} />
          {tags.map(([t, c]) => (
            <Chip key={t} label={t} count={c} active={tag === t} onClick={() => setTag(tag === t ? null : t)} />
          ))}
        </div>
      )}

      {/* Keyed on the filter so the cards replay their entrance. */}
      <div key={tag ?? "all"} className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((p, i) => (
          <motion.article
            key={p.slug}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, delay: (i % 3) * 0.07, ease: [0.16, 1, 0.3, 1] }}
            className={projectCardClass}
          >
            <ProjectCardBody p={p} index={projects.indexOf(p)} sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw" />
          </motion.article>
        ))}
        {!tag && <NextProjectCard number={projects.length + 1} contactHref={contactHref} />}
      </div>
    </>
  );
}

function Chip({ label, count, active, onClick }: { label: string; count: number; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium capitalize transition-colors",
        active
          ? "border-transparent bg-[color:var(--foreground)] text-[color:var(--background)]"
          : "border-[color:var(--border)] bg-[color:var(--surface)] text-[color:var(--foreground)] hover:border-brand-500/50"
      )}
    >
      {label}
      <span className={cn("font-mono text-[10px]", active ? "opacity-70" : "text-[color:var(--muted)]")}>{count}</span>
    </button>
  );
}
