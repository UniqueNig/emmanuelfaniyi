import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { MediaTag } from "@/components/workspace/media-tag";
import { MonthCalendar, monthGrid } from "@/components/workspace/month-calendar";
import { AutoPlan, KeyNotice } from "@/components/workspace/plan";
import { PageTitle } from "@/components/workspace/ui";
import { getDays, planStatus, themeFor } from "@/lib/workspace/content";
import { addDays, dayName, isDate, shortDate, today } from "@/lib/workspace/format";
import { studioOwner } from "@/lib/workspace/owner";

export const metadata: Metadata = { title: "Calendar" };

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const { sub: userId } = await studioOwner();
  const now = today();
  const { month: asked } = await searchParams;
  const month = isDate(`${asked}-01`) ? asked! : now.slice(0, 7);
  const grid = monthGrid(month);
  const next = Array.from({ length: 5 }, (_, i) => addDays(now, i + 1));
  const [days, coming, plan] = await Promise.all([getDays(userId, grid[0], grid[grid.length - 1]), getDays(userId, next[0], next[4]), planStatus(userId)]);

  return (
    <>
      <PageTitle title="Content calendar" lead="Click any date to open its post. The next seven days are written for you whenever you open the Studio." />
      {plan.missing > 0 && (plan.canFill ? <AutoPlan missing={plan.missing} /> : <KeyNotice />)}

      <MonthCalendar
        month={month}
        now={now}
        days={days.map((d) => ({ date: d.date, topic: d.topic, pillar: d.pillar, media: d.media.type, posted: d.posted.length }))}
        theme={themeFor}
      />

      <section aria-labelledby="next" className="mt-10">
        <h2 id="next" className="mb-4 text-2xl font-extrabold">
          Next 5 days
        </h2>
        <ol className="divide-y divide-border overflow-hidden rounded-3xl border border-border bg-surface">
          {next.map((date, i) => {
            const day = coming.find((d) => d.date === date);
            return (
              <li key={date}>
                <Link
                  href={`/studio/calendar/${date}`}
                  className="group grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-2 px-5 py-4 transition-colors hover:bg-brand-500/10 focus-visible:bg-brand-500/10 focus-visible:outline-none sm:grid-cols-[7rem_1fr_auto_auto] sm:px-6"
                >
                  <span className="col-span-2 flex items-baseline gap-2 sm:col-span-1 sm:block">
                    <span className="block text-sm font-semibold">{i === 0 ? "Tomorrow" : dayName(date)}</span>
                    <span className="block text-sm text-muted">{shortDate(date)}</span>
                  </span>
                  {day ? (
                    <span className="min-w-0">
                      <span className="block text-xs font-medium text-accent-ink">{day.pillar}</span>
                      <span className="mt-0.5 block font-semibold leading-snug">{day.topic}</span>
                    </span>
                  ) : (
                    <span className="text-sm text-muted">Not written yet</span>
                  )}
                  <span className="order-last justify-self-start sm:order-none">{day && <MediaTag type={day.media.type} />}</span>
                  <ChevronRight size={18} aria-hidden className="text-muted transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}
