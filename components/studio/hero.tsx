import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import type { Profile, Project } from "@prisma/client";
import { tenantHref } from "@/lib/tenants";
import { forceDownloadUrl } from "@/lib/download-url";
import { isBuilder, shortLocation, type stackLines } from "@/lib/studio";
import { BuildConsole } from "./build-console";
import { HeroIn } from "./hero-in";
import { btnPrimary, btnSecondary } from "./primitives";

type Props = {
  profile: Profile | null;
  username: string;
  projects: Pick<Project, "slug" | "title">[];
  consoleLines: ReturnType<typeof stackLines>;
};

/** Splits a sentence so its last two words can take the accent colour. */
function splitAccent(text: string): [string, string] {
  const words = text.trim().split(/\s+/);
  if (words.length < 4) return [text, ""];
  return [words.slice(0, -2).join(" "), words.slice(-2).join(" ")];
}

export function StudioHero({ profile, username, projects, consoleLines }: Props) {
  const name = profile?.name?.trim() || username;
  const title = profile?.title?.trim() || "Developer";
  const tagline = profile?.tagline?.trim() || "Building digital products with intention.";
  const place = profile?.location?.trim();
  const areas = (profile?.serviceAreas ?? []).join(", ");
  const [lead, accent] = splitAccent(tagline);

  const cvHref = profile?.resumeUrl
    ? forceDownloadUrl(
        profile.resumeUrl,
        [name, profile.title, "CV"].map((s) => s?.trim()).filter(Boolean).join(" ").replace(/\s+/g, "_")
      )
    : tenantHref(username, "/cv");

  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-dots [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,#000,transparent)]" />
        <div
          className="absolute -right-40 -top-40 size-[640px] rounded-full opacity-60"
          style={{ background: "radial-gradient(circle, color-mix(in oklab, var(--color-brand-500) 35%, transparent), color-mix(in oklab, var(--color-brand-500) 12%, transparent) 38%, transparent 70%)" }}
        />
      </div>

      <div className="mx-auto grid max-w-6xl gap-14 px-6 pb-20 pt-14 md:pt-24 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-12 lg:pb-28">
        <div>
          <HeroIn delay={0}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-band px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-band-fg">
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-400 opacity-75" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-brand-400" />
                </span>
                Open to work
              </span>
              <span className="rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[color:var(--muted)]">
                {title}
              </span>
              {place && (
                <span className="rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[color:var(--muted)]">
                  {shortLocation(place)}
                </span>
              )}
            </div>
          </HeroIn>

          <HeroIn delay={0.08} solid>
            <h1 className="mt-7 text-[2.6rem] font-extrabold leading-[0.98] sm:text-6xl lg:text-[4.4rem]">
              <span className="sr-only">
                {name}, {title}.{" "}
              </span>
              {/* Words never break internally (e.g. "end-to-end."); spaces sit
                  between the spans so lines can still wrap there. */}
              {[...lead.split(" "), ...(accent ? accent.split(" ") : [])].map((w, i, all) => {
                const isAccent = Boolean(accent) && i >= all.length - accent.split(" ").length;
                return (
                  <Fragment key={i}>
                    <span className={isAccent ? "whitespace-nowrap text-accent-ink" : "whitespace-nowrap"}>{w}</span>
                    {i < all.length - 1 ? " " : null}
                  </Fragment>
                );
              })}
            </h1>
          </HeroIn>

          <HeroIn delay={0.16}>
            <div className="mt-7 flex max-w-xl items-center gap-4">
              {profile?.avatarUrl && (
                <span className="relative size-14 shrink-0 overflow-hidden rounded-full border-2 border-[color:var(--surface)] shadow-md ring-2 ring-brand-500/40">
                  <Image src={profile.avatarUrl} alt="" fill sizes="56px" className="object-cover" preload />
                </span>
              )}
              <p className="text-base leading-relaxed text-[color:var(--muted)] sm:text-lg">
                I&apos;m <strong className="font-semibold text-[color:var(--foreground)]">{name}</strong>, a{" "}
                {title.toLowerCase()}
                {place ? ` based in ${place.split(",")[0]}, ${place.split(",").at(-1)?.trim()}` : ""}.
                {isBuilder(title)
                  ? ` I design, build and ship complete web products${areas ? ` for clients in ${areas} and beyond` : ", from the database to the last pixel"}. I'm also open to full-time and contract roles.`
                  : " Have a look around, then let's talk about your project."}
              </p>
            </div>
          </HeroIn>

          <HeroIn delay={0.24}>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href={tenantHref(username, "/projects")} className={btnPrimary}>
                View my work
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link href={tenantHref(username, "/contact")} className={btnSecondary}>
                Get in touch
              </Link>
              <a
                href={cvHref}
                download
                className="group inline-flex items-center gap-2 px-2 py-3 text-sm font-semibold text-[color:var(--muted)] transition-colors hover:text-accent-ink"
              >
                <Download size={15} className="transition-transform group-hover:translate-y-0.5" />
                Download CV
              </a>
            </div>
          </HeroIn>

          {projects.length > 0 && (
            <HeroIn delay={0.32}>
              <div className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[color:var(--muted)]">
                  Recently shipped
                </span>
                {projects.slice(0, 3).map((p) => (
                  <Link
                    key={p.slug}
                    href={tenantHref(username, `/projects/${p.slug}`)}
                    className="rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-3 py-1 font-medium transition-colors hover:border-brand-500/60 hover:text-accent-ink"
                  >
                    {p.title}
                  </Link>
                ))}
              </div>
            </HeroIn>
          )}
        </div>

        <HeroIn delay={0.2} y={36} className={consoleLines.length < 3 ? "hidden" : undefined}>
          <BuildConsole command='ship --for "your next project"' lines={consoleLines} />
          <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-[color:var(--muted)]">
            ↑ my everyday stack, built live
          </p>
        </HeroIn>
      </div>
    </section>
  );
}
