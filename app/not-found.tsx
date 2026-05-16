import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Home, FolderKanban, Mail } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export const metadata: Metadata = {
  title: "404 — Page not found",
  description: "The page you're looking for doesn't exist or has moved.",
  robots: { index: false, follow: true },
};

const QUICK_LINKS = [
  {
    href: "/",
    label: "Home",
    description: "Hero, services, featured projects",
    icon: Home,
  },
  {
    href: "/projects",
    label: "Projects",
    description: "Selected case studies",
    icon: FolderKanban,
  },
  {
    href: "/contact",
    label: "Contact",
    description: "Send me a message",
    icon: Mail,
  },
];

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="relative flex-1 pt-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-[500px] max-w-6xl"
          style={{
            background:
              "radial-gradient(ellipse 50% 50% at 50% 0%, rgba(45,91,255,0.18), transparent 70%)",
          }}
        />

        <section className="mx-auto flex max-w-3xl flex-col items-center px-6 py-20 text-center md:py-32">
          <span className="font-mono text-xs uppercase tracking-[0.25em] text-brand-500">
            Error 404
          </span>

          <h1 className="mt-6 select-none text-[8rem] font-semibold leading-none tracking-tighter md:text-[12rem]">
            <span className="bg-gradient-to-b from-foreground to-[color:var(--muted)]/40 bg-clip-text text-transparent">
              4
            </span>
            <span className="text-brand-500">0</span>
            <span className="bg-gradient-to-b from-foreground to-[color:var(--muted)]/40 bg-clip-text text-transparent">
              4
            </span>
          </h1>

          <h2 className="mt-4 text-2xl font-semibold tracking-tight md:text-3xl">
            This page took a wrong turn.
          </h2>
          <p className="mt-3 max-w-md text-[color:var(--muted)]">
            The URL you tried doesn&apos;t match anything I&apos;ve built — yet.
            It might have moved, or maybe it never existed. Let&apos;s get you
            back on track.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="group inline-flex items-center gap-2 rounded-full bg-[color:var(--foreground)] px-5 py-2.5 text-sm font-medium text-[color:var(--background)] transition-transform hover:-translate-y-0.5"
            >
              <ArrowLeft
                size={14}
                className="transition-transform group-hover:-translate-x-0.5"
              />
              Take me home
            </Link>
            <Link
              href="/projects"
              className="group inline-flex items-center gap-2 rounded-full border border-[color:var(--border)] px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-[color:var(--surface)]"
            >
              Browse projects
              <ArrowRight
                size={14}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          <div className="mt-16 grid w-full gap-3 sm:grid-cols-3">
            {QUICK_LINKS.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group flex flex-col items-start gap-2 rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-5 text-left transition-all hover:-translate-y-0.5 hover:border-brand-500/40"
                >
                  <span className="inline-flex size-9 items-center justify-center rounded-lg bg-brand-500/10 text-brand-500">
                    <Icon size={16} />
                  </span>
                  <span className="text-sm font-semibold">{link.label}</span>
                  <span className="text-xs text-[color:var(--muted)]">
                    {link.description}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
