import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Small mono label above a section title: "02 · Services". */
export function Eyebrow({
  index,
  badge,
  children,
  tone = "light",
  className,
}: {
  index?: number;
  /** Short label in a dark pill, in place of the number (page headers). */
  badge?: string;
  children: ReactNode;
  /** "band" for use on the dark contrast sections. */
  tone?: "light" | "band";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-1 py-1 pr-3 font-mono text-[10px] font-medium uppercase tracking-[0.18em]",
        tone === "band"
          ? "border-band-border bg-band-2 text-band-muted"
          : "border-[color:var(--border)] bg-[color:var(--surface)] text-[color:var(--muted)]",
        className
      )}
    >
      {index != null && (
        <span className="rounded-full bg-brand-500 px-2 py-0.5 text-[10px] font-semibold tracking-normal text-ink-950">
          {String(index).padStart(2, "0")}
        </span>
      )}
      {badge != null && (
        <span className="rounded-full bg-[color:var(--foreground)] px-2.5 py-0.5 text-[10px] font-semibold text-[color:var(--background)]">{badge}</span>
      )}
      {index == null && badge == null && <span className="ml-2 size-1.5 rounded-full bg-brand-500" />}
      {children}
    </span>
  );
}

/** Two-line display title; the second line takes the accent colour. */
export function SectionTitle({
  lead,
  accent,
  as: Tag = "h2",
  tone = "light",
  className,
}: {
  lead: ReactNode;
  accent?: ReactNode;
  as?: "h1" | "h2";
  tone?: "light" | "band";
  className?: string;
}) {
  return (
    <Tag
      className={cn(
        "text-[2.6rem] font-extrabold leading-[0.95] sm:text-6xl lg:text-7xl",
        tone === "band" ? "text-band-fg" : "text-[color:var(--foreground)]",
        className
      )}
    >
      {lead}
      {accent && (
        <>
          <br />
          <span className={tone === "band" ? "text-brand-400" : "text-accent-ink"}>{accent}</span>
        </>
      )}
    </Tag>
  );
}

export const btnPrimary =
  "group inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-semibold text-ink-950 shadow-[0_10px_34px_-12px_var(--color-brand-500)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_40px_-10px_var(--color-brand-500)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--background)]";

export const btnSecondary =
  "group inline-flex items-center justify-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-6 py-3 text-sm font-semibold text-[color:var(--foreground)] transition-[transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-brand-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";

export const btnBand =
  "group inline-flex items-center justify-center gap-2 rounded-full border border-band-border bg-band-2 px-6 py-3 text-sm font-semibold text-band-fg transition-[transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-brand-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";
