import type { Metadata } from "next";
import { getProjects } from "@/lib/data/profile";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { ProjectCard } from "@/components/cards/project-card";
import { CtaSection } from "@/components/sections/cta-section";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Selected projects by Emmanuel Faniyi — case studies, live demos, and source code.",
};

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <>
      <section className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        <Reveal>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-brand-500">
            Selected work
          </span>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight md:text-6xl">
            Projects, in <span className="text-brand-500">detail</span>.
          </h1>
          <p className="mt-6 max-w-xl text-base text-[color:var(--muted)] md:text-lg">
            Each one started as a problem worth solving. Click through for the
            full story — the role I played, the stack I used, and what I
            learned.
          </p>
        </Reveal>

        <Stagger className="mt-16 grid gap-6 md:grid-cols-2">
          {projects.map((p) => (
            <StaggerItem key={p.id}>
              <ProjectCard project={p} className="h-full" />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <CtaSection />
    </>
  );
}
