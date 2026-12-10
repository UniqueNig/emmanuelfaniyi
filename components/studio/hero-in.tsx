import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Fade-and-lift for above-the-fold content. Pure CSS, so the hero paints
 * without waiting for JavaScript (the scroll reveals further down use
 * framer-motion instead).
 */
export function HeroIn({
  children,
  delay = 0,
  y = 24,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <div
      className={cn("animate-rise", className)}
      style={{ animationDelay: `${delay}s`, "--rise-from": `${y}px` } as CSSProperties}
    >
      {children}
    </div>
  );
}
