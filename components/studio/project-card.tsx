import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";

export type CardProject = {
  slug: string;
  title: string;
  summary: string;
  role: string;
  year: number;
  coverImage: string;
  liveUrl: string | null;
  techStack: string[];
  tags: string[];
  href: string;
};

/** Outer classes for a project card; callers add sizing (and motion). */
export const projectCardClass =
  "group relative flex flex-col rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-3 transition-[transform,border-color,box-shadow] duration-500 hover:-translate-y-1.5 hover:border-brand-500/50 hover:shadow-[0_30px_60px_-30px_rgb(0_0_0/0.35)]";

/** Contents of a Studio project card: numbered header, cover, title, role, stack. */
export function ProjectCardBody({ p, index, sizes = "380px" }: { p: CardProject; index: number; sizes?: string }) {
  return (
    <>
      <div className="flex items-center justify-between px-2 pb-3 pt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[color:var(--muted)]">
        <span>No. {String(index + 1).padStart(2, "0")}</span>
        <span>{p.tags.slice(0, 2).join(" · ") || p.year}</span>
      </div>

      <Link
        href={p.href}
        draggable={false}
        tabIndex={-1}
        className="relative block aspect-[16/10] overflow-hidden rounded-2xl bg-[color:var(--background)]"
      >
        <Image
          src={p.coverImage}
          alt={`${p.title} preview`}
          fill
          sizes={sizes}
          draggable={false}
          className="object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
        />
        <span className="absolute bottom-3 right-3 inline-flex translate-y-2 items-center gap-1 rounded-full bg-band/85 px-3 py-1.5 text-[11px] font-semibold text-band-fg opacity-0 backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          Case study <ArrowUpRight size={12} />
        </span>
      </Link>

      <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-2xl font-bold leading-tight">
            <Link href={p.href} draggable={false} className="after:absolute after:inset-0 after:content-['']">
              {p.title}
            </Link>
          </h3>
          <span className="mt-1 font-mono text-[11px] text-[color:var(--muted)]">{p.year}</span>
        </div>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-accent-ink">{p.role}</p>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[color:var(--muted)]">{p.summary}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-5">
          <div className="flex min-w-0 flex-wrap gap-1.5">
            {p.techStack.slice(0, 3).map((t) => (
              <span key={t} className="rounded-full bg-[color:var(--background)] px-2.5 py-1 text-[11px] text-[color:var(--muted)]">
                {t}
              </span>
            ))}
          </div>
          {p.liveUrl && (
            <a
              href={p.liveUrl}
              target="_blank"
              rel="noreferrer noopener"
              draggable={false}
              aria-label={`Open ${p.title} live site`}
              className="relative z-10 inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-[color:var(--border)] transition-colors hover:border-brand-500 hover:bg-brand-500 hover:text-ink-950"
            >
              <ArrowUpRight size={15} />
            </a>
          )}
        </div>
      </div>
    </>
  );
}

/** Dashed "Your project, next." card that ends a list of projects. */
export function NextProjectCard({ number, contactHref, className }: { number: number; contactHref: string; className?: string }) {
  return (
    <article
      className={cn(
        "relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-3xl border border-dashed border-brand-500/50 bg-brand-500/5 p-7",
        className
      )}
    >
      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[color:var(--muted)]">
        No. {String(number).padStart(2, "0")}
      </span>
      <div>
        <p className="font-display text-4xl font-extrabold leading-[0.95] tracking-[-0.03em]">
          Your project,
          <br />
          <span className="text-accent-ink">next.</span>
        </p>
        <p className="mt-3 text-sm text-[color:var(--muted)]">There&apos;s room for one more. Tell me what you&apos;re building.</p>
      </div>
      <Link
        href={contactHref}
        draggable={false}
        className="group inline-flex w-fit items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-ink-950"
      >
        Start a project <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
      </Link>
    </article>
  );
}
