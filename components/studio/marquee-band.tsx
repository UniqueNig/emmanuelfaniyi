import { Fragment } from "react";
import { cn } from "@/lib/cn";

/** Two counter-scrolling strips: services in display type, skills in mono. */
export function MarqueeBand({ services, skills }: { services: string[]; skills: string[] }) {
  if (services.length === 0 && skills.length === 0) return null;
  return (
    <section
      aria-label="What I do"
      className="relative overflow-hidden border-y border-band-border bg-band py-6 text-band-fg [--marquee-duration:46s]"
    >
      <div className="flex flex-col gap-4">
        {services.length > 0 && (
          <Strip items={services} className="font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-5xl" />
        )}
        {skills.length > 0 && (
          <Strip
            items={skills}
            reverse
            className="font-mono text-xs uppercase tracking-[0.2em] text-band-muted sm:text-sm"
          />
        )}
      </div>
    </section>
  );
}

function Strip({ items, reverse, className }: { items: string[]; reverse?: boolean; className?: string }) {
  // Repeat short lists so one copy is wider than the viewport, then render
  // that copy twice: the -50% keyframe lands exactly on the seam.
  const base = items.length < 8 ? [...items, ...items, ...items] : items;
  return (
    <div className="group mask-fade-x overflow-hidden" aria-hidden={reverse ? true : undefined}>
      <div
        className={cn(
          "flex w-max group-hover:[animation-play-state:paused]",
          reverse ? "animate-marquee-reverse" : "animate-marquee"
        )}
      >
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1 ? true : undefined}
            className={cn("flex shrink-0 items-center gap-6 pr-6 sm:gap-10 sm:pr-10", className)}
          >
            {base.map((item, i) => (
              <Fragment key={`${item}-${i}`}>
                <li className="whitespace-nowrap">{item}</li>
                <li aria-hidden className={cn("text-brand-400", reverse ? "text-[0.7em]" : "text-[0.55em]")}>
                  ✦
                </li>
              </Fragment>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
