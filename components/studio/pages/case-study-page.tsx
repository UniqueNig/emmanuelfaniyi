import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Project } from "@prisma/client";
import { Reveal } from "@/components/ui/reveal";
import { GithubIcon } from "@/components/icons/brand";
import { tenantHref } from "@/lib/tenants";
import { cn } from "@/lib/cn";
import { HeroIn } from "../hero-in";
import { Eyebrow, SectionTitle, btnPrimary, btnSecondary } from "../primitives";

const host = (url: string | null) => {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
};

/** Screenshot in a minimal browser window, so covers read as live sites. */
function BrowserFrame({ src, alt, url, priority, className }: { src: string; alt: string; url: string | null; priority?: boolean; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-band-border bg-band-2 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.7)]", className)}>
      <div className="flex items-center gap-3 border-b border-band-border px-4 py-2.5">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="mx-auto max-w-[60%] truncate rounded-full bg-band px-3 py-1 font-mono text-[10px] text-band-muted">
          {url ?? alt}
        </span>
        <span className="w-[42px]" />
      </div>
      <div className="relative aspect-[16/10] bg-band">
        <Image src={src} alt={alt} fill sizes="(max-width: 1280px) 100vw, 1180px" className="object-cover object-top" preload={priority} />
      </div>
    </div>
  );
}

