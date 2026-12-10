import Link from "next/link";
import type { Settings } from "@/lib/workspace/owner";
import type { Currency } from "@/lib/workspace/types";

/** Warns before an invoice goes out with no way to pay it. */
export function PaymentNotice({ settings, currency }: { settings: Settings; currency: Currency }) {
  const ready = currency === "USD" ? settings.usdDetails : settings.accountNumber;
  if (ready) return null;
  return (
    <p className="mb-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm leading-relaxed">
      Your {currency === "USD" ? "dollar" : "bank"} details aren&apos;t set, so the PDF won&apos;t say how to pay.{" "}
      <Link href="/studio/settings" className="font-semibold underline underline-offset-2">
        Add them in settings
      </Link>
    </p>
  );
}
