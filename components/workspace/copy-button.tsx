"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { useToast } from "@/components/admin/ui/toast";
import { cn } from "@/lib/cn";
import { btn } from "./ui";

/** The older way to copy. It needs no permission, so it works where the newer one is blocked. */
function copyFromPage(text: string): boolean {
  const before = document.activeElement;
  const box = document.createElement("textarea");
  box.value = text;
  box.readOnly = true;
  // 16px stops iOS zooming in, and a fixed box stops the page from scrolling.
  box.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
  document.body.append(box);
  box.focus({ preventScroll: true });
  box.setSelectionRange(0, text.length);
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    box.remove();
    if (before instanceof HTMLElement) before.focus({ preventScroll: true });
  }
}

async function copyText(text: string): Promise<boolean> {
  try {
    // Some browsers inside other apps never answer, so this doesn't wait for long.
    await Promise.race([navigator.clipboard.writeText(text), new Promise((_, reject) => setTimeout(reject, 500))]);
    return true;
  } catch {
    return copyFromPage(text);
  }
}

/** Copies `text`, then says so on the button and in a message. `name` is what it copies, such as "Comment 1". */
export function CopyButton({ text, name, label = "Copy", className = btn.secondary }: { text: string; name: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { show } = useToast();
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    if (!(await copyText(text))) return show("error", "Your browser blocked copying. Select the text and copy it instead.");
    clearTimeout(timer.current);
    setCopied(true);
    timer.current = setTimeout(() => setCopied(false), 2500);
    show("success", `${name} copied`);
  };

  return (
    <button type="button" onClick={copy} aria-label={copied ? `${name} copied` : `Copy ${name.toLowerCase()}`} className={cn(className, copied && "bg-brand-500/20 text-accent-ink ring-2 ring-brand-500 hover:bg-brand-500/20")}>
      {copied ? <Check size={15} strokeWidth={3} aria-hidden /> : <Copy size={15} aria-hidden />}
      {copied ? "Copied" : label}
    </button>
  );
}
