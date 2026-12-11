"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";

export type Step = { id: string; title: string; description: string; duration: string | null };

const ADVANCE_MS = 5200;

/** Click-through process steps that auto-advance while on screen. */
export function ProcessStepper({ steps }: { steps: Step[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-120px" });
  const reduce = useReducedMotion();
  const step = steps[active]!;

  useEffect(() => {
    if (!inView || paused || reduce || steps.length < 2) return;
    const id = setTimeout(() => setActive((a) => (a + 1) % steps.length), ADVANCE_MS);
    return () => clearTimeout(id);
  }, [active, inView, paused, reduce, steps.length]);

  return (
    <div
      ref={ref}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* Track */}
      <div className="relative">
        <div className="absolute left-0 right-0 top-[15px] hidden h-0.5 bg-[color:var(--border)] sm:block" />
        <motion.div
          className="absolute left-0 top-[15px] hidden h-0.5 bg-brand-500 sm:block"
          animate={{ width: steps.length > 1 ? `${(active / (steps.length - 1)) * 100}%` : "0%" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        />
        {/* Phones: equal columns so every step fits; only scrolls if there are too
            many. The padding gives the active step's ping room inside the scroller. */}
        <ol role="tablist" aria-label="Project steps" className="relative -my-4 flex overflow-x-auto py-4 no-scrollbar sm:my-0 sm:justify-between sm:gap-2 sm:overflow-visible sm:py-0">
          {steps.map((s, i) => {
            const on = i === active;
            const past = i < active;
            return (
              <li key={s.id} role="presentation" className="flex min-w-13 flex-1 flex-col items-center sm:min-w-0 sm:first:items-start sm:last:items-end">
                <button
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls="process-panel"
                  onClick={() => setActive(i)}
                  className="group flex flex-col items-center gap-2 sm:px-1 sm:first:items-start"
                >
                  <span
                    className={cn(
                      "relative flex size-8 items-center justify-center rounded-full border-2 font-mono text-[11px] font-semibold transition-colors",
                      on
                        ? "border-brand-500 bg-brand-500 text-ink-950"
                        : past
                          ? "border-brand-500 bg-[color:var(--background)] text-accent-ink"
                          : "border-[color:var(--border)] bg-[color:var(--background)] text-[color:var(--muted)] group-hover:border-brand-500/60"
                    )}
                  >
                    {on && !reduce && <span className="absolute inset-0 animate-ping rounded-full bg-brand-500/40" />}
                    {i + 1}
                  </span>
                  <span
                    className={cn(
                      "text-center font-mono text-[9px] uppercase leading-snug tracking-[0.02em] transition-colors sm:whitespace-nowrap sm:text-[10px] sm:leading-normal sm:tracking-[0.16em]",
                      on ? "text-[color:var(--foreground)]" : "text-[color:var(--muted)]"
                    )}
                  >
                    {s.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Panel */}
      <div
        id="process-panel"
        role="tabpanel"
        aria-live="polite"
        className="relative mx-auto mt-10 max-w-3xl overflow-hidden rounded-[2rem] border border-[color:var(--border)] bg-[color:var(--surface)] p-7 shadow-[0_30px_60px_-40px_rgb(0_0_0/0.4)] sm:p-10"
      >
        {/* Keyed so each step remounts with a fresh CSS entrance — no exit
            chaining that could leave the panel behind the active tab. */}
        <div
            key={step.id}
            className="grid animate-rise gap-6 [--rise-from:12px] sm:grid-cols-[auto_1fr] sm:items-start sm:gap-10"
          >
            <span
              aria-hidden
              className="font-display text-7xl font-extrabold leading-none tracking-[-0.05em] text-transparent [-webkit-text-stroke:1.5px_var(--color-brand-500)] sm:text-8xl"
            >
              {String(active + 1).padStart(2, "0")}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[color:var(--muted)]">
                <span>
                  Step {active + 1} of {steps.length}
                </span>
                {step.duration && (
                  <span className="rounded-full bg-brand-500/15 px-2 py-0.5 text-accent-ink">{step.duration}</span>
                )}
              </div>
              <h3 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">{step.title}</h3>
              <p className="mt-3 text-base leading-relaxed text-[color:var(--muted)]">{step.description}</p>
            </div>
        </div>

        {/* Auto-advance timer */}
        {!reduce && steps.length > 1 && (
          <motion.div
            key={`${active}-${paused}-${inView}`}
            aria-hidden
            className="absolute bottom-0 left-0 h-1 bg-brand-500/70"
            initial={{ width: "0%" }}
            animate={{ width: inView && !paused ? "100%" : "0%" }}
            transition={{ duration: inView && !paused ? ADVANCE_MS / 1000 : 0, ease: "linear" }}
          />
        )}
      </div>
    </div>
  );
}
