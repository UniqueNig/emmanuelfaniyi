"use client";

import { useSyncExternalStore } from "react";

const subscribe = (tick: () => void) => {
  const id = setInterval(tick, 15_000);
  return () => clearInterval(id);
};

/** Ticking "14:05" clock for the owner's time zone. Empty on the server. */
export function LocalTime({ timeZone }: { timeZone: string }) {
  const time = useSyncExternalStore(
    subscribe,
    () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone }),
    () => null
  );
  if (!time) return <span className="inline-block w-[5ch]" />;
  return <time>{time}</time>;
}
