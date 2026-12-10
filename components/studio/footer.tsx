import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { tenantHref } from "@/lib/tenants";
import { whatsappLink, portfolioWhatsappMessage } from "@/lib/phone";
import { zoneFor } from "@/lib/studio";
import { LocalTime } from "./local-time";

type Props = {
  username: string;
  brand: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  /** One line on what they do and where, e.g. "Web developer in Lagos & Abeokuta". */
  local?: string | null;
  services: { title: string }[];
  socials: { label: string; href: string | null | undefined }[];
};

/** Dark closing band: big call to action, email, live status, link columns. */
export function StudioFooter({ username, brand, name, email, phone, location, local, services, socials }: Props) {
  const year = new Date().getFullYear();
  const tz = zoneFor(location);
  const wa = phone ? whatsappLink(phone, portfolioWhatsappMessage(name)) : null;
  const connect = [
    ...socials.filter((s) => s.href),
    ...(wa ? [{ label: "WhatsApp", href: wa }] : []),
  ] as { label: string; href: string }[];

  const pages = [
    { label: "Home", path: "" },
    { label: "About", path: "/about" },
    { label: "Services", path: "/services" },
    { label: "Work", path: "/projects" },
    { label: "Contact", path: "/contact" },
  ];

  return (
    <footer className="relative isolate overflow-hidden bg-band text-band-fg">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -inset-12 bg-band-grid opacity-60 animate-grid-drift" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(700px 420px at 85% 0%, color-mix(in oklab, var(--color-brand-500) 22%, transparent), transparent 70%)",
          }}
        />
        <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-brand-500/60 to-transparent" />
      </div>

      <div className="mx-auto max-w-6xl px-6 pb-8 pt-20 md:pt-28">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          <div>
            <p className="font-display text-5xl font-extrabold leading-[0.95] tracking-[-0.03em] sm:text-7xl lg:text-8xl">
              Got an idea?
              <br />
              <span className="text-brand-400">Let&apos;s ship it.</span>
            </p>
            {email && (
              <a
                href={`mailto:${email}`}
                className="group mt-8 inline-flex items-center gap-2 border-b border-band-border pb-1 text-lg font-medium transition-colors hover:border-brand-400 hover:text-brand-400 sm:text-2xl"
              >
                {email}
                <ArrowUpRight size={20} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            )}
          </div>

          <div className="w-full max-w-xs rounded-2xl border border-band-border bg-band-2/80 p-4 font-mono text-[11px] uppercase tracking-[0.14em] text-band-muted backdrop-blur">
            <p className="flex items-center gap-2 text-band-fg">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-500 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-brand-500" />
              </span>
              Available for new work
            </p>
            {tz && location && (
              <p className="mt-2">
                {location.split(",")[0]} · <span className="text-band-fg"><LocalTime timeZone={tz.zone} /></span> {tz.label}
              </p>
            )}
            <p className="mt-2">Email or WhatsApp, whichever is easier</p>
          </div>
        </div>

        <div className="mt-16 grid gap-10 border-t border-band-border pt-10 sm:grid-cols-3">
          <FooterColumn title="Pages">
            {pages.map((p) => (
              <li key={p.label}>
                <Link href={tenantHref(username, p.path)} className="hover:text-brand-400">
                  {p.label}
                </Link>
              </li>
            ))}
          </FooterColumn>
          {services.length > 0 && (
            <FooterColumn title="Services">
              {services.map((s) => (
                <li key={s.title}>
                  <Link href={tenantHref(username, "/services")} className="hover:text-brand-400">
                    {s.title}
                  </Link>
                </li>
              ))}
            </FooterColumn>
          )}
          {connect.length > 0 && (
            <FooterColumn title="Connect">
              {connect.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group inline-flex items-center gap-1 hover:text-brand-400"
                  >
                    {s.label}
                    <ArrowUpRight size={12} className="opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </li>
              ))}
            </FooterColumn>
          )}
        </div>

        <div className="mt-14 flex flex-col gap-3 rounded-full border border-band-border bg-band-2/60 px-5 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-band-muted sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {year} {name}
            {local && ` · ${local}`}
          </span>
          <span className="hidden sm:inline">
            {brand}
            <span className="text-brand-400">.</span> · designed &amp; built by me
          </span>
          <a href="#top" className="inline-flex items-center gap-1 hover:text-brand-400">
            Back to top <ArrowUp size={11} />
          </a>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-band-muted">{title}</p>
      <ul className="mt-4 flex flex-col gap-2.5 text-[15px] text-band-fg/90">{children}</ul>
    </div>
  );
}
