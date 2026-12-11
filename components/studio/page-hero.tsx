import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Eyebrow } from "./primitives";
import { HeroIn } from "./hero-in";

/**
 * Header for the Studio inner pages: badge chip, large two-tone title and an
 * intro, over the same dot grid and accent glow as the home hero.
 */
export function PageHero({
  badge,
  label,
  lead,
  accent,
  intro,
  children,
  aside,
  asideLeft,
  className,
}: {
  badge: string;
  label: string;
  lead: ReactNode;
  accent?: ReactNode;
  intro?: ReactNode;
  /** Actions or filters under the intro. */
  children?: ReactNode;
  /** Optional right-hand column (a card, the ID badge...). */
  aside?: ReactNode;
  /** Put the aside on the left on large screens (it still stacks after the text on mobile). */
  asideLeft?: boolean;
  className?: string;
}) {
  return (
    <section className={cn("relative isolate overflow-hidden", className)}>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-dots [mask-image:radial-gradient(ellipse_70%_70%_at_30%_20%,#000,transparent)]" />
        <div
          className="absolute -right-48 -top-48 size-[620px] rounded-full opacity-50"
          style={{ background: "radial-gradient(circle, color-mix(in oklab, var(--color-brand-500) 35%, transparent), color-mix(in oklab, var(--color-brand-500) 12%, transparent) 38%, transparent 70%)" }}
        />
      </div>

      <div
        className={cn(
          "mx-auto max-w-6xl px-6 pb-14 pt-12 md:pb-20 md:pt-20",
          aside && "grid gap-12 lg:items-center lg:gap-16",
          aside && (asideLeft ? "lg:grid-cols-[360px_1fr]" : "lg:grid-cols-[1fr_auto]")
        )}
      >
        <div className={cn("min-w-0", asideLeft && "lg:order-2")}>
          <HeroIn>
            <Eyebrow badge={badge}>{label}</Eyebrow>
          </HeroIn>
          <HeroIn delay={0.08} solid>
            <h1
              className={cn(
                "mt-6 text-[2.9rem] font-extrabold leading-[0.95]",
                asideLeft ? "sm:text-6xl lg:text-[4rem]" : "sm:text-7xl lg:text-[5.4rem]"
              )}
            >
              {lead}
              {accent && (
                <>
                  <br />
                  <span className="text-accent-ink">{accent}</span>
                </>
              )}
            </h1>
          </HeroIn>
          {intro && (
            <HeroIn delay={0.16}>
              <div className="mt-7 max-w-2xl text-base leading-relaxed text-[color:var(--muted)] sm:text-lg">{intro}</div>
            </HeroIn>
          )}
          {children && <HeroIn delay={0.24}>{children}</HeroIn>}
        </div>
        {aside && (
          <HeroIn delay={0.2} className={cn(asideLeft && "lg:order-1")}>
            {aside}
          </HeroIn>
        )}
      </div>
    </section>
  );
}
