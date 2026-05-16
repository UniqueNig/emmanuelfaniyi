import Link from "next/link";
import {
  FolderKanban,
  Briefcase,
  Sparkles,
  Building2,
  Inbox,
  ArrowRight,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/page-header";

async function loadStats() {
  const [projects, services, skills, experience, messages, unreadMessages, recent] =
    await Promise.all([
      prisma.project.count(),
      prisma.service.count(),
      prisma.skill.count(),
      prisma.experience.count(),
      prisma.contactMessage.count(),
      prisma.contactMessage.count({ where: { read: false } }),
      prisma.contactMessage.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);
  return { projects, services, skills, experience, messages, unreadMessages, recent };
}

const STATS = [
  { key: "projects", label: "Projects", href: "/admin/projects", icon: FolderKanban },
  { key: "services", label: "Services", href: "/admin/services", icon: Briefcase },
  { key: "skills", label: "Skills", href: "/admin/skills", icon: Sparkles },
  { key: "experience", label: "Experience", href: "/admin/experience", icon: Building2 },
] as const;

export default async function DashboardPage() {
  const s = await loadStats();

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <PageHeader
        title="Welcome back"
        description="Manage everything your portfolio shows publicly."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((stat) => {
          const Icon = stat.icon;
          const count = s[stat.key];
          return (
            <Link
              key={stat.key}
              href={stat.href}
              className="group flex flex-col gap-3 rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-5 transition-all hover:-translate-y-0.5 hover:border-brand-500/40"
            >
              <div className="flex items-center justify-between">
                <Icon size={18} className="text-brand-500" />
                <ArrowRight
                  size={14}
                  className="text-[color:var(--muted)] transition-transform group-hover:translate-x-0.5"
                />
              </div>
              <div>
                <p className="font-mono text-3xl font-semibold tracking-tight">
                  {count}
                </p>
                <p className="mt-1 text-sm text-[color:var(--muted)]">
                  {stat.label}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      <Link
        href="/admin/messages"
        className="group mt-8 flex items-center justify-between gap-4 rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-5 transition-all hover:-translate-y-0.5 hover:border-brand-500/40"
      >
        <div className="flex items-center gap-4">
          <span className="relative flex size-10 items-center justify-center rounded-lg bg-brand-500/10 text-brand-500">
            <Inbox size={18} />
            {s.unreadMessages > 0 && (
              <span className="absolute -right-1 -top-1 inline-flex size-4 items-center justify-center rounded-full bg-brand-500 text-[10px] font-semibold text-white">
                {s.unreadMessages}
              </span>
            )}
          </span>
          <div>
            <p className="text-base font-medium">Inbox</p>
            <p className="text-sm text-[color:var(--muted)]">
              {s.messages} total · {s.unreadMessages} unread
            </p>
          </div>
        </div>
        <ArrowRight
          size={16}
          className="text-[color:var(--muted)] transition-transform group-hover:translate-x-0.5"
        />
      </Link>

      {s.recent.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[color:var(--muted)]">
            Recent messages
          </h2>
          <div className="overflow-hidden rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)]">
            <ul className="divide-y divide-[color:var(--border)]">
              {s.recent.map((m) => (
                <li key={m.id}>
                  <Link
                    href="/admin/messages"
                    className="flex items-start justify-between gap-4 px-5 py-4 transition-colors hover:bg-[color:var(--border)]/30"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium">
                          {m.name}
                        </p>
                        {!m.read && (
                          <span className="inline-flex size-1.5 shrink-0 rounded-full bg-brand-500" />
                        )}
                      </div>
                      <p className="mt-1 truncate text-sm text-[color:var(--muted)]">
                        {m.subject ?? m.message.slice(0, 80)}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-[color:var(--muted)]">
                      {new Date(m.createdAt).toLocaleDateString()}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
