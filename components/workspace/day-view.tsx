"use client";

import { useEffect, useState, useTransition } from "react";
import { Camera, Check, Copy, Download, ExternalLink, Loader2, Pencil } from "lucide-react";
import { useToast } from "@/components/admin/ui/toast";
import { markPosted, saveCaption } from "@/lib/actions/workspace-content";
import { cn } from "@/lib/cn";
import { clock } from "@/lib/workspace/format";
import { GRAPHIC_SIZES, PLATFORM_LABEL, PLATFORMS, type Captions, type GraphicSize, type Media, type Platform } from "@/lib/workspace/types";
import { MediaTag } from "./media-tag";
import { btn, Card, CardTitle, field } from "./ui";

/** X opens with the caption filled in. The others don't allow that, so they open ready to paste. */
const openUrl: Record<Platform, (text: string) => string> = {
  linkedin: () => "https://www.linkedin.com/feed/",
  facebook: () => "https://www.facebook.com/",
  x: (text) => `https://x.com/intent/post?text=${encodeURIComponent(text)}`,
  instagram: () => "https://www.instagram.com/",
};

/** X counts every link as 23 characters. */
const xLength = (text: string) => [...text.replace(/\b(?:https?:\/\/)?[\w-]+(?:\.[\w-]+)*\.(?:app|com|org|net|ng|dev|io)(?:\/\S*)?/g, "x".repeat(23))].length;

type Day = { date: string; captions: Captions; comments: string[]; media: Media; posted: string[]; version: string };

export function DayView({ day, times }: { day: Day; times: Record<Platform, string> }) {
  const order = [...PLATFORMS].sort((a, b) => times[a].localeCompare(times[b]));
  return (
    <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-start">
      <div className="grid gap-6">
        <CaptionsPanel day={day} times={times} order={order} />
        {day.comments.length > 0 && <CommentsPanel comments={day.comments} />}
      </div>
      <MediaPanel day={day} />
    </div>
  );
}

