import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DayView } from "@/components/workspace/day-view";
import { KeyNotice, NewIdeaButton } from "@/components/workspace/plan";
import { btn, Card, PageTitle } from "@/components/workspace/ui";
import { cn } from "@/lib/cn";
import { getDay, themeFor } from "@/lib/workspace/content";
import { addDays, dayName, isDate, shortDate, today } from "@/lib/workspace/format";
import { hasGemini } from "@/lib/workspace/gemini";
import { getSettings, studioOwner } from "@/lib/workspace/owner";

export const metadata: Metadata = { title: "Planned post" };

export default async function DayPage({ params }: { params: Promise<{ date: string }> }) {
  const { sub: userId } = await studioOwner();
  const { date } = await params;
  if (!isDate(date)) notFound();
  const [day, settings] = await Promise.all([getDay(userId, date), getSettings(userId)]);
  const now = today();
  const month = date.slice(0, 7);
  const when = `${date === now ? "Today" : dayName(date)}, ${shortDate(date)}`;
  const back = (
    <Link href={month === now.slice(0, 7) ? "/studio/calendar" : `/studio/calendar?month=${month}`} className={cn(btn.quiet, "-ml-4 mb-3")}>
      <ArrowLeft size={15} aria-hidden /> Calendar
    </Link>
  );

  if (!day) {
    const past = date < now;
    // A day joins the seven that fill themselves six days before it.
    const fills = addDays(date, -6);
    return (
      <>
        {back}
        <PageTitle title={when} lead={past ? undefined : `${themeFor(date)}.`} />
        {past ? (
          <Card>
            <p className="text-muted">Nothing was planned for this day.</p>
          </Card>
        ) : hasGemini() ? (
          <Card className="flex flex-wrap items-center justify-between gap-5">
            <div className="max-w-md">
              <h2 className="text-xl font-bold">No post here yet</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {fills > now ? `It will be written for you when you open the Studio on or after ${shortDate(fills)}.` : "It will be written for you the next time you open the calendar."} You can also get it now.
              </p>
            </div>
            <NewIdeaButton date={date} empty />
          </Card>
        ) : (
          <KeyNotice />
        )}
      </>
    );
  }

  return (
    <>
      {back}
      <PageTitle title={day.topic} lead={`${when}. ${day.pillar}.`} action={hasGemini() && <NewIdeaButton date={date} posted={day.posted.length > 0} />} />
      <DayView day={{ date, captions: day.captions, comments: day.comments, media: day.media, posted: day.posted, version: String(day.updatedAt.getTime()) }} times={settings.postTimes} />
    </>
  );
}
