import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Faq, ProcessStep, Profile, Project, Service } from "@prisma/client";
import { tenantHref } from "@/lib/tenants";
import { PageHero } from "../page-hero";
import { AreasSection } from "../areas-section";
import { ServicesBand } from "../services-band";
import { FaqSection, ProcessSection } from "../faq-process";
import { btnPrimary, btnSecondary } from "../primitives";

type Props = {
  username: string;
  profile: Profile | null;
  services: Service[];
  faqs: Faq[];
  steps: ProcessStep[];
  projects: Project[];
};

export function StudioServicesPage({ username, profile, services, faqs, steps, projects }: Props) {
  const priced = services.some((s) => s.priceFrom || s.priceFromUsd);
  let n = 0;

  return (
    <>
      <PageHero
        badge="Services"
        label={priced ? "Prices & timelines" : "What I offer"}
        lead="Ways I can"
        accent="help you ship."
        intro={
          <p>
            {priced ? "Starting prices and typical timelines for each service. " : ""}
            Add what you need to your brief and send it to me on WhatsApp or by email. I&apos;ll reply with a quote for your project.
          </p>
        }
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#brief" className={btnPrimary}>
            Build my brief <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
          </a>
          <Link href={tenantHref(username, "/projects")} className={btnSecondary}>
            See my work
          </Link>
        </div>
      </PageHero>

      <ServicesBand services={services} profile={profile} index={0} heading={false} />
      <ProcessSection steps={steps} index={steps.length ? ++n : 0} />
      <AreasSection username={username} profile={profile} projects={projects} index={profile?.serviceAreas.length ? ++n : 0} />
      <FaqSection
        faqs={faqs}
        index={faqs.length ? ++n : 0}
        username={username}
        ownerName={profile?.name ?? ""}
        phone={profile?.phone}
      />
    </>
  );
}
