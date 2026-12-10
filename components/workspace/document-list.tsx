import Link from "next/link";
import { isOverdue, type StudioDoc } from "@/lib/workspace/documents";
import { money, shortDate } from "@/lib/workspace/format";
import { StatusPill } from "./ui";

export function DocumentList({ docs }: { docs: StudioDoc[] }) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-3xl border border-border bg-surface">
      {docs.map((d) => (
        <li key={d.id}>
          <Link
            href={`/studio/${d.kind}s/${d.id}`}
            className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-4 transition-colors hover:bg-brand-500/5 focus-visible:bg-brand-500/10 focus-visible:outline-none sm:grid-cols-[6rem_1fr_7rem_8rem] sm:px-6"
          >
            <span className="hidden text-sm text-muted sm:block">{d.number}</span>
            <span className="min-w-0">
              <span className="block truncate font-semibold">{d.clientCompany || d.clientName}</span>
              <span className="block truncate text-sm text-muted">{d.title}</span>
            </span>
            <span className="row-span-2 text-right text-base font-bold tabular-nums sm:order-last sm:row-span-1">{money(d.total, d.currency)}</span>
            <span className="flex flex-wrap items-center gap-2 text-xs text-muted sm:flex-col sm:items-start sm:gap-1">
              <StatusPill status={isOverdue(d) ? "overdue" : d.status} />
              {d.kind === "invoice" ? (d.status === "paid" && d.paidDate ? `Paid ${shortDate(d.paidDate)}` : `Due ${shortDate(d.dueDate)}`) : `Valid to ${shortDate(d.dueDate)}`}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
