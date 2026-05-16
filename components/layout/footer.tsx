import Link from "next/link";
import { Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon, TwitterIcon } from "@/components/icons/brand";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-[color:var(--border)] bg-[color:var(--background)]">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-10 md:flex-row md:items-center">
        <div>
          <p className="font-mono text-sm font-semibold tracking-tight">
            emmanuel<span className="text-brand-500">.</span>
          </p>
          <p className="mt-1 text-xs text-[color:var(--muted)]">
            &copy; {year} Emmanuel Faniyi. All rights reserved.
          </p>
        </div>

        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href="/about" className="text-[color:var(--muted)] hover:text-[color:var(--foreground)]">
            About
          </Link>
          <Link href="/services" className="text-[color:var(--muted)] hover:text-[color:var(--foreground)]">
            Services
          </Link>
          <Link href="/projects" className="text-[color:var(--muted)] hover:text-[color:var(--foreground)]">
            Projects
          </Link>
          <Link href="/contact" className="text-[color:var(--muted)] hover:text-[color:var(--foreground)]">
            Contact
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="https://github.com/UniqueNig"
            target="_blank"
            rel="noreferrer noopener"
            aria-label="GitHub"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[color:var(--border)] text-[color:var(--muted)] transition-colors hover:text-[color:var(--foreground)]"
          >
            <GithubIcon size={16} />
          </a>
          <a
            href="https://www.linkedin.com/in/emmanuelfaniyi4/"
            target="_blank"
            rel="noreferrer noopener"
            aria-label="LinkedIn"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[color:var(--border)] text-[color:var(--muted)] transition-colors hover:text-[color:var(--foreground)]"
          >
            <LinkedinIcon size={16} />
          </a>
          <a
            href="https://twitter.com/emmanuelfaniyi9"
            target="_blank"
            rel="noreferrer noopener"
            aria-label="Twitter"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[color:var(--border)] text-[color:var(--muted)] transition-colors hover:text-[color:var(--foreground)]"
          >
            <TwitterIcon size={16} />
          </a>
          <a
            href="mailto:faniyiemmanuel2018@gmail.com"
            aria-label="Email"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[color:var(--border)] text-[color:var(--muted)] transition-colors hover:text-[color:var(--foreground)]"
          >
            <Mail size={16} />
          </a>
        </div>
      </div>
    </footer>
  );
}
