"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { DESIGNS, type DesignKey } from "@/lib/designs";
import { updateDesignAction, type DesignState } from "@/lib/actions/theme";
import { useToast } from "@/components/admin/ui/toast";
import { cn } from "@/lib/cn";

const idle: DesignState = { status: "idle" };

/** Classic / Studio switch for the public portfolio. Saves instantly. */
export function DesignPicker({ current }: { current: DesignKey }) {
  const [selected, setSelected] = useState<DesignKey>(current);
  const [pending, start] = useTransition();
  const { show } = useToast();
  const router = useRouter();

  const onPick = (key: DesignKey) => {
    if (key === selected) return;
    setSelected(key);
    const fd = new FormData();
    fd.set("design", key);
    start(async () => {
      const result = await updateDesignAction(idle, fd);
      if (result.status === "error") {
        show("error", result.message);
        setSelected(current);
      } else if (result.status === "success") {
        show("success", result.message);
        router.refresh();
      }
    });
  };

  return (
    <section className="flex flex-col gap-5 rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-6">
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[color:var(--muted)]">
          Design
        </h2>
        <p className="mt-1 text-xs text-[color:var(--muted)]">
          The page layout of your public portfolio. Studio uses the price and
          timeline on each service, plus your FAQ and process steps.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Design">
        {DESIGNS.map((d) => {
          const on = selected === d.key;
          return (
            <button
              key={d.key}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={pending}
              onClick={() => onPick(d.key)}
              className={cn(
                "flex items-start gap-3 rounded-lg border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                on
                  ? "border-brand-500 bg-brand-500/5"
                  : "border-[color:var(--border)] hover:border-brand-500/40"
              )}
            >
              <span
                className={cn(
                  "mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full border",
                  on ? "border-brand-500 bg-brand-500 text-white" : "border-[color:var(--border)]"
                )}
              >
                {on && <Check size={10} strokeWidth={3} />}
              </span>
              <span>
                <span className="block text-sm font-semibold">{d.label}</span>
                <span className="mt-0.5 block text-xs text-[color:var(--muted)]">
                  {d.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
