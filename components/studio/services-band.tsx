import type { Profile, Service } from "@prisma/client";
import { Reveal } from "@/components/ui/reveal";
import { Eyebrow, SectionTitle } from "./primitives";
import { NetworkCanvas } from "./network-canvas";
import { ServicesQuote } from "./services-quote";

/** Dark rounded panel: services with prices, plus the brief builder. */
export function ServicesBand({
  services,
  profile,
  index,
  heading = true,
}: {
  services: Service[];
  profile: Profile | null;
  index: number;
  /** False on the services page, whose page header already titles it. */
  heading?: boolean;
}) {
  if (services.length === 0) return null;
  const priced = services.some((s) => s.priceFrom);

  return (
    <section id="services" className="scroll-mt-24 px-3 py-10 sm:px-5">
      <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-band-border bg-band px-6 py-16 text-band-fg sm:rounded-[2.5rem] sm:px-10 md:py-24 lg:px-16">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -inset-12 bg-band-grid opacity-50 animate-grid-drift" />
          <NetworkCanvas className="absolute inset-0 opacity-60" />
          <div
            className="absolute inset-0"
            style={{ background: "radial-gradient(800px 500px at 0% 0%, color-mix(in oklab, var(--color-brand-500) 18%, transparent), transparent 70%)" }}
          />
        </div>

        {heading && (
        <Reveal>
          <Eyebrow index={index} tone="band">Services</Eyebrow>
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <SectionTitle tone="band" lead="Services," accent={priced ? "priced up front." : "built end to end."} />
            <p className="max-w-md text-sm leading-relaxed text-band-muted lg:justify-self-end">
              {priced ? "Starting prices and typical timelines. " : ""}
              Add what you need to your brief and send it over. I&apos;ll reply with a quote for your project.
            </p>
          </div>
        </Reveal>
        )}

        <Reveal delay={0.1} className={heading ? "mt-12" : undefined}>
          <ServicesQuote
            services={services.map((s) => ({
              id: s.id,
              title: s.title,
              description: s.description,
              priceFrom: s.priceFrom,
              priceFromUsd: s.priceFromUsd,
              timeline: s.timeline,
              features: s.features,
            }))}
            ownerName={profile?.name ?? ""}
            phone={profile?.phone}
            email={profile?.email}
          />
        </Reveal>
      </div>
    </section>
  );
}
