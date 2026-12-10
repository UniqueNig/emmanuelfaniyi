import type { Project } from "@prisma/client";
import { tenantHref } from "@/lib/tenants";
import { PageHero } from "../page-hero";
import { StudioProjectsExplorer } from "./projects-explorer";

export function StudioProjectsPage({ username, projects }: { username: string; projects: Project[] }) {
  return (
    <>
      <PageHero
        badge={String(projects.length)}
        label="Projects shipped"
        lead="Built, shipped"
        accent="and in use."
        intro={
          <p>
            Client sites, products and platforms. Each one has a case study: the brief, what I built and the stack I used.
          </p>
        }
      />
      <section className="mx-auto max-w-6xl px-6 pb-24 md:pb-32">
        <StudioProjectsExplorer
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
      </section>
    </>
  );
}
