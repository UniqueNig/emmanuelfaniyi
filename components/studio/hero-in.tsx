import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Fade-and-lift for above-the-fold content. Pure CSS, so the hero paints
 * without waiting for JavaScript (the scroll reveals further down use
 * framer-motion instead). Pass `solid` for a page's main headline: it slides
 * without starting invisible, so it counts as painted straight away (Largest
 * Contentful Paint ignores text while it is fully transparent).
 */
export function HeroIn({
  children,
  delay = 0,
  y = 24,
  solid = false,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  solid?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(solid ? "animate-lift" : "animate-rise", className)}
      style={{ animationDelay: `${delay}s`, "--rise-from": `${y}px` } as CSSProperties}
    >
      {children}
    </div>
  );
}
