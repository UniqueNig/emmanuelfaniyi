import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DayView } from "@/components/workspace/day-view";
import { NewIdeaButton } from "@/components/workspace/plan";
import { btn, PageTitle } from "@/components/workspace/ui";
import { cn } from "@/lib/cn";
import { getDay } from "@/lib/workspace/content";
import { addDays, dayName, monday, shortDate, today } from "@/lib/workspace/format";
import { hasGemini } from "@/lib/workspace/gemini";
import { getSettings, studioOwner } from "@/lib/workspace/owner";

export const metadata: Metadata = { title: "Planned post" };

export default async function DayPage({ params }: { params: Promise<{ date: string }> }) {
  const { sub: userId } = await studioOwner();
  const { date } = await params;
  const [day, settings] = await Promise.all([getDay(userId, date), getSettings(userId)]);
  if (!day) notFound();
  const now = today();
  return (
    <>
      <Link href={date >= now && date < addDays(now, 7) ? "/studio/calendar" : `/studio/calendar?week=${monday(date)}`} className={cn(btn.quiet, "-ml-4 mb-3")}>
        <ArrowLeft size={15} aria-hidden /> Calendar
      </Link>
      <PageTitle title={day.topic} lead={`${dayName(date)}, ${shortDate(date)}. ${day.pillar}.`} action={hasGemini() && <NewIdeaButton date={date} posted={day.posted.length > 0} />} />
      <DayView day={{ date, captions: day.captions, comments: day.comments, media: day.media, posted: day.posted, version: String(day.updatedAt.getTime()) }} times={settings.postTimes} />
    </>
  );
}
