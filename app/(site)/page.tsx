import {
  getProfile,
  getSkills,
  getFeaturedServices,
  getFeaturedProjects,
  getExperience,
} from "@/lib/data/profile";
import { Hero } from "@/components/sections/hero";
import { AboutSummary } from "@/components/sections/about-summary";
import { ServicesSection } from "@/components/sections/services-section";
import { ProjectsSection } from "@/components/sections/projects-section";
import { ExperienceSection } from "@/components/sections/experience-section";
import { CtaSection } from "@/components/sections/cta-section";
import { ContactSection } from "@/components/sections/contact-section";

export default async function HomePage() {
  const [profile, skills, services, projects, experience] = await Promise.all([
    getProfile(),
    getSkills(),
    getFeaturedServices(),
    getFeaturedProjects(),
    getExperience(),
  ]);

  return (
    <>
      <Hero profile={profile} />
      <AboutSummary profile={profile} skills={skills} />
      <ServicesSection services={services} />
      <ProjectsSection projects={projects} />
      <ExperienceSection items={experience} />
      <CtaSection />
      <ContactSection profile={profile} />
    </>
  );
}
