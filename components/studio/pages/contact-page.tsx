import type { Faq, Profile } from "@prisma/client";
import { profileSocials } from "@/lib/studio";
import { PageHero } from "../page-hero";
import { ContactSection } from "../contact-section";
import { FaqSection } from "../faq-process";

type Props = {
  username: string;
  profile: Profile | null;
  isVerified: boolean;
  faqs: Faq[];
};

export function StudioContactPage({ username, profile, isVerified, faqs }: Props) {
  return (
    <>
      <PageHero
        badge="Contact"
        label="Start a project"
        lead="Let's talk about"
        accent="your project."
        intro={
          <p>
            Open to freelance projects, contracts and full-time roles. Send a message with the form, or reach me directly on
            WhatsApp or email.
          </p>
        }
      />
      <ContactSection
        profile={profile}
        username={username}
        isVerified={isVerified}
        index={0}
        heading={false}
        socials={profileSocials(profile)}
      />
      <FaqSection faqs={faqs} index={1} username={username} ownerName={profile?.name ?? ""} phone={profile?.phone} contactLink={false} />
    </>
  );
}
