import type { Experience, Faq, ProcessStep, Profile, Project, Service, Skill } from "@prisma/client";
import { firstYear, stackLines, yearsWorked } from "@/lib/studio";
import { StudioHero } from "./hero";
import { MarqueeBand } from "./marquee-band";
import { AboutSection } from "./about-section";
import { ServicesBand } from "./services-band";
import { WorkSection } from "./work-section";
import { ProcessSection, FaqSection } from "./faq-process";
import { ExperienceSection } from "./experience-section";
import { ContactSection } from "./contact-section";

type Props = {
  username: string;
  isVerified: boolean;
  profile: Profile | null;
  skills: Skill[];
  services: Service[];
  projects: Project[];
  experience: Experience[];
  faqs: Faq[];
  steps: ProcessStep[];
};

/** The Studio design's home page. Sections without content are skipped and the rest renumbered. */
export function StudioHome({ username, isVerified, profile, skills, services, projects, experience, faqs, steps }: Props) {
  const years = yearsWorked(experience);
  const summary = [
    projects.length ? `${projects.length} case studies` : null,
    years ? `${years}+ yrs` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const lines = stackLines(skills, summary || "ready when you are");

  // Number only the sections that will render.
  const order = [
    "about",
    services.length ? "services" : null,
    projects.length ? "work" : null,
    steps.length ? "process" : null,
    experience.length ? "experience" : null,
    faqs.length ? "faq" : null,
    "contact",
  ].filter(Boolean) as string[];
  const n = (key: string) => order.indexOf(key) + 1;

  return (
    <>
      <StudioHero
        profile={profile}
        username={username}
        projects={projects.filter((p) => p.featured)}
        consoleLines={lines}
      />
      <MarqueeBand services={services.map((s) => s.title)} skills={skills.map((s) => s.name)} />
      <AboutSection
        profile={profile}
        skills={skills}
        username={username}
        index={n("about")}
        years={years}
        since={firstYear(experience)}
        projectCount={projects.length}
      />
      <ServicesBand services={services} profile={profile} index={n("services")} />
      <WorkSection projects={projects} username={username} index={n("work")} />
      <ProcessSection steps={steps} index={n("process")} />
      <ExperienceSection items={experience} index={n("experience")} />
      <FaqSection
        faqs={faqs}
        index={n("faq")}
        username={username}
        ownerName={profile?.name ?? ""}
        phone={profile?.phone}
      />
      <ContactSection profile={profile} username={username} isVerified={isVerified} index={n("contact")} />
    </>
  );
}
