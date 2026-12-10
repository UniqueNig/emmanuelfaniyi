import Link from "next/link";
import QRCode from "qrcode";
import { ArrowRight } from "lucide-react";
import type { Profile, Skill } from "@prisma/client";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { SkillBadge } from "@/components/ui/skill-badge";
import { tenantHref } from "@/lib/tenants";
import { initials, isBuilder, shortLocation } from "@/lib/studio";
import { Eyebrow, SectionTitle } from "./primitives";
import { IdBadge } from "./id-badge";
import { CountUp } from "./count-up";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

type Props = {
  profile: Profile | null;
  skills: Skill[];
  username: string;
  index: number;
  years: number;
  since: number | null;
  projectCount: number;
};

/** Props for the ID badge: details rows and a QR code of the portfolio URL. */
export async function badgeProps(profile: Profile | null, username: string, since: number | null) {
  const name = profile?.name?.trim() || username;
  const title = profile?.title?.trim() || "Developer";
  const portfolioUrl = new URL(tenantHref(username, ""), siteUrl).toString();
  const qrSvg = await QRCode.toString(portfolioUrl, {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
    color: { dark: "#0a0a0b", light: "#ffffff" },
  }).catch(() => null);

  const rows = [
    ...(profile?.location ? [{ label: "Based", value: shortLocation(profile.location)! }] : []),
    ...(since ? [{ label: "Building since", value: String(since) }] : []),
    { label: "ID", value: `${initials(name)}-${since ?? new Date().getFullYear()}` },
  ];

  return {
    name,
    title,
    avatarUrl: profile?.avatarUrl,
    rows,
    qrSvg,
    qrCaption: `Scan for ${portfolioUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}`,
  };
}

/** Draggable ID badge beside the bio, count-up stats and the stack. */
export async function AboutSection({ profile, skills, username, index, years, since, projectCount }: Props) {
  const badge = await badgeProps(profile, username, since);
  const { title } = badge;

  const stats = [
    ...(years > 0 ? [{ value: `${years}+`, label: "Years building for the web" }] : []),
    ...(projectCount > 0 ? [{ value: String(projectCount), label: "Case studies on this site" }] : []),
    ...(skills.length > 0 ? [{ value: String(skills.length), label: "Tools & frameworks in my stack" }] : []),
  ];

  return (
    <section id="about" className="scroll-mt-24 py-20 md:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-[360px_1fr] lg:gap-20">
        <Reveal className="order-2 lg:order-1">
          <IdBadge {...badge} />
        </Reveal>

        <div className="order-1 flex flex-col justify-center lg:order-2">
          <Reveal>
            <Eyebrow index={index}>About</Eyebrow>
            {isBuilder(title) ? (
              <SectionTitle className="mt-6" lead="From the database" accent="to the last pixel." />
            ) : (
              <SectionTitle className="mt-6" lead="The person" accent="behind the work." />
            )}
            <p className="mt-7 max-w-2xl text-base leading-relaxed text-[color:var(--muted)] sm:text-lg">
              {profile?.bio ?? "Bio coming soon."}
            </p>
          </Reveal>

          {stats.length > 0 && (
            <Reveal delay={0.08}>
              <dl className="mt-10 grid grid-cols-1 overflow-hidden rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] sm:grid-cols-3">
                {stats.map((s) => (
                  <div key={s.label} className="flex flex-col-reverse border-b border-[color:var(--border)] p-5 last:border-0 sm:border-b-0 sm:border-r">
                    <dt className="mt-1 text-xs text-[color:var(--muted)]">{s.label}</dt>
                    <dd className="font-display text-5xl font-extrabold tracking-[-0.04em] text-accent-ink">
                      <CountUp value={s.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          )}

          {skills.length > 0 && (
            <div className="mt-10">
              <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--muted)]">Stack</p>
              <Stagger className="flex flex-wrap gap-2" gap={0.03}>
                {skills.map((s) => (
                  <StaggerItem key={s.id}>
                    <SkillBadge name={s.name} iconUrl={s.iconUrl} />
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          )}

          <Reveal className="mt-10">
            <Link
              href={tenantHref(username, "/about")}
              className="group inline-flex items-center gap-2 border-b border-[color:var(--foreground)] pb-0.5 text-sm font-semibold hover:border-brand-500 hover:text-accent-ink"
            >
              More about me
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
