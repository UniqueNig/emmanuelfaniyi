"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTransition } from "react";
import {
  LayoutDashboard,
  UserCircle2,
  Sparkles,
  Briefcase,
  FolderKanban,
  Building2,
  GraduationCap,
  Award,
  Inbox,
  ExternalLink,
  LogOut,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { logoutAction } from "@/app/admin/login/actions";

type Link = { href: string; label: string; icon: typeof LayoutDashboard };

const NAV: Link[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/profile", label: "Profile", icon: UserCircle2 },
  { href: "/admin/skills", label: "Skills", icon: Sparkles },
  { href: "/admin/services", label: "Services", icon: Briefcase },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/experience", label: "Experience", icon: Building2 },
  { href: "/admin/education", label: "Education", icon: GraduationCap },
  { href: "/admin/certifications", label: "Certifications", icon: Award },
  { href: "/admin/messages", label: "Messages", icon: Inbox },
];

export function Sidebar({ email }: { email: string }) {
  const pathname = usePathname();
  const [pending, start] = useTransition();

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-[color:var(--border)] bg-[color:var(--surface)] md:flex">
      <div className="border-b border-[color:var(--border)] px-6 py-5">
        <p className="font-mono text-sm font-semibold tracking-tight">
          emmanuel<span className="text-brand-500">.</span>admin
        </p>
        <p className="mt-0.5 truncate text-xs text-[color:var(--muted)]">
          {email}
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto p-3">
        <ul className="flex flex-col gap-0.5">
          {NAV.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                    active
                      ? "bg-brand-500/10 text-brand-500"
                      : "text-[color:var(--muted)] hover:bg-[color:var(--border)]/40 hover:text-foreground"
                  )}
                >
                  <Icon size={16} strokeWidth={1.8} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-[color:var(--border)] p-3">
        <Link
          href="/"
          target="_blank"
          rel="noreferrer noopener"
          className="mb-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-[color:var(--muted)] hover:bg-[color:var(--border)]/40 hover:text-foreground"
        >
          <ExternalLink size={16} strokeWidth={1.8} />
          View site
        </Link>
        <form action={() => start(() => logoutAction())}>
          <button
            type="submit"
            disabled={pending}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-[color:var(--muted)] hover:bg-red-500/10 hover:text-red-500 disabled:opacity-60"
          >
            {pending ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <LogOut size={16} strokeWidth={1.8} />
            )}
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
