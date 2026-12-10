import { Camera, Clapperboard, ImageIcon, MonitorSmartphone } from "lucide-react";
import { cn } from "@/lib/cn";
import { MEDIA_LABEL, type MediaType } from "@/lib/workspace/types";

const ICON: Record<MediaType, typeof ImageIcon> = { graphic: ImageIcon, screenshot: MonitorSmartphone, photo: Camera, video: Clapperboard };

export function MediaIcon({ type, size, className }: { type: MediaType; size: number; className?: string }) {
  const Icon = ICON[type];
  return <Icon size={size} className={className} aria-hidden />;
}

/** The kind of media a post needs. The owner's own photo stands out: it's the one they must prepare. */
export function MediaTag({ type }: { type: MediaType }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold", type === "photo" ? "bg-amber-500/20 text-amber-800 dark:text-amber-200" : "bg-border/70")}>
      <MediaIcon type={type} size={13} /> {MEDIA_LABEL[type]}
    </span>
  );
}
