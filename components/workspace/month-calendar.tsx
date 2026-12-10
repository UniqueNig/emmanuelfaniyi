import Link from "next/link";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { addDays, addMonths, dayName, longDate, monday, monthName } from "@/lib/workspace/format";
import { PLATFORMS, type MediaType } from "@/lib/workspace/types";
import { MediaIcon } from "./media-tag";
import { btn } from "./ui";

export type CalendarDay = { date: string; topic: string; pillar: string; media: MediaType; posted: number };

/** The whole weeks, Monday to Sunday, that a month (YYYY-MM) touches. */
export function monthGrid(month: string): string[] {
  const start = monday(`${month}-01`);
  const last = addDays(`${addMonths(month, 1)}-01`, -1);
  const dates: string[] = [];
  for (let d = start; d <= last || dates.length % 7 !== 0; d = addDays(d, 1)) dates.push(d);
  return dates;
}

/** A month of posts. Every date opens its day, planned or not. */
export function MonthCalendar({ month, now, days, theme }: { month: string; now: string; days: CalendarDay[]; theme: (date: string) => string }) {
  const dates = monthGrid(month);
  const planned = new Map(days.map((d) => [d.date, d]));
  const arrow = cn(btn.secondary, "size-10 px-0");

  return (
    <section aria-labelledby="month" className="overflow-hidden rounded-3xl border border-border bg-surface">
      <header className="flex items-center justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5">
        <h2 id="month" className="text-xl font-extrabold sm:text-2xl">
          {monthName(month)}
        </h2>
        <nav aria-label="Months" className="flex items-center gap-2">
          {month !== now.slice(0, 7) && (
            <Link href="/studio/calendar" scroll={false} className={btn.secondary}>
              Today
            </Link>
          )}
          <Link href={`/studio/calendar?month=${addMonths(month, -1)}`} scroll={false} aria-label="Previous month" className={arrow}>
            <ChevronLeft size={17} aria-hidden />
          </Link>
          <Link href={`/studio/calendar?month=${addMonths(month, 1)}`} scroll={false} aria-label="Next month" className={arrow}>
            <ChevronRight size={17} aria-hidden />
          </Link>
        </nav>
      </header>

      <div aria-hidden className="grid grid-cols-7 border-t border-border text-center text-xs font-semibold text-muted sm:text-left">
        {dates.slice(0, 7).map((d) => (
          <span key={d} className="py-2 sm:px-3">
            {dayName(d, "short")}
          </span>
        ))}
      </div>

      <ol className="grid grid-cols-7 gap-px border-t border-border bg-border">
        {dates.map((date) => (
          <li key={date} className="min-w-0 bg-surface">
            <Cell date={date} day={planned.get(date)} now={now} outside={!date.startsWith(month)} theme={theme(date)} />
          </li>
        ))}
      </ol>
    </section>
  );
}

function Cell({ date, day, now, outside, theme }: { date: string; day?: CalendarDay; now: string; outside: boolean; theme: string }) {
  const isToday = date === now;
  const past = date < now;
  const done = day?.posted === PLATFORMS.length;
  const state = day ? `${day.topic}. ${day.posted} of ${PLATFORMS.length} posted` : past ? "Nothing was planned" : "Not written yet";

  return (
    <Link
      href={`/studio/calendar/${date}`}
      aria-label={`${dayName(date)} ${longDate(date)}${isToday ? ", today" : ""}. ${state}`}
      aria-current={isToday ? "date" : undefined}
      className={cn(
        "flex h-full min-h-16 flex-col items-center gap-1 px-1 py-1.5 transition-colors hover:bg-brand-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 sm:min-h-32 sm:items-stretch sm:p-3",
        isToday && "bg-brand-500/10",
        outside && "bg-background/60"
      )}
    >
      <span className="flex items-center justify-between gap-1">
        <span
          className={cn(
            "grid size-7 place-items-center rounded-full text-sm font-semibold tabular-nums sm:-ml-1",
            isToday && "bg-brand-500 text-ink-950",
            !isToday && (outside || (past && !day)) && "text-muted"
          )}
        >
          {Number(date.slice(8))}
        </span>
        {day && (
          <span className="hidden sm:block">
            <Mark day={day} done={done} />
          </span>
        )}
      </span>
      {day && (
        <span className="sm:hidden">
          <Mark day={day} done={done} />
        </span>
      )}
      <span className="hidden min-w-0 sm:block">
        {day ? (
          <>
            <span className="block truncate text-xs font-medium text-accent-ink">{day.pillar}</span>
            <span className={cn("mt-0.5 line-clamp-3 text-[0.8125rem] font-semibold leading-snug", (past || outside) && "text-muted")}>{day.topic}</span>
          </>
        ) : (
          !past && <span className="block text-xs text-muted">{theme}</span>
        )}
      </span>
    </Link>
  );
}

/** What the post needs, then how far it has gone out. */
function Mark({ day, done }: { day: CalendarDay; done: boolean }) {
  if (done) {
    return (
      <span className="grid size-5 place-items-center rounded-full bg-brand-500 text-ink-950">
        <Check size={12} strokeWidth={3} aria-hidden />
      </span>
    );
  }
  if (day.posted > 0) {
    return (
      <span className="rounded-full bg-brand-500/20 px-1.5 text-xs font-semibold leading-5 tabular-nums text-accent-ink">
        {day.posted}/{PLATFORMS.length}
      </span>
    );
  }
  return <MediaIcon type={day.media} size={15} className={cn("my-0.5", day.media === "photo" ? "text-amber-700 dark:text-amber-300" : "text-muted")} />;
}
