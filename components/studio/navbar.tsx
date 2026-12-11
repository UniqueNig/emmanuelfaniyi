"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronDown, ClipboardList, Download, MessageCircle, type LucideIcon } from "lucide-react";
import { whatsappLink } from "@/lib/phone";
import { forceDownloadUrl } from "@/lib/download-url";
import { cn } from "@/lib/cn";
import { tenantHref } from "@/lib/tenants";
import { initials } from "@/lib/studio";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { CurrencySwitch, hasDualPricing, priceIn, useCurrency, type Priced } from "./currency";

type NavService = Priced & { id: string; title: string; timeline: string | null };

const LINKS = [
  { path: "/projects", label: "Work" },
  { path: "/about", label: "About" },
  { path: "/contact", label: "Contact" },
];

/** Pressed-key look shared by the logo tile and the main button. */
const keycap =
  "shadow-[inset_0_-3px_0_var(--color-brand-700),0_8px_20px_-10px_var(--color-brand-500)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 active:translate-y-px active:shadow-[inset_0_-1px_0_var(--color-brand-700)]";

/**
 * Studio navbar: an accent ruler strip at the very top of the page, and a
 * tinted bar with a monogram + signature logo, a Services menu and a
 * "Start a project" button. A thin line tracks scroll progress.
 */
