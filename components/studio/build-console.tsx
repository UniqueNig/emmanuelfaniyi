"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { Check, RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";

export type ConsoleLine = { label: string; value: string; done?: boolean };

const CHAR_MS = 14;
const LINE_PAUSE_MS = 260;

/**
 * Terminal card that "builds" the owner's stack line by line when it scrolls
 * into view. Tilts toward the cursor; "Run again" replays it.
 */
export function BuildConsole({ command, lines }: { command: string; lines: ConsoleLine[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduce = useReducedMotion();
  // Everything typed so far, counted in characters across all rows (command first).
  const rows = [command, ...lines.map((l) => `${l.label}${l.value}`)];
  const total = rows.reduce((n, r) => n + r.length, 0);
  const [progress, setTyped] = useState(0);
  const [run, setRun] = useState(0);
  // Reduced motion: show the finished build straight away.
  const typed = reduce ? total : progress;
  const done = typed >= total;

  const replay = () => {
    setTyped(0);
    setRun((r) => r + 1);
  };

  useEffect(() => {
    if (!inView || reduce) return;
    let count = 0;
    let timer: ReturnType<typeof setTimeout>;
    const ends = rows.reduce<number[]>((acc, r) => [...acc, (acc.at(-1) ?? 0) + r.length], []);
    const step = () => {
      count += 1;
      setTyped(count);
      if (count >= total) return;
      timer = setTimeout(step, ends.includes(count) ? LINE_PAUSE_MS : CHAR_MS);
    };
    timer = setTimeout(step, 400);
    return () => clearTimeout(timer);
    // rows/total derive from props; replay is driven by `run`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, run, total]);

  // Gentle tilt toward the pointer.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [5, -5]), { stiffness: 120, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-7, 7]), { stiffness: 120, damping: 18 });

  const onMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== "mouse") return;
      const r = e.currentTarget.getBoundingClientRect();
      mx.set((e.clientX - r.left) / r.width - 0.5);
      my.set((e.clientY - r.top) / r.height - 0.5);
    },
    [mx, my]
  );

  // Slice the typed count into each row.
  let left = typed;
  const shown = rows.map((r) => {
    const n = Math.max(0, Math.min(r.length, left));
    left -= r.length;
    return n;
  });
  const activeRow = shown.findIndex((n, i) => n < rows[i]!.length);

  return (
    <div ref={ref} className="[perspective:1200px]" onPointerMove={onMove} onPointerLeave={() => { mx.set(0); my.set(0); }}>
      <motion.div
        style={{ rotateX: rx, rotateY: ry }}
        className="relative overflow-hidden rounded-3xl border border-band-border bg-band text-band-fg shadow-[0_40px_80px_-40px_rgb(0_0_0/0.6)]"
      >
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -inset-12 bg-band-grid opacity-40" />
          <div
            className="absolute inset-0"
            style={{ background: "radial-gradient(420px 260px at 90% 0%, color-mix(in oklab, var(--color-brand-500) 25%, transparent), transparent 70%)" }}
          />
          <div className="absolute inset-x-0 top-0 h-px animate-scan bg-linear-to-r from-transparent via-brand-400 to-transparent [--scan-distance:360px]" />
        </div>

        {/* Window bar */}
        <div className="relative flex items-center justify-between border-b border-band-border px-4 py-3">
          <div className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-[#ff5f57]" />
            <span className="size-2.5 rounded-full bg-[#febc2e]" />
            <span className="size-2.5 rounded-full bg-[#28c840]" />
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-band-muted">~/your-next-build</span>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] transition-colors",
              done ? "bg-brand-500 text-ink-950" : "bg-band-2 text-band-muted"
            )}
          >
            {done ? <Check size={10} strokeWidth={3} /> : <span className="size-1.5 animate-pulse rounded-full bg-brand-400" />}
            {done ? "Live" : "Building"}
          </span>
        </div>

        {/* Output */}
        <div className="relative min-h-[236px] px-5 py-5 font-mono text-[12.5px] leading-7 [font-variant-ligatures:none] sm:text-[13px]" aria-live="off">
          <p className="sr-only">
            {command}. {lines.map((l) => `${l.label.trim()}: ${l.value}`).join(". ")}
          </p>
          <div aria-hidden>
            <p>
              <span className="text-brand-400">$ </span>
              {command.slice(0, shown[0])}
              {activeRow === 0 && <Caret />}
            </p>
            {lines.map((l, i) => {
              const n = shown[i + 1]!;
              if (n === 0 && activeRow !== i + 1) return null;
              const labelPart = `${l.label}${l.value}`.slice(0, n);
              const label = labelPart.slice(0, l.label.length);
              const value = labelPart.slice(l.label.length);
              return (
                <p key={l.label} className="flex">
                  <span className={cn("shrink-0 whitespace-pre", l.done ? "text-brand-400" : "text-band-muted")}>{label}</span>
                  <span className={cn(l.done && "font-semibold text-band-fg")}>
                    {value}
                    {activeRow === i + 1 && <Caret />}
                  </span>
                </p>
              );
            })}
            {done && <Caret />}
          </div>
        </div>

        {/* Progress + replay */}
        <div className="relative flex items-center gap-3 border-t border-band-border px-4 py-3">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-band-2">
            <div
              className="h-full rounded-full bg-brand-500 transition-[width] duration-150 ease-linear"
              style={{ width: `${total ? (typed / total) * 100 : 0}%` }}
            />
          </div>
          <button
            type="button"
            onClick={replay}
            disabled={!done}
            className="inline-flex items-center gap-1.5 rounded-full border border-band-border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-band-muted transition-colors hover:border-brand-500/60 hover:text-band-fg disabled:opacity-40"
          >
            <RotateCcw size={11} />
            Run again
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function Caret() {
  return <span className="ml-0.5 inline-block h-[1.05em] w-[0.55em] translate-y-[0.2em] animate-blink bg-brand-400" />;
}
