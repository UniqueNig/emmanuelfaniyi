import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MediaTag } from "@/components/workspace/media-tag";
import { AutoPlan, KeyNotice } from "@/components/workspace/plan";
import { btn, PageTitle } from "@/components/workspace/ui";
import { cn } from "@/lib/cn";
import { getDays, planStatus } from "@/lib/workspace/content";
import { addDays, dayName, shortDate, today } from "@/lib/workspace/format";
import { studioOwner } from "@/lib/workspace/owner";
import { PLATFORMS } from "@/lib/workspace/types";

export const metadata: Metadata = { title: "Calendar" };

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ week?: string }> }) {
  const { sub: userId } = await studioOwner();
  const now = today();
  const { week } = await searchParams;
  const valid = week && /^\d{4}-\d{2}-\d{2}$/.test(week) && !Number.isNaN(Date.parse(week));
  // Opens on the coming seven days, not on a week that is mostly over.
  const start = valid ? week : now;
  const dates = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const [days, plan] = await Promise.all([getDays(userId, start, dates[6]), planStatus(userId)]);
  const arrow = cn(btn.secondary, "size-10 px-0");

  return (
    <>
      <PageTitle
        title="Content calendar"
        lead="One idea a day, written for all four platforms."
        action={
          <nav aria-label="Dates" className="flex items-center gap-2">
            <Link href={`/studio/calendar?week=${addDays(start, -7)}`} aria-label="Previous seven days" className={arrow}>
              <ChevronLeft size={17} />
            </Link>
            <span className="min-w-32 text-center text-sm font-semibold">
              {shortDate(start)} to {shortDate(dates[6])}
            </span>
            <Link href={`/studio/calendar?week=${addDays(start, 7)}`} aria-label="Next seven days" className={arrow}>
              <ChevronRight size={17} />
            </Link>
          </nav>
        }
      />
      {plan.missing > 0 && (plan.canFill ? <AutoPlan missing={plan.missing} /> : <KeyNotice />)}

      <ol className="divide-y divide-border overflow-hidden rounded-3xl border border-border bg-surface">
        {dates.map((date) => {
          const day = days.find((d) => d.date === date);
          const isToday = date === now;
          const when = (
            <span className="flex items-baseline gap-2 sm:block">
              <span className="block text-sm font-semibold">{isToday ? "Today" : dayName(date)}</span>
              <span className="block text-sm text-muted">{shortDate(date)}</span>
            </span>
          );
          const row = cn("grid gap-x-5 gap-y-2 px-5 py-4 sm:grid-cols-[7rem_1fr_auto] sm:items-center sm:px-6", isToday && "bg-brand-500/10");
          if (!day) {
            return (
              <li key={date} className={row}>
                {when}
                <span className="text-sm text-muted">{date < now ? "Nothing was planned" : "Not planned yet"}</span>
              </li>
            );
          }
          return (
            <li key={date}>
              <Link href={isToday ? "/studio" : `/studio/calendar/${date}`} className={cn(row, "transition-colors hover:bg-brand-500/5 focus-visible:bg-brand-500/10 focus-visible:outline-none")}>
                {when}
                <span className="min-w-0">
                  <span className="block text-xs font-medium text-accent-ink">{day.pillar}</span>
                  <span className="mt-0.5 block font-semibold leading-snug">{day.topic}</span>
                </span>
                <span className="flex items-center gap-3">
                  <MediaTag type={day.media.type} />
                  <span className="text-xs tabular-nums text-muted">
                    {day.posted.length} of {PLATFORMS.length} posted
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}