function CaptionsPanel({ day, times, order }: { day: Day; times: Record<Platform, string>; order: Platform[] }) {
  const [active, setActive] = useState<Platform>(order.find((p) => !day.posted.includes(p)) ?? order[0]);
  const [draft, setDraft] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();
  const { show } = useToast();
  const text = day.captions[active];
  const posted = day.posted.includes(active);
  const shown = draft ?? text;

  const choose = (p: Platform) => {
    if (draft !== null && draft !== text && !window.confirm("Leave without saving your changes to this caption?")) return;
    setActive(p);
    setDraft(null);
    setCopied(false);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      show("error", "Your browser blocked copying. Select the text and copy it instead.");
    }
  };
  const run = (action: () => Promise<{ ok: boolean; message?: string }>, done?: () => void) =>
    start(async () => {
      const res = await action().catch(() => ({ ok: false, message: "That didn't save. Try again." }));
      if (res.ok) done?.();
      else show("error", res.message ?? "That didn't save. Try again.");
    });

  return (
    <Card>
      <CardTitle>Captions</CardTitle>
      <div role="tablist" aria-label="Platform" className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {order.map((p) => {
          const done = day.posted.includes(p);
          return (
            <button
              key={p}
              type="button"
              role="tab"
              id={`tab-${p}`}
              aria-selected={active === p}
              aria-controls="caption-panel"
              onClick={() => choose(p)}
              className={cn(
                "flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
                active === p ? "border-brand-500 bg-brand-500/10" : "border-border hover:border-brand-500/50"
              )}
            >
              <span>
                <span className="block text-sm font-semibold">{PLATFORM_LABEL[p]}</span>
                <span className="mt-0.5 block text-xs text-muted">{done ? "Posted" : clock(times[p])}</span>
              </span>
              {done && (
                <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-500 text-ink-950">
                  <Check size={12} strokeWidth={3} aria-hidden />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id="caption-panel" aria-labelledby={`tab-${active}`} className="mt-4">
        {draft === null ? (
          <p className="whitespace-pre-wrap break-words rounded-2xl bg-background p-4 text-[15px] leading-relaxed">{text}</p>
        ) : (
          <textarea aria-label={`${PLATFORM_LABEL[active]} caption`} value={draft} onChange={(e) => setDraft(e.target.value)} rows={14} autoFocus className={cn(field, "resize-y rounded-2xl p-4 leading-relaxed")} />
        )}
        {active === "x" && (
          <p className={cn("mt-2 text-xs", xLength(shown) > 280 ? "font-medium text-red-600 dark:text-red-400" : "text-muted")}>
            {xLength(shown)} of 280 characters{xLength(shown) > 280 && ". Shorten it before you post."}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {draft === null ? (
            <>
              <button type="button" onClick={copy} className={btn.primary}>
                {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
                <span aria-live="polite">{copied ? "Copied" : "Copy caption"}</span>
              </button>
              <a href={openUrl[active](text)} target="_blank" rel="noreferrer" className={btn.secondary}>
                Open {PLATFORM_LABEL[active]} <ExternalLink size={14} aria-hidden />
              </a>
              <button type="button" disabled={pending} onClick={() => run(() => markPosted(day.date, active, !posted))} className={btn.secondary}>
                {pending ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <Check size={15} aria-hidden />}
                {posted ? "Undo posted" : "Mark as posted"}
              </button>
              <button type="button" onClick={() => setDraft(text)} className={btn.quiet}>
                <Pencil size={14} aria-hidden /> Edit
              </button>
            </>
          ) : (
            <>
              <button type="button" disabled={pending} onClick={() => run(() => saveCaption(day.date, active, draft), () => setDraft(null))} className={btn.primary}>
                {pending && <Loader2 size={15} className="animate-spin" aria-hidden />} Save caption
              </button>
              <button type="button" onClick={() => setDraft(null)} className={btn.quiet}>
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}

function CommentsPanel({ comments }: { comments: string[] }) {
  const [copied, setCopied] = useState<number | null>(null);
  const { show } = useToast();
  const copy = async (i: number) => {
    try {
      await navigator.clipboard.writeText(comments[i]);
      setCopied(i);
      setTimeout(() => setCopied((c) => (c === i ? null : c)), 2500);
    } catch {
      show("error", "Your browser blocked copying. Select the text and copy it instead.");
    }
  };

  return (
    <Card>
      <CardTitle>Comments to post under it</CardTitle>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Post the first one straight after your post. Add the others one at a time through the day, and always reply to people first. They work on all four platforms.
      </p>
      <ol className="mt-4 flex flex-col gap-2">
        {comments.map((c, i) => (
          <li key={i} className="flex items-start gap-3 rounded-2xl bg-background p-4">
            <p className="min-w-0 flex-1 break-words text-[15px] leading-relaxed">{c}</p>
            <button type="button" onClick={() => copy(i)} aria-label={`Copy comment ${i + 1}`} className={cn(btn.secondary, "shrink-0 px-3")}>
              {copied === i ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
              <span aria-live="polite">{copied === i ? "Copied" : "Copy"}</span>
            </button>
          </li>
        ))}
      </ol>
    </Card>
  );
}

/** Phone photos are too big to send as they are, so this makes a copy that is large enough to post. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const ratio = Math.min(1, 2200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * ratio);
  canvas.height = Math.round(bitmap.height * ratio);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("No picture"))), "image/jpeg", 0.85));
}

function MediaPanel({ day }: { day: Day }) {
  const { media } = day;
  const [size, setSize] = useState<GraphicSize>("portrait");
  const [loaded, setLoaded] = useState<string | null>(null);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [made, setMade] = useState<{ photo: Blob; size: GraphicSize; url: string } | null>(null);
  const { show } = useToast();
  const own = media.type === "photo";
  const link = `/studio/graphic/${day.date}?size=${size}&v=${encodeURIComponent(day.version)}`;
  // Null while the graphic is being made from the owner's own photo.
  const src = !photo ? link : made?.photo === photo && made.size === size ? made.url : null;
  const { width, height, use } = GRAPHIC_SIZES[size];

  useEffect(() => {
    if (!photo) return;
    const stop = new AbortController();
    let url: string | null = null;
    (async () => {
      try {
        const res = await fetch(link, { method: "POST", body: photo, signal: stop.signal });
        if (!res.ok || res.headers.get("content-type") !== "image/png") throw new Error(String(res.status));
        const blob = await res.blob();
        if (stop.signal.aborted) return;
        url = URL.createObjectURL(blob);
        setMade({ photo, size, url });
      } catch {
        if (stop.signal.aborted) return;
        setPhoto(null);
        show("error", "That photo didn't work. Try another one, or take a screenshot of it and use that.");
      }
    })();
    return () => {
      stop.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [photo, link, size, show]);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    try {
      setPhoto(await shrink(file));
    } catch {
      show("error", "Your browser can't open that photo. Take a screenshot of it and use that instead.");
    }
  };

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <CardTitle>What to post with it</CardTitle>
        <MediaTag type={media.type} />
      </div>

      {own && (
        <p className="mt-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm font-medium">
          This one shows you. It uses your usual photo, so add a new one when you can.
        </p>
      )}
      <p className="mt-4 text-sm leading-relaxed text-muted">{media.brief}</p>

      {media.shots.length > 0 && (
        <ol className="mt-5 flex flex-col gap-3">
          {media.shots.map((s, i) => (
            <li key={i} className="flex gap-3 rounded-2xl bg-background p-4 text-sm leading-relaxed">
              <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-ink-950">{i + 1}</span>
              <span>
                <span className="block text-muted">Show: {s.show}</span>
                <span className="mt-1 block font-medium">Say: “{s.say}”</span>
              </span>
            </li>
          ))}
        </ol>
      )}

      <h3 className="mt-6 text-sm font-semibold">{media.type === "video" ? "Cover for the video" : "Ready to download"}</h3>
      {own && (
        <div className="mt-3 flex flex-wrap gap-2">
          <label className={cn(btn.secondary, "cursor-pointer focus-within:ring-2 focus-within:ring-brand-500")}>
            <Camera size={15} aria-hidden /> {photo ? "Change photo" : "Add a new photo"}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                void pick(e.target.files?.[0]);
                // Lets the same photo be picked again.
                e.target.value = "";
              }}
            />
          </label>
          {photo && (
            <button type="button" onClick={() => setPhoto(null)} className={btn.quiet}>
              Use my usual photo
            </button>
          )}
        </div>
      )}
      <div className="mt-3 flex gap-1.5" role="group" aria-label="Graphic size">
        {(Object.keys(GRAPHIC_SIZES) as GraphicSize[]).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={size === s}
            onClick={() => setSize(s)}
            className={cn("min-h-9 flex-1 rounded-full border px-3 text-xs font-semibold transition-colors", size === s ? "border-brand-500 bg-brand-500/10" : "border-border text-muted hover:text-foreground")}
          >
            {GRAPHIC_SIZES[s].label}
          </button>
        ))}
      </div>
      <div className={cn("relative mt-3 overflow-hidden rounded-2xl border border-border bg-border/50", (!src || loaded !== src) && "skeleton")} style={{ aspectRatio: `${width} / ${height}` }}>
        {/* A private, generated image, so next/image can't fetch it. */}
        {src && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            src={src}
            // Catches images that finished loading before the page became interactive.
            ref={(el) => {
              if (el?.complete && el.naturalWidth) setLoaded(src);
            }}
            alt={`Graphic: ${media.headline}`}
            onLoad={() => setLoaded(src)}
            className={cn("absolute inset-0 size-full transition-opacity", loaded === src ? "opacity-100" : "opacity-0")}
          />
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted">Best for {use}</p>
        {src ? (
          <a href={photo ? src : `${link}&download=1`} download={`post-${day.date}-${size}.png`} className={btn.primary}>
            <Download size={15} aria-hidden /> Download
          </a>
        ) : (
          <button type="button" disabled className={btn.primary}>
            <Loader2 size={15} className="animate-spin" aria-hidden /> Making it
          </button>
        )}
      </div>
    </Card>
  );
}
