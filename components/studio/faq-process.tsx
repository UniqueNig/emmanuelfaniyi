import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Faq, ProcessStep } from "@prisma/client";
import { Reveal } from "@/components/ui/reveal";
import { WhatsappIcon } from "@/components/icons/brand";
import { tenantHref } from "@/lib/tenants";
import { whatsappLink } from "@/lib/phone";
import { Eyebrow, SectionTitle } from "./primitives";
import { ProcessStepper } from "./process-stepper";
import { FaqList } from "./faq-list";

export function ProcessSection({ steps, index }: { steps: ProcessStep[]; index: number }) {
  if (steps.length === 0) return null;
  return (
    <section id="process" className="scroll-mt-24 border-y border-[color:var(--border)] bg-dots py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal className="text-center">
          <Eyebrow index={index}>How I work</Eyebrow>
          <SectionTitle className="mx-auto mt-6" lead="How a project" accent="comes together." />
        </Reveal>
        <Reveal delay={0.1} className="mt-14">
          <ProcessStepper
            steps={steps.map((s) => ({ id: s.id, title: s.title, description: s.description, duration: s.duration }))}
          />
        </Reveal>
      </div>
    </section>
  );
}

export function FaqSection({
  faqs,
  index,
  username,
  ownerName,
  phone,
  contactLink = true,
}: {
  faqs: Faq[];
  index: number;
  username: string;
  ownerName: string;
  phone?: string | null;
  /** Hide the "Contact page" button (on the contact page itself). */
  contactLink?: boolean;
}) {
  if (faqs.length === 0) return null;
  const first = ownerName.split(/\s+/)[0] || "there";
  const wa = phone ? whatsappLink(phone, `Hi ${first}, I have a question: `) : null;

  return (
    <section id="faq" className="scroll-mt-24 py-20 md:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow index={index}>FAQ</Eyebrow>
          <SectionTitle className="mt-6" lead="Questions," accent="answered." />
          <div className="mt-8 rounded-3xl border border-dashed border-[color:var(--border)] p-5">
            <p className="font-display text-xl font-bold">Still curious?</p>
            <p className="mt-1 text-sm text-[color:var(--muted)]">Ask me directly. I&apos;m happy to talk it through.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-ink-950"
                >
                  <WhatsappIcon size={14} /> Ask on WhatsApp
                </a>
              )}
              {contactLink && (
              <Link
                href={tenantHref(username, "/contact")}
                className="group inline-flex items-center gap-1.5 rounded-full border border-[color:var(--border)] px-4 py-2 text-sm font-semibold hover:border-brand-500/60"
              >
                Contact page <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
              )}
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <FaqList items={faqs.map((f) => ({ id: f.id, question: f.question, answer: f.answer }))} />
        </Reveal>
      </div>
    </section>
  );
}
