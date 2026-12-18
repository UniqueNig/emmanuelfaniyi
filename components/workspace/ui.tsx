import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

const base =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--background)] disabled:cursor-not-allowed disabled:opacity-60";

export const btn = {
  primary: `${base} bg-brand-500 text-ink-950 hover:bg-brand-400`,
  secondary: `${base} border border-border bg-surface text-foreground hover:border-brand-500/60`,
  quiet: `${base} text-muted hover:bg-border/60 hover:text-foreground`,
  danger: `${base} text-red-600 hover:bg-red-500/10 dark:text-red-400`,
};

/** 16px on phones, so iOS does not zoom into the field. Text boxes grow with what is in them. */
export const field =
  "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-base text-foreground transition-colors placeholder:text-muted/70 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 sm:text-sm [&:is(textarea)]:field-sizing-content [&:is(textarea)]:min-h-24";

export function Labeled({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-sm font-medium text-foreground">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs leading-relaxed text-muted">{hint}</span>}
    </label>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn("rounded-3xl border border-border bg-surface p-5 sm:p-6", className)}>{children}</section>;
}

export function CardTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-lg font-bold text-foreground">{children}</h2>;
}

export function PageTitle({ title, lead, action }: { title: string; lead?: string; action?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
        {lead && <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted sm:text-base">{lead}</p>}
      </div>
      {action}
    </header>
  );
}

const TONES: Record<string, string> = {
  draft: "bg-border/70 text-muted",
  sent: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  accepted: "bg-brand-500/20 text-accent-ink",
  paid: "bg-brand-500/20 text-accent-ink",
  published: "bg-brand-500/20 text-accent-ink",
  declined: "bg-border/70 text-muted",
  overdue: "bg-red-500/15 text-red-700 dark:text-red-300",
};

export function StatusPill({ status }: { status: string }) {
  return <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize", TONES[status] ?? TONES.draft)}>{status}</span>;
}

export function Empty({ title, children, href, cta }: { title: string; children: ReactNode; href: string; cta: string }) {
  return (
    <Card className="px-6 py-14 text-center">
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">{children}</p>
      <Link href={href} className={cn(btn.primary, "mt-6")}>
        {cta}
      </Link>
    </Card>
  );
}
