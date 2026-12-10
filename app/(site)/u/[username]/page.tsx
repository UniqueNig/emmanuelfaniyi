import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { personJsonLd, portfolioMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import {
  getProfile,
  getSkills,
  getFeaturedServices,
  getFeaturedProjects,
  getExperience,
  getServices,
  getProjects,
  getFaqs,
  getProcessSteps,
} from "@/lib/data/profile";
import { getUserByUsername } from "@/lib/data/user";
import { resolveDesign } from "@/lib/designs";
import { Hero } from "@/components/sections/hero";
import { AboutSummary } from "@/components/sections/about-summary";
import { ServicesSection } from "@/components/sections/services-section";
import { ProjectsSection } from "@/components/sections/projects-section";
import { ExperienceSection } from "@/components/sections/experience-section";
import { CtaSection } from "@/components/sections/cta-section";
import { ContactSection } from "@/components/sections/contact-section";
import { StudioHome } from "@/components/studio/studio-home";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  return portfolioMetadata(username, "home");
}

export default async function TenantHome({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const user = await getUserByUsername(username);
  if (!user) notFound();

  const profile = await getProfile(user.id);

  if (resolveDesign(profile?.design) === "studio") {
    const [skills, services, projects, experience, faqs, steps] = await Promise.all([
      getSkills(user.id),
      getServices(user.id),
      getProjects(user.id),
      getExperience(user.id),
      getFaqs(user.id),
      getProcessSteps(user.id),
    ]);
    return (
      <>
        <JsonLd data={personJsonLd(username, profile, skills)} />
        <StudioHome
          username={username}
          isVerified={user.emailVerified}
          profile={profile}
          skills={skills}
          services={services}
          projects={projects}
          experience={experience}
          faqs={faqs}
          steps={steps}
        />
      </>
    );
  }

  const [skills, services, projects, experience] = await Promise.all([
    getSkills(user.id),
    getFeaturedServices(user.id),
    getFeaturedProjects(user.id),
    getExperience(user.id),
  ]);

  return (
    <>
      <Hero profile={profile} username={username} />
      <AboutSummary profile={profile} skills={skills} username={username} />
      <ServicesSection services={services} username={username} />
      <ProjectsSection projects={projects} username={username} />
      <ExperienceSection items={experience} />
      <CtaSection username={username} />
      <ContactSection
        profile={profile}
        username={username}
        isVerified={user.emailVerified}
      />
    </>
  );
}
