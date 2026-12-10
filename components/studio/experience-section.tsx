import type { Experience } from "@prisma/client";
import { Reveal } from "@/components/ui/reveal";
import { Eyebrow, SectionTitle } from "./primitives";
import { ExperienceTimeline } from "./experience-timeline";

const fmt = (d: Date) => new Date(d).toLocaleDateString("en-US", { month: "short", year: "numeric" });

export function ExperienceSection({ items, index }: { items: Experience[]; index: number }) {
  if (items.length === 0) return null;
  return (
    <section id="experience" className="scroll-mt-24 py-20 md:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow index={index}>Experience</Eyebrow>
          <SectionTitle className="mt-6" lead="Where I've" accent="done the work." />
        </Reveal>
        <ExperienceTimeline
          items={items.map((e) => ({
            id: e.id,
            role: e.role,
            company: e.company,
            location: e.location,
            range: `${fmt(e.startDate)} — ${e.endDate ? fmt(e.endDate) : "Present"}`,
            current: !e.endDate,
            bullets: e.bullets,
          }))}
        />
      </div>
    </section>
  );
}
