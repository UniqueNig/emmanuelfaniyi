import type { Metadata } from "next";
import Link from "next/link";
import { FilePlus2, ReceiptText } from "lucide-react";
import { DayView } from "@/components/workspace/day-view";
import { AutoPlan, KeyNotice, NewIdeaButton } from "@/components/workspace/plan";
import { btn, Card, PageTitle } from "@/components/workspace/ui";
import { getProfile } from "@/lib/data/profile";
import { getDay, planStatus } from "@/lib/workspace/content";
import { isOverdue, listDocuments, type StudioDoc } from "@/lib/workspace/documents";
import { dayName, money, shortDate, today } from "@/lib/workspace/format";
import { hasGemini } from "@/lib/workspace/gemini";
import { getSettings, studioOwner } from "@/lib/workspace/owner";
import { PLATFORMS } from "@/lib/workspace/types";

export const metadata: Metadata = { title: "Today" };

/** "₦425,000 + $600", so the two currencies are never added together. */
function sums(docs: StudioDoc[]): string {
  const parts = (["NGN", "USD"] as const)
    .map((c) => [c, docs.filter((d) => d.currency === c).reduce((t, d) => t + d.total, 0)] as const)
    .filter(([, t]) => t > 0)
    .map(([c, t]) => money(t, c));
  return parts.join(" + ") || money(0, "NGN");
}

export default async function TodayPage() {
  const { sub: userId } = await studioOwner();
  const date = today();
  const [profile, settings, day, plan, docs] = await Promise.all([getProfile(userId), getSettings(userId), getDay(userId, date), planStatus(userId), listDocuments(userId)]);
  const unpaid = docs.filter((d) => d.kind === "invoice" && d.status === "sent");
  const overdue = unpaid.filter(isOverdue);
  const waiting = docs.filter((d) => d.kind === "proposal" && d.status === "sent");
  const paid = docs.filter((d) => d.kind === "invoice" && d.status === "paid" && d.paidDate?.startsWith(date.slice(0, 7)));
  const left = day ? PLATFORMS.filter((p) => !day.posted.includes(p)).length : 0;

  return (
    <>
      <PageTitle
        title={`${dayName(date)}, ${shortDate(date)}`}
        lead={`Hello ${profile?.name?.split(" ")[0] ?? ""}. ${!day ? "Your posts for today are on the way." : left === 0 ? "Everything is posted for today." : `${left === 1 ? "One post is" : `${left} posts are`} ready to go out today.`}`}
        action={
          <div className="flex flex-wrap gap-2">
            <Link href="/studio/proposals/new" className={btn.secondary}>
              <FilePlus2 size={15} aria-hidden /> New proposal
            </Link>
            <Link href="/studio/invoices/new" className={btn.secondary}>
              <ReceiptText size={15} aria-hidden /> New invoice
            </Link>
          </div>
        }
      />
      {plan.missing > 0 && (plan.canFill ? <AutoPlan missing={plan.missing} /> : <KeyNotice />)}

      {day && (
        <section aria-label="Today's post">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-accent-ink">{day.pillar}</p>
              <h2 className="mt-1 max-w-2xl text-2xl font-extrabold sm:text-3xl">{day.topic}</h2>
            </div>
            {hasGemini() && <NewIdeaButton date={date} posted={day.posted.length > 0} />}
          </div>
          <DayView day={{ date, captions: day.captions, comments: day.comments, media: day.media, posted: day.posted, version: String(day.updatedAt.getTime()) }} times={settings.postTimes} />
        </section>
      )}

      <section aria-label="Clients" className="mt-10">
        <h2 className="text-2xl font-extrabold">Clients</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Figure href="/studio/invoices" label="Waiting to be paid" value={sums(unpaid)} note={overdue.length ? `${overdue.length} overdue` : `${unpaid.length} sent`} alert={overdue.length > 0} />
          <Figure href="/studio/invoices" label="Paid this month" value={sums(paid)} note={`${paid.length} ${paid.length === 1 ? "invoice" : "invoices"}`} />
          <Figure href="/studio/proposals" label="Proposals waiting" value={String(waiting.length)} note={waiting.length ? sums(waiting) : "None sent"} />
        </div>
      </section>
    </>
  );
}

function Figure({ href, label, value, note, alert }: { href: string; label: string; value: string; note: string; alert?: boolean }) {
  return (
    <Link href={href} className="rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
      <Card className="h-full transition-colors hover:border-brand-500/50">
        <p className="text-sm text-muted">{label}</p>
        <p className="mt-2 break-words font-display text-2xl font-extrabold tabular-nums">{value}</p>
        <p className={alert ? "mt-1 text-sm font-medium text-red-600 dark:text-red-400" : "mt-1 text-sm text-muted"}>{note}</p>
      </Card>
    </Link>
  );
}