export function StudioCaseStudyPage({ username, project, all }: { username: string; project: Project; all: Project[] }) {
  const idx = all.findIndex((p) => p.slug === project.slug);
  const number = String((idx >= 0 ? idx : 0) + 1).padStart(2, "0");
  const next = all.length > 1 ? all[(idx + 1) % all.length] : null;
  const site = host(project.liveUrl);

  const facts = [
    { label: "Role", value: project.role },
    { label: "Year", value: String(project.year) },
    ...(project.tags.length ? [{ label: "Type", value: project.tags.slice(0, 2).join(" · ") }] : []),
    ...(site ? [{ label: "Live at", value: site }] : []),
  ];

  return (
    <article>
      {/* Header */}
      <section className="relative isolate overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-dots [mask-image:radial-gradient(ellipse_70%_70%_at_30%_20%,#000,transparent)]" />
        </div>
        <div className="mx-auto max-w-6xl px-6 pb-12 pt-10 md:pt-16">
          <HeroIn>
            <Link
              href={tenantHref(username, "/projects")}
              className="group inline-flex items-center gap-2 text-sm font-medium text-[color:var(--muted)] hover:text-[color:var(--foreground)]"
            >
              <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-0.5" /> All work
            </Link>
          </HeroIn>

          <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_340px] lg:items-end">
            <div className="min-w-0">
              <HeroIn delay={0.05}>
                <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[color:var(--muted)]">
                  <span>No. {number}</span>
                  {project.tags.slice(0, 2).map((t) => (
                    <span key={t} className="rounded-full bg-brand-500/15 px-2 py-0.5 text-accent-ink">
                      {t}
                    </span>
                  ))}
                  <span>· {project.year}</span>
                </p>
              </HeroIn>
              <HeroIn delay={0.1} solid>
                <h1 className="mt-5 text-[2.7rem] font-extrabold leading-[0.95] sm:text-6xl lg:text-7xl">{project.title}</h1>
              </HeroIn>
              <HeroIn delay={0.16}>
                <p className="mt-5 text-lg font-semibold sm:text-xl">{project.role}</p>
                <p className="mt-2 max-w-2xl text-base leading-relaxed text-[color:var(--muted)] sm:text-lg">{project.summary}</p>
              </HeroIn>
            </div>

            <HeroIn delay={0.22}>
              <aside className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-5 shadow-[0_30px_60px_-40px_rgb(0_0_0/0.35)]">
                <div className="flex items-center justify-between border-b border-dashed border-[color:var(--border)] pb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--muted)]">
                  <span>Project file</span>
                  <span>No. {number}</span>
                </div>
                <dl className="py-3 font-mono text-xs">
                  {facts.map((f) => (
                    <div key={f.label} className="flex items-baseline justify-between gap-4 py-1.5">
                      <dt className="whitespace-nowrap uppercase tracking-[0.14em] text-[color:var(--muted)]">{f.label}</dt>
                      <dd className="truncate text-right text-[color:var(--foreground)]">{f.value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="flex flex-col gap-2 border-t border-dashed border-[color:var(--border)] pt-4">
                  {project.liveUrl && (
                    <a href={project.liveUrl} target="_blank" rel="noreferrer noopener" className={cn(btnPrimary, "w-full")}>
                      Visit live site <ArrowUpRight size={15} className="transition-transform group-hover:rotate-45" />
                    </a>
                  )}
                  {project.repoUrl && (
                    <a href={project.repoUrl} target="_blank" rel="noreferrer noopener" className={cn(btnSecondary, "w-full")}>
                      <GithubIcon size={14} /> View code
                    </a>
                  )}
                </div>
              </aside>
            </HeroIn>
          </div>
        </div>
      </section>

      {/* Cover, framed on a dark accent panel */}
      <section className="px-3 sm:px-5">
        <HeroIn delay={0.2}>
          <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-band-border bg-band px-4 py-6 sm:rounded-[2.5rem] sm:px-10 sm:py-12 lg:px-16 lg:py-16">
            <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
              <div className="absolute -inset-12 bg-band-grid opacity-50 animate-grid-drift" />
              <div
                className="absolute inset-0"
                style={{ background: "radial-gradient(900px 500px at 50% 110%, color-mix(in oklab, var(--color-brand-500) 30%, transparent), transparent 70%)" }}
              />
            </div>
            <BrowserFrame src={project.coverImage} alt={project.title} url={site} priority className="mx-auto max-w-5xl" />
          </div>
        </HeroIn>
      </section>

      {/* Overview */}
      <section className="py-20 md:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <Eyebrow index={1}>Overview</Eyebrow>
            <SectionTitle className="mt-6" lead="The brief," accent="and the build." />
          </Reveal>
          <Reveal delay={0.08}>
            <p className="text-lg leading-relaxed text-[color:var(--foreground)] sm:text-xl sm:leading-relaxed">{project.description}</p>
            {project.techStack.length > 0 && (
              <div className="mt-10">
                <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--muted)]">Built with</p>
                <div className="flex flex-wrap gap-2">
                  {project.techStack.map((t) => (
                    <span key={t} className="rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-3.5 py-1.5 text-sm">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* Gallery */}
      {project.gallery.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 pb-20 md:pb-28">
          <Reveal>
            <Eyebrow index={2}>Gallery</Eyebrow>
            <SectionTitle className="mt-6" lead="Inside" accent="the build." />
          </Reveal>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {project.gallery.map((url, i) => (
              <Reveal key={url} delay={(i % 2) * 0.06}>
                <BrowserFrame src={url} alt={`${project.title} screenshot ${i + 1}`} url={site} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Next case study */}
      {next && next.slug !== project.slug && (
        <section className="px-3 pb-16 sm:px-5 md:pb-24">
          <Link
            href={tenantHref(username, `/projects/${next.slug}`)}
            className="group relative isolate mx-auto flex max-w-7xl items-center justify-between gap-8 overflow-hidden rounded-[2rem] border border-band-border bg-band px-6 py-10 text-band-fg sm:rounded-[2.5rem] sm:px-10 md:py-14 lg:px-16"
          >
            <div aria-hidden className="absolute inset-0 -z-10 bg-band-grid opacity-40" />
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-band-muted">Next case study</p>
              <p className="mt-3 font-display text-4xl font-extrabold leading-[0.95] tracking-[-0.03em] transition-colors group-hover:text-brand-400 sm:text-6xl">
                {next.title}
              </p>
              <p className="mt-3 line-clamp-1 max-w-xl text-sm text-band-muted">{next.summary}</p>
            </div>
            <div className="hidden shrink-0 items-center gap-6 md:flex">
              <div className="relative aspect-[16/10] w-56 overflow-hidden rounded-xl border border-band-border transition-transform duration-500 group-hover:-rotate-2 group-hover:scale-105">
                <Image src={next.coverImage} alt="" fill sizes="224px" className="object-cover object-top" />
              </div>
              <span className="inline-flex size-14 items-center justify-center rounded-full bg-brand-500 text-ink-950 transition-transform group-hover:translate-x-1">
                <ArrowRight size={20} />
              </span>
            </div>
          </Link>
        </section>
      )}
    </article>
  );
}