export function StudioNavbar({
  username,
  name,
  services,
  phone,
  resumeUrl,
  socials,
}: {
  username: string;
  name: string;
  services: NavService[];
  phone?: string | null;
  resumeUrl?: string | null;
  socials: { label: string; href: string }[];
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [svcOpen, setSvcOpen] = useState(false);
  const svcRef = useRef<HTMLDivElement>(null);
  const currency = useCurrency();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });

  const [first, ...rest] = name.trim().split(/\s+/);
  const last = rest.join(" ");
  const homeHref = tenantHref(username, "");
  const servicesHref = tenantHref(username, "/services");
  const contactHref = tenantHref(username, "/contact");
  const links = useMemo(() => LINKS.map((l) => ({ ...l, href: tenantHref(username, l.path) })), [username]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the services menu on Escape or a click outside it.
  useEffect(() => {
    if (!svcOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSvcOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!svcRef.current?.contains(e.target as Node)) setSvcOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [svcOpen]);

  // Close menus on navigation (adjusting state during render avoids an extra pass).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
    setSvcOpen(false);
  }

  const isActive = (href: string) => pathname.startsWith(href);

  const wa = phone ? whatsappLink(phone, `Hi ${first}, I found your portfolio and I'd like to talk about a project.`) : null;
  const quickLinks: { label: string; href: string; icon: LucideIcon; external?: boolean; download?: boolean }[] = [
    { label: "Build a project brief", href: `${servicesHref}#brief`, icon: ClipboardList },
    ...(wa ? [{ label: "Chat on WhatsApp", href: wa, icon: MessageCircle, external: true }] : []),
    ...(resumeUrl
      ? [{ label: "Download my CV", href: forceDownloadUrl(resumeUrl, `${name.replace(/\s+/g, "_")}_CV`), icon: Download, download: true }]
      : []),
  ];
  const servicesActive = isActive(servicesHref);

  return (
    <>
      {/* Ruler strip: part of the page, so it scrolls away under the bar. */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-12 rounded-b-[1.5rem] bg-ruler sm:h-14 sm:rounded-b-[2.25rem]" />

      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
        <motion.div
          aria-hidden
          className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-brand-500"
          style={{ scaleX: progress }}
        />

        <div
          className={cn(
            "relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 rounded-[1.35rem] border px-2.5 backdrop-blur-xl transition-shadow duration-300 sm:h-[4.25rem]",
            scrolled || open
              ? "shadow-[0_16px_40px_-22px_rgb(0_0_0/0.45)]"
              : "shadow-[0_10px_30px_-24px_rgb(0_0_0/0.35)]"
          )}
          style={{
            borderColor: "color-mix(in oklab, var(--color-brand-500) 22%, var(--border))",
            background:
              "color-mix(in oklab, color-mix(in oklab, var(--color-brand-500) 9%, var(--surface)) 90%, transparent)",
          }}
        >
          {/* Logo: monogram tile + signature */}
          <Link href={homeHref} className="group flex items-center gap-3 rounded-xl pr-1">
            <span className="sr-only">{name}, home</span>
            <span
              aria-hidden
              className={cn(
                "flex size-11 items-center justify-center rounded-[0.85rem] bg-brand-500 font-display text-[17px] font-extrabold italic tracking-[-0.04em] text-ink-950 group-hover:-rotate-6",
                keycap
              )}
            >
              {initials(name)}
            </span>
            <span aria-hidden className="h-8 w-px bg-[color:var(--border)]" />
            <span aria-hidden className="flex flex-col leading-none">
              <span className="-ml-0.5 -rotate-3 font-signature text-[2.15rem] leading-[0.75] text-accent-ink transition-transform duration-300 group-hover:-rotate-6">
                {first}
              </span>
              {last && (
                <span className="ml-7 mt-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.34em] text-[color:var(--foreground)]">
                  {last}
                </span>
              )}
            </span>
          </Link>

          {/* Desktop links */}
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            <div
              ref={svcRef}
              onMouseEnter={() => setSvcOpen(true)}
              onMouseLeave={() => setSvcOpen(false)}
            >
              <button
                type="button"
                aria-expanded={svcOpen}
                aria-controls="studio-services-menu"
                onClick={() => setSvcOpen((v) => !v)}
                className={cn(
                  "relative inline-flex items-center gap-1 rounded-full px-4 py-2 text-[15px] transition-colors",
                  servicesActive || svcOpen
                    ? "bg-brand-500/10 text-accent-ink"
                    : "text-[color:var(--foreground)]/80 hover:text-[color:var(--foreground)]"
                )}
              >
                {servicesActive && <ActivePill />}
                Services
                <ChevronDown size={14} className={cn("transition-transform duration-200", svcOpen && "rotate-180")} />
              </button>

              <AnimatePresence>
                {svcOpen && (
                  <motion.div
                    id="studio-services-menu"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    // Anchored to the bar, not the button; pt-3 keeps the hover area continuous.
                    className="absolute left-1/2 top-full w-[min(940px,100%)] -translate-x-1/2 pt-3"
                  >
                    <div className="grid grid-cols-[1fr_300px] gap-3 rounded-[1.75rem] border border-[color:var(--border)] bg-[color:var(--surface)] p-3 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.5)]">
                      <div className="flex flex-col px-5 pb-4 pt-5">
                        <div className="flex items-center justify-between gap-3">
                          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[color:var(--muted)]">What I build</p>
                          {hasDualPricing(services) && <CurrencySwitch />}
                        </div>
                        <ul className="mt-3 grid grid-cols-2 gap-x-6">
                          {services.map((s) => {
                            const price = priceIn(s, currency);
                            return (
                              <li key={s.id}>
                                <Link
                                  href={`${servicesHref}#service-${s.id}`}
                                  className="group -mx-3 flex flex-col rounded-2xl px-3 py-3 transition-colors hover:bg-brand-500/10"
                                >
                                  <span className="flex items-baseline justify-between gap-3">
                                    <span className="font-display text-[17px] font-bold leading-tight group-hover:text-accent-ink">
                                      {s.title}
                                    </span>
                                    <span className="shrink-0 font-mono text-xs text-[color:var(--muted)]">
                                      {price ? `from ${price}` : "quote"}
                                    </span>
                                  </span>
                                  {s.timeline && (
                                    <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[color:var(--muted)]/80">
                                      {s.timeline}
                                    </span>
                                  )}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                        <div className="mt-auto flex flex-wrap gap-x-7 gap-y-2 border-t border-dashed border-[color:var(--border)] pt-4">
                          {[
                            { label: "All services & prices", href: servicesHref },
                            { label: "See my work", href: links[0]!.href },
                            { label: "How I work", href: `${servicesHref}#process` },
                          ].map((l) => (
                            <Link
                              key={l.label}
                              href={l.href}
                              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-accent-ink"
                            >
                              {l.label}
                              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                            </Link>
                          ))}
                        </div>
                      </div>

                      <div className="relative isolate flex flex-col overflow-hidden rounded-[1.35rem] bg-band p-6 text-band-fg">
                        <div aria-hidden className="absolute inset-0 -z-10 bg-band-grid opacity-60" />
                        <div
                          aria-hidden
                          className="absolute -bottom-24 -right-16 -z-10 size-64 rounded-full blur-3xl"
                          style={{ background: "color-mix(in oklab, var(--color-brand-500) 35%, transparent)" }}
                        />
                        <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-band-muted">
                          <span className="size-2 rounded-full bg-brand-500 shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-brand-500)_25%,transparent)]" />
                          Open to work
                        </p>
                        <p className="mt-4 font-display text-[1.7rem] font-extrabold leading-[1.02] tracking-[-0.03em]">
                          Got a project
                          <br />
                          in mind?
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-band-muted">
                          Pick the services you need and send me the brief. I&apos;ll reply with a quote.
                        </p>
                        <Link
                          href={`${servicesHref}#brief`}
                          className={cn(
                            "group mt-6 inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-ink-950",
                            keycap
                          )}
                        >
                          Build my brief
                          <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {links.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.path}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative rounded-full px-4 py-2 text-[15px] transition-colors",
                    active ? "text-accent-ink" : "text-[color:var(--foreground)]/80 hover:text-[color:var(--foreground)]"
                  )}
                >
                  {active && <ActivePill />}
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle className="hidden sm:inline-flex" />
            <Link
              href={contactHref}
              className={cn(
                "group hidden items-center gap-1.5 rounded-full bg-brand-500 px-5 py-2.5 text-[15px] font-bold text-ink-950 sm:inline-flex",
                keycap
              )}
            >
              Start a project
              <ArrowUpRight size={15} className="transition-transform group-hover:rotate-45" />
            </Link>
            {/* Dark square burger; its two bars fold into an X. */}
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="studio-mobile-menu"
              onClick={() => setOpen((v) => !v)}
              className="relative inline-flex size-12 items-center justify-center rounded-2xl bg-[color:var(--foreground)] text-[color:var(--background)] shadow-[inset_0_-3px_0_rgb(0_0_0/0.35)] transition-transform active:scale-95 lg:hidden"
            >
              <span
                aria-hidden
                className={cn(
                  "absolute h-[2px] w-[18px] rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  open ? "rotate-45" : "-translate-y-[4px]"
                )}
              />
              <span
                aria-hidden
                className={cn(
                  "absolute h-[2px] rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  open ? "w-[18px] -rotate-45" : "w-[12px] translate-x-[3px] translate-y-[4px]"
                )}
              />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.nav
              id="studio-mobile-menu"
              aria-label="Mobile"
              initial={{ opacity: 0, y: -10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97, transition: { duration: 0.15 } }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto mt-2 max-h-[calc(100dvh-6.5rem)] max-w-7xl origin-top overflow-y-auto rounded-[1.75rem] border border-[color:var(--border)] bg-[color:var(--surface)] px-6 pb-6 pt-3 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.5)] lg:hidden"
            >
              <ul className="flex flex-col">
                {[{ path: "/services", label: "Services", href: servicesHref }, ...links].map((link, i) => {
                  const active = isActive(link.href);
                  return (
                    <motion.li
                      key={link.label}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.06 + 0.055 * i, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      className="border-b border-[color:var(--border)]"
                    >
                      <Link
                        href={link.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "group flex items-center justify-between py-2.5 font-display text-[2.6rem] font-extrabold leading-[1.05] tracking-[-0.04em] transition-colors",
                          active ? "text-accent-ink" : "text-[color:var(--foreground)] hover:text-accent-ink"
                        )}
                      >
                        {link.label}
                        <ArrowUpRight
                          size={22}
                          className={cn(
                            "transition-all duration-300 group-hover:rotate-45",
                            active ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                          )}
                        />
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="mt-5 flex flex-col gap-2.5"
              >
                {quickLinks.map((q) => (
                  <a
                    key={q.label}
                    href={q.href}
                    {...(q.external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
                    {...(q.download ? { download: true } : {})}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-2xl bg-brand-500/12 px-5 py-4 text-[15px] font-semibold text-accent-ink transition-colors hover:bg-brand-500/20"
                  >
                    <q.icon size={17} />
                    {q.label}
                  </a>
                ))}
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.4 }}
                className="mt-5 flex flex-wrap items-center gap-2"
              >
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="rounded-full bg-[color:var(--background)] px-4 py-2 text-sm font-medium transition-colors hover:text-accent-ink"
                  >
                    {s.label}
                  </a>
                ))}
                <ThemeToggle className="ml-auto size-10 sm:hidden" />
              </motion.div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}

function ActivePill() {
  return (
    <motion.span
      layoutId="studio-nav-active"
      className="absolute inset-0 -z-10 rounded-full bg-brand-500/15"
      transition={{ type: "spring", stiffness: 420, damping: 34 }}
    />
  );
}
