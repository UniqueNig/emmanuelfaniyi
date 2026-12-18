"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, CalendarDays, FileText, Globe, LayoutTemplate, LogOut, ReceiptText, Settings, Sun, Users } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { logoutAction } from "@/lib/actions/auth";
import { cn } from "@/lib/cn";

/** The owner's separate lead-outreach app. */
const LEADS_URL = "https://myleadapp.onrender.com/";

const NAV = [
  { href: "/studio", label: "Today", icon: Sun },
  { href: "/studio/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/studio/proposals", label: "Proposals", icon: FileText },
  { href: "/studio/invoices", label: "Invoices", icon: ReceiptText },
  { href: "/studio/samples", label: "Samples", icon: LayoutTemplate },
  { href: "/studio/settings", label: "Settings", icon: Settings },
];

export function StudioShell({ name, siteUrl, children }: { name: string; siteUrl: string; children: ReactNode }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/studio" ? pathname === href : pathname.startsWith(href));

  const brand = (
    <Link href="/studio" className="flex items-baseline gap-2.5" aria-label="Studio, today">
      <span className="whitespace-nowrap font-signature text-3xl leading-none text-accent-ink">{name}</span>
    </Link>
  );
  const extras = [
    { href: LEADS_URL, label: "Leads", icon: Users },
    { href: siteUrl, label: "Website", icon: Globe },
  ];

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-border bg-surface px-4 py-6 lg:flex">
        <div className="px-3">
          {brand}
          <p className="mt-2 text-xs text-muted">Private Studio</p>
        </div>
        <nav aria-label="Studio" className="mt-8 flex flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                isActive(href) ? "bg-brand-500 text-ink-950" : "text-muted hover:bg-border/50 hover:text-foreground"
              )}
            >
              <Icon size={17} aria-hidden /> {label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 flex flex-col gap-1 border-t border-border pt-6">
          {extras.map(({ href, label, icon: Icon }) => (
            <a key={href} href={href} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-border/50 hover:text-foreground">
              <Icon size={17} aria-hidden /> {label} <ArrowUpRight size={14} className="ml-auto" aria-label="opens in a new tab" />
            </a>
          ))}
        </div>
        <div className="mt-auto flex items-center justify-between px-1">
          <form action={logoutAction}>
            <button type="submit" className="flex items-center gap-2 rounded-xl px-2 py-2 text-sm text-muted transition-colors hover:text-foreground">
              <LogOut size={15} aria-hidden /> Sign out
            </button>
          </form>
          <ThemeToggle />
        </div>
      </aside>

      <div className="min-w-0">
        <header className="flex items-center justify-between gap-3 px-5 pb-1 pt-5 lg:hidden">
          {brand}
          <div className="flex items-center gap-2">
            <a href={LEADS_URL} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-3 text-xs font-semibold">
              Leads <ArrowUpRight size={13} aria-hidden />
            </a>
            <ThemeToggle />
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-5 pb-32 pt-8 sm:px-8 lg:pb-16 lg:pt-12">{children}</main>
      </div>

      <nav aria-label="Studio" className="fixed inset-x-0 bottom-0 z-40 grid auto-cols-fr grid-flow-col border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className={cn("flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium", isActive(href) ? "text-accent-ink" : "text-muted")}
          >
            <Icon size={19} aria-hidden /> {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
