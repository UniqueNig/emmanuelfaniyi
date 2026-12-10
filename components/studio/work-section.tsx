import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Project } from "@prisma/client";
import { Reveal } from "@/components/ui/reveal";
import { tenantHref } from "@/lib/tenants";
import { Eyebrow, SectionTitle } from "./primitives";
import { ProjectRail } from "./project-rail";

export function WorkSection({ projects, username, index }: { projects: Project[]; username: string; index: number }) {
  if (projects.length === 0) return null;
  return (
    <section id="work" className="scroll-mt-24 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal className="grid gap-6 md:grid-cols-[1.5fr_1fr] md:items-end">
          <div>
            <Eyebrow index={index}>Selected work</Eyebrow>
            <SectionTitle className="mt-6" lead="Built, shipped," accent="and in use." />
          </div>
          <div className="md:justify-self-end">
            <p className="max-w-sm text-sm leading-relaxed text-[color:var(--muted)]">
              Client sites, products and platforms. Each one has a case study: the brief, what I built and the stack.
            </p>
            <Link
              href={tenantHref(username, "/projects")}
              className="group mt-4 inline-flex items-center gap-2 border-b border-[color:var(--foreground)] pb-0.5 text-sm font-semibold hover:border-brand-500 hover:text-accent-ink"
            >
              All {projects.length} projects
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Reveal>
      </div>

      <div className="mt-12">
        <ProjectRail
          contactHref={tenantHref(username, "/contact")}
          projects={projects.map((p) => ({
            slug: p.slug,
            title: p.title,
            summary: p.summary,
            role: p.role,
            year: p.year,
            coverImage: p.coverImage,
            liveUrl: p.liveUrl,
            techStack: p.techStack,
            tags: p.tags,
            href: tenantHref(username, `/projects/${p.slug}`),
          }))}
        />
      </div>
    </section>
  );
}
