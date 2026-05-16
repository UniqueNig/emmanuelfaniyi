import Image from "next/image";
import { cn } from "@/lib/cn";

type Props = {
  name: string;
  iconUrl?: string | null;
  className?: string;
};

export function SkillBadge({ name, iconUrl, className }: Props) {
  return (
    <div
      className={cn(
        "group inline-flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-3 py-1.5 text-sm transition-colors hover:border-brand-500/40",
        className
      )}
    >
      {iconUrl ? (
        <Image
          src={iconUrl}
          alt=""
          width={16}
          height={16}
          className="size-4 transition-transform group-hover:scale-110"
          unoptimized
        />
      ) : (
        <span className="inline-block size-1.5 rounded-full bg-brand-500" />
      )}
      <span>{name}</span>
    </div>
  );
}

export function SkillTile({ name, iconUrl }: Props) {
  return (
    <div className="group flex flex-col items-center justify-center gap-3 rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-6 transition-all hover:-translate-y-1 hover:border-brand-500/40 hover:shadow-glow">
      <div className="flex size-12 items-center justify-center">
        {iconUrl ? (
          <Image
            src={iconUrl}
            alt={name}
            width={48}
            height={48}
            className="size-10 transition-transform group-hover:scale-110"
            unoptimized
          />
        ) : (
          <span className="text-lg font-semibold text-brand-500">{name[0]}</span>
        )}
      </div>
      <span className="text-center text-sm font-medium">{name}</span>
    </div>
  );
}
