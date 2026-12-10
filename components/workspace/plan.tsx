"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Loader2, PenLine, RefreshCw, Sparkles } from "lucide-react";
import { useToast } from "@/components/admin/ui/toast";
import { newIdea, planWeek } from "@/lib/actions/workspace-content";
import { btn, field, Labeled } from "./ui";

/** Writes the missing posts as soon as the page opens, so they're ready to copy. */
export function AutoPlan({ missing }: { missing: number }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const ran = useRef(false);

  const run = () =>
    start(async () => {
      setError(null);
      const res = await planWeek().catch(() => ({ ok: false as const, message: "Your posts couldn't be prepared. Check your connection and try again." }));
      if (!res.ok) setError(res.message);
    });

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    run();
  }, []);

  if (!pending && !error) return null;
  return (
    <div role="status" className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-brand-500/40 bg-brand-500/10 px-4 py-3 text-sm">
      {pending ? (
        <>
          <Loader2 size={16} className="animate-spin" aria-hidden />
          Preparing posts for {missing === 1 ? "1 day" : `${missing} days`}. This can take a minute.
        </>
      ) : (
        <>
          <span className="flex-1">{error}</span>
          <button type="button" onClick={run} className={btn.secondary}>
            Try again
          </button>
        </>
      )}
    </div>
  );
}

export function KeyNotice() {
  return (
    <div className="mb-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm leading-relaxed">
      <strong className="font-semibold">New posts need your Gemini key.</strong> The ready-made first week is used up. Create a free key at{" "}
      <a href="https://aistudio.google.com/api-keys" target="_blank" rel="noreferrer" className="font-medium underline underline-offset-2">
        aistudio.google.com
      </a>{" "}
      and add it as <code className="font-mono text-xs">GEMINI_API_KEY</code>.
    </div>
  );
}

/** Writes the day's post, or replaces it, with a fresh idea or something that really happened. */
export function NewIdeaButton({ date, posted = false, empty = false }: { date: string; posted?: boolean; empty?: boolean }) {
  const Idea = empty ? Sparkles : RefreshCw;
  const [pending, start] = useTransition();
  const [story, setStory] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const { show } = useToast();

  const write = (own: string) => {
    if (posted && !window.confirm("You've already posted some of this. Replace it?")) return;
    start(async () => {
      const res = await newIdea(date, own).catch(() => ({ ok: false as const, message: "That didn't work. Try again." }));
      if (!res.ok) return show("error", res.message);
      dialog.current?.close();
      setStory("");
      show("success", own ? "Your story is ready" : empty ? "Your post is ready" : "New idea ready");
    });
  };

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" disabled={pending} className={btn.secondary} onClick={() => dialog.current?.showModal()}>
        <PenLine size={15} aria-hidden /> Tell my story
      </button>
      <button type="button" disabled={pending} className={empty ? btn.primary : btn.secondary} onClick={() => write("")}>
        {pending ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <Idea size={15} aria-hidden />}
        {pending ? "Writing…" : empty ? "Write this post" : "New idea"}
      </button>

      <dialog ref={dialog} aria-labelledby="story-title" className="m-auto w-[min(34rem,calc(100vw-2rem))] rounded-3xl border border-border bg-surface p-6 text-foreground backdrop:bg-black/60">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            write(story.trim());
          }}
        >
          <h2 id="story-title" className="mb-4 text-xl font-extrabold">
            What happened?
          </h2>
          <Labeled label="Your story, in your own words" hint={`${empty ? "It becomes this day's post." : "It replaces this day's post."} It goes to Gemini, so leave out client names, phone numbers and anything private.`}>
            <textarea
              value={story}
              onChange={(e) => setStory(e.target.value)}
              required
              minLength={20}
              maxLength={2000}
              rows={5}
              placeholder="I gave my portfolio a new look this week. Eric's website is what pushed me to do it."
              className={field}
            />
          </Labeled>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" className={btn.quiet} onClick={() => dialog.current?.close()}>
              Cancel
            </button>
            <button type="submit" disabled={pending} className={btn.primary}>
              {pending && <Loader2 size={15} className="animate-spin" aria-hidden />} {pending ? "Writing…" : "Write the post"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
