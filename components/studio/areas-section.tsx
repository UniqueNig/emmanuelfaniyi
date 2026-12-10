import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { Profile, Project } from "@prisma/client";
import { Reveal } from "@/components/ui/reveal";
import { whatsappLink } from "@/lib/phone";
import { areaList, projectIn } from "@/lib/places";
import { isBuilder } from "@/lib/studio";
import { tenantHref } from "@/lib/tenants";
import { Eyebrow, SectionTitle } from "./primitives";

type Props = {
  username: string;
  profile: Profile | null;
  projects: Project[];
  index: number;
};

/**
 * "Web developer in Lagos & Abeokuta": says in plain text which cities the
 * owner serves, so people (and search engines) looking for someone local can
 * tell. Hidden until Profile.serviceAreas is set.
 */
export function AreasSection({ username, profile, projects, index }: Props) {
  const areas = (profile?.serviceAreas ?? []).map((a) => a.trim()).filter(Boolean);
  if (!areas.length) return null;
  const builder = isBuilder(profile?.title);
  const trade = builder ? "web developer" : (profile?.title ?? "").toLowerCase();

  return (
    <section className="mx-auto max-w-6xl px-6 py-20 md:py-28">
      <Reveal className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-end">
        <div>
          <Eyebrow index={index}>Where I work</Eyebrow>
          <SectionTitle
            className="mt-6"
            lead={builder ? "Web developer in" : "Working in"}
            accent={`${areaList(areas)}.`}
          />
        </div>
        <p className="max-w-md text-base leading-relaxed text-[color:var(--muted)]">
          Looking for a {trade} in {areaList(areas, "or")}?
          {builder ? " I build websites, online stores and web apps for businesses, churches and events." : ""} We plan
          everything on a call or WhatsApp, so clients in other cities and abroad are welcome too.
        </p>
      </Reveal>

      <ul className="mt-12 grid gap-4 sm:grid-cols-2">
        {areas.map((area) => {
          const local = projectIn(area, projects);
          const wa = profile?.phone
            ? whatsappLink(profile.phone, `Hi ${profile.name.split(/\s+/)[0]}, I'm in ${area} and I'd like to talk about a project.`)
            : null;
          return (
            <li
              key={area}
              className="flex flex-col rounded-[2rem] border border-[color:var(--border)] bg-[color:var(--surface)] p-7 sm:p-8"
            >
              <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-500/15 text-accent-ink">
                <MapPin size={19} />
              </span>
              <h3 className="mt-6 text-3xl font-extrabold">{area}</h3>
              <p className="mt-2 text-base leading-relaxed text-[color:var(--muted)]">
                {local ? (
                  <>
                    Local work:{" "}
                    <Link
                      href={tenantHref(username, `/projects/${local.slug}`)}
                      className="font-semibold text-[color:var(--foreground)] underline decoration-brand-500 decoration-2 underline-offset-4 hover:text-accent-ink"
                    >
                      {local.title}
                    </Link>
                    .
                  </>
                ) : (
                  `Open to freelance projects, contracts and full-time roles in ${area}.`
                )}
              </p>
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group mt-6 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-accent-ink"
                >
                  Start a project in {area}
                  <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
