import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Download } from "lucide-react";
import type { Certification, Education, Experience, Profile, Skill } from "@prisma/client";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { forceDownloadUrl } from "@/lib/download-url";
import { tenantHref } from "@/lib/tenants";
import { cn } from "@/lib/cn";
import { firstYear, iconOnDark, isBuilder, profileSocials, shortLocation, yearsWorked, zoneFor } from "@/lib/studio";
import { PageHero } from "../page-hero";
import { IdBadge } from "../id-badge";
import { badgeProps } from "../about-section";
import { CountUp } from "../count-up";
import { LocalTime } from "../local-time";
import { ExperienceSection } from "../experience-section";
import { Eyebrow, SectionTitle, btnPrimary, btnSecondary } from "../primitives";

type Props = {
  username: string;
  profile: Profile | null;
  skills: Skill[];
  experience: Experience[];
  education: Education[];
  certifications: Certification[];
  projectCount: number;
};

export async function StudioAboutPage({ username, profile, skills, experience, education, certifications, projectCount }: Props) {
  const since = firstYear(experience);
  const years = yearsWorked(experience);
  const badge = await badgeProps(profile, username, since);
  const first = badge.name.split(/\s+/)[0];
  const zone = zoneFor(profile?.location);
  const place = shortLocation(profile?.location);
  const socials = profileSocials(profile);

  const stats = [
    ...(years > 0 ? [{ value: `${years}+`, label: "Years building for the web" }] : []),
    ...(projectCount > 0 ? [{ value: String(projectCount), label: "Case studies on this site" }] : []),
    ...(skills.length > 0 ? [{ value: String(skills.length), label: "Tools & frameworks in my stack" }] : []),
  ];

  // Sections below the header, numbered in order.
  let n = 0;
  const next = () => ++n;

  return (
    <>
      <PageHero
        badge="About"
        label={badge.title}
        lead={`Hi, I'm ${first}.`}
        accent={isBuilder(badge.title) ? "I build for the web." : "Here's my story."}
        intro={
          <>
            {profile?.tagline && <p className="text-lg font-medium text-[color:var(--foreground)] sm:text-xl">{profile.tagline}</p>}
            {profile?.bio && <p className={profile?.tagline ? "mt-4" : undefined}>{profile.bio}</p>}
          </>
        }
        aside={<IdBadge {...badge} />}
        asideLeft
      >
        <div className="mt-8 flex flex-wrap gap-3">
          {profile?.resumeUrl && (
            <a href={forceDownloadUrl(profile.resumeUrl, `${badge.name.replace(/\s+/g, "_")}_CV`)} download className={btnPrimary}>
              <Download size={15} className="transition-transform group-hover:translate-y-0.5" /> Download CV
            </a>
          )}
          <Link href={tenantHref(username, "/contact")} className={btnSecondary}>
            Start a project <ArrowUpRight size={15} className="transition-transform group-hover:rotate-45" />
          </Link>
        </div>
        {socials.length > 0 && (
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--muted)]">Find me elsewhere</span>
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer noopener"
                className="border-b border-[color:var(--border)] text-sm font-semibold transition-colors hover:border-brand-500 hover:text-accent-ink"
              >
                {s.label}
              </a>
            ))}
          </div>
        )}
      </PageHero>

      {/* Stat tiles */}
      {(stats.length > 0 || zone) && (
        <section className="mx-auto max-w-6xl px-6 pb-16 md:pb-24">
          <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" gap={0.06}>
            {stats.map((s) => (
              <StaggerItem key={s.label} className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-6">
                <p className="font-display text-5xl font-extrabold tracking-[-0.04em] text-accent-ink sm:text-6xl">
                  <CountUp value={s.value} />
                </p>
                <p className="mt-2 text-sm text-[color:var(--muted)]">{s.label}</p>
              </StaggerItem>
            ))}
            {zone && (
              <StaggerItem className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-6">
                <p className="font-display text-5xl font-extrabold tracking-[-0.04em] text-accent-ink sm:text-6xl">
                  <LocalTime timeZone={zone.zone} />
                </p>
                <p className="mt-2 text-sm text-[color:var(--muted)]">
                  My time in {place ?? "my city"} ({zone.label})
                </p>
              </StaggerItem>
            )}
          </Stagger>
        </section>
      )}

      {/* Stack, on a dark panel */}
      {skills.length > 0 && (
        <section className="px-3 py-6 sm:px-5">
          <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-band-border bg-band px-6 py-16 text-band-fg sm:rounded-[2.5rem] sm:px-10 md:py-24 lg:px-16">
            <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
              <div className="absolute -inset-12 bg-band-grid opacity-50 animate-grid-drift" />
              <div
                className="absolute inset-0"
                style={{ background: "radial-gradient(700px 420px at 100% 0%, color-mix(in oklab, var(--color-brand-500) 18%, transparent), transparent 70%)" }}
              />
            </div>
            <Reveal className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
              <div>
                <Eyebrow index={next()} tone="band">Stack</Eyebrow>
                <SectionTitle className="mt-6" tone="band" lead="Tools I" accent="build with." />
              </div>
              <p className="max-w-md text-sm leading-relaxed text-band-muted lg:justify-self-end">
                The languages, frameworks and services I use to take a project from the first screen to a live, fast site.
              </p>
            </Reveal>
            <Stagger className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" gap={0.03}>
              {skills.map((s) => (
                <StaggerItem
                  key={s.id}
                  className="group flex flex-col items-center justify-center gap-3 rounded-2xl border border-band-border bg-band-2/80 px-3 py-6 transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-brand-500/50"
                >
                  {s.iconUrl ? (
                    <Image
                      src={iconOnDark(s.iconUrl).src}
                      alt=""
                      width={36}
                      height={36}
                      unoptimized
                      className={cn("size-9 transition-transform group-hover:scale-110", iconOnDark(s.iconUrl).invert && "invert")}
                    />
                  ) : (
                    <span className="flex size-9 items-center justify-center rounded-full bg-brand-500/15 font-display font-bold text-brand-400">
                      {s.name[0]}
                    </span>
                  )}
                  <span className="text-center text-sm text-band-fg">{s.name}</span>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      <ExperienceSection items={experience} index={experience.length ? next() : 0} />

      {(education.length > 0 || certifications.length > 0) && (
        <section className="border-t border-[color:var(--border)] py-20 md:py-28">
          <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
            <Reveal className="lg:sticky lg:top-28 lg:self-start">
              <Eyebrow index={next()}>Education</Eyebrow>
              <SectionTitle className="mt-6" lead="Where I" accent="learned the craft." />
            </Reveal>
            <div className="flex flex-col gap-4">
              {education.map((e) => (
                <Reveal key={e.id}>
                  <article className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-6">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[color:var(--muted)]">{e.range}</p>
                    <h3 className="mt-2 text-xl font-bold">{e.school}</h3>
                    <p className="mt-1 text-sm text-[color:var(--foreground)]">{e.degree}</p>
                    {e.location && <p className="mt-1 text-xs text-[color:var(--muted)]">{e.location}</p>}
                    {e.description && <p className="mt-3 text-sm leading-relaxed text-[color:var(--muted)]">{e.description}</p>}
                  </article>
                </Reveal>
              ))}

              {certifications.length > 0 && (
                <Reveal>
                  <p className="mb-3 mt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--muted)]">Certifications</p>
                  <ul className="overflow-hidden rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)]">
                    {certifications.map((c) => (
                      <li key={c.id} className="flex items-center justify-between gap-4 border-b border-[color:var(--border)] px-6 py-4 last:border-0">
                        <div className="min-w-0">
                          <p className="font-semibold">{c.name}</p>
                          <p className="text-xs text-[color:var(--muted)]">
                            {c.issuer} · {c.year}
                          </p>
                        </div>
                        {c.credentialUrl && (
                          <a
                            href={c.credentialUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            aria-label={`View ${c.name} credential`}
                            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-[color:var(--border)] transition-colors hover:border-brand-500 hover:bg-brand-500 hover:text-ink-950"
                          >
                            <ArrowUpRight size={15} />
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              )}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
