"use client";

import Image from "next/image";
import { useEffect } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";

const STRAP = 110; // px from the anchor to the badge clip, at rest

type Props = {
  name: string;
  title: string;
  avatarUrl?: string | null;
  rows: { label: string; value: string }[];
  /** Inline SVG markup for the QR code (generated server-side). */
  qrSvg?: string | null;
  qrCaption?: string;
};

/**
 * Staff-style ID badge on a lanyard. Drag it anywhere; it springs back and
 * swings, and the strap stretches to follow it.
 */
export function IdBadge({ name, title, avatarUrl, rows, qrSvg, qrCaption }: Props) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sway = useMotionValue(0);

  // Strap: from the fixed anchor to the badge's clip point (x, STRAP + y).
  const strapLength = useTransform([x, y], ([dx, dy]: number[]) => Math.hypot(dx!, STRAP + dy!));
  const strapAngle = useTransform([x, y], ([dx, dy]: number[]) => (-Math.atan2(dx!, STRAP + dy!) * 180) / Math.PI);
  // The badge leans with the drag and sways gently while idle.
  const rotate = useTransform([x, sway], ([dx, s]: number[]) => Math.max(-18, Math.min(18, dx! / 12)) + s!);

  useEffect(() => {
    if (reduce) return;
    const controls = animate(sway, [-1.6, 1.6], {
      duration: 3.2,
      repeat: Infinity,
      repeatType: "mirror",
      ease: "easeInOut",
    });
    return () => controls.stop();
  }, [reduce, sway]);

  return (
    <div className="relative mx-auto flex h-[670px] w-full max-w-[340px] justify-center select-none">
      {/* Anchor + strap */}
      <span aria-hidden className="absolute left-1/2 top-0 z-20 size-4 -translate-x-1/2 rounded-full border-4 border-[color:var(--foreground)] bg-[color:var(--background)]" />
      <motion.span
        aria-hidden
        style={{ height: strapLength, rotate: strapAngle }}
        className="absolute left-1/2 top-2 z-0 -ml-[13px] w-[26px] origin-top overflow-hidden rounded-b-sm bg-brand-500"
      >
        <span className="absolute inset-0 flex justify-center pt-2 font-mono text-[9px] font-semibold uppercase tracking-[0.3em] text-ink-950/70 [writing-mode:vertical-rl]">
          {`${name} · `.repeat(4)}
        </span>
      </motion.span>

      <motion.div
        drag
        dragSnapToOrigin
        dragElastic={0.55}
        dragTransition={{ bounceStiffness: 260, bounceDamping: 9 }}
        whileDrag={{ cursor: "grabbing", scale: 1.02 }}
        style={{ x, y, rotate, top: STRAP }}
        className="absolute z-10 w-[290px] origin-top cursor-grab touch-none"
      >
        {/* Clip */}
        <span aria-hidden className="absolute -top-5 left-1/2 h-7 w-12 -translate-x-1/2 rounded-md border-2 border-ink-400 bg-ink-200 shadow-sm">
          <span className="absolute left-1/2 top-1.5 h-1.5 w-6 -translate-x-1/2 rounded-full bg-ink-400" />
        </span>

        <div className="overflow-hidden rounded-[1.4rem] border border-ink-200 bg-white text-ink-950 shadow-[0_40px_70px_-35px_rgb(0_0_0/0.55)]">
          <div className="flex items-center justify-between bg-ink-950 px-4 pb-2.5 pt-4 font-mono text-[9px] uppercase tracking-[0.2em] text-ink-200">
            <span>{title}</span>
            <span className="h-1.5 w-10 rounded-full bg-ink-700" aria-hidden />
          </div>

          <div className="p-4">
            {avatarUrl && (
              <div className="relative aspect-[5/4] overflow-hidden rounded-xl bg-ink-100">
                <Image src={avatarUrl} alt={`${name}, ${title}`} fill sizes="260px" draggable={false} className="object-cover" />
                <span className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-full bg-ink-950/80 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-white backdrop-blur">
                  <span className="size-1.5 rounded-full bg-brand-400" />
                  Open to work
                </span>
              </div>
            )}

            <p className="mt-4 font-display text-2xl font-extrabold leading-none tracking-[-0.03em]">{name}</p>
            <p className="mt-1 text-sm font-semibold text-brand-600">{title}</p>

            <dl className="mt-4 divide-y divide-ink-100 border-y border-ink-100 font-mono text-[10px] uppercase tracking-[0.12em]">
              {rows.map((r) => (
                <div key={r.label} className="flex justify-between py-1.5">
                  <dt className="text-ink-500">{r.label}</dt>
                  <dd className="font-semibold">{r.value}</dd>
                </div>
              ))}
            </dl>

            {qrSvg && (
              <div className="mt-3 flex items-center gap-3">
                <span
                  className="block size-16 shrink-0 [&_svg]:size-full"
                  aria-hidden
                  dangerouslySetInnerHTML={{ __html: qrSvg }}
                />
                <p className="font-mono text-[9px] uppercase leading-relaxed tracking-[0.14em] text-ink-500 break-all">
                  {qrCaption}
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      <p className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.18em] text-[color:var(--muted)]">
        ← drag the badge →
      </p>
    </div>
  );
}
