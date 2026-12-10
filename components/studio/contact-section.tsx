import { Mail, MapPin } from "lucide-react";
import type { Profile } from "@prisma/client";
import { Reveal } from "@/components/ui/reveal";
import { ContactForm } from "@/components/contact/contact-form";
import { UnverifiedOwnerNotice } from "@/components/contact/unverified-notice";
import { PhoneLinks } from "@/components/contact/phone-links";
import { Eyebrow, SectionTitle } from "./primitives";

/** Home-page contact block: direct details beside the message form. */
export function ContactSection({
  profile,
  username,
  isVerified,
  index,
  heading = true,
  socials = [],
}: {
  profile: Profile | null;
  username: string;
  isVerified: boolean;
  index: number;
  /** False on the contact page, whose page header already titles it. */
  heading?: boolean;
  socials?: { label: string; href: string }[];
}) {
  return (
    <section id="contact" className={heading ? "scroll-mt-24 pb-24 pt-10 md:pb-32" : "pb-20 md:pb-28"}>
      <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <Reveal>
          {heading && (
            <>
              <Eyebrow index={index}>Contact</Eyebrow>
              <SectionTitle className="mt-6" lead="Let's talk" accent="about your project." />
              <p className="mt-6 max-w-md text-base leading-relaxed text-[color:var(--muted)]">
                Open to freelance projects, contracts and full-time roles. Send a message, or reach me directly.
              </p>
            </>
          )}
          {!heading && (
            <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--muted)]">Reach me directly</p>
          )}
          <div className={heading ? "mt-8 flex flex-col gap-3 text-sm" : "flex flex-col gap-3 text-sm"}>
            {profile?.email && (
              <a
                href={`mailto:${profile.email}`}
                className="group inline-flex items-center gap-3 text-[color:var(--foreground)] hover:text-accent-ink"
              >
                <span className="inline-flex size-9 items-center justify-center rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] transition-colors group-hover:border-brand-500/40">
                  <Mail size={14} />
                </span>
                {profile.email}
              </a>
            )}
            <PhoneLinks phone={profile?.phone} ownerName={profile?.name} className="text-[color:var(--foreground)]" />
            {profile?.location && (
              <p className="inline-flex items-center gap-3 text-[color:var(--muted)]">
                <span className="inline-flex size-9 items-center justify-center rounded-full border border-[color:var(--border)] bg-[color:var(--surface)]">
                  <MapPin size={14} />
                </span>
                {profile.location}
              </p>
            )}
          </div>
          {socials.length > 0 && (
            <div className="mt-10">
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--muted)]">Find me elsewhere</p>
              <div className="flex flex-wrap gap-2">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-2 text-sm font-medium transition-colors hover:border-brand-500/60 hover:text-accent-ink"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
          )}
        </Reveal>

        <Reveal delay={0.1}>
          {isVerified ? (
            <div className="rounded-[2rem] border border-[color:var(--border)] bg-[color:var(--surface)] p-6 shadow-[0_30px_60px_-40px_rgb(0_0_0/0.35)] md:p-8">
              <ContactForm compact targetUsername={username} />
            </div>
          ) : (
            <UnverifiedOwnerNotice />
          )}
        </Reveal>
      </div>
    </section>
  );
}
