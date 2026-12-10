import type { Project } from "@prisma/client";

/** ["Lagos", "Abeokuta"] -> "Lagos & Abeokuta". Empty string when none are set. */
export function areaList(areas: string[] | null | undefined, joiner = "&"): string {
  const list = (areas ?? []).map((a) => a.trim()).filter(Boolean);
  if (list.length < 2) return list[0] ?? "";
  return `${list.slice(0, -1).join(", ")} ${joiner} ${list.at(-1)}`;
}

/** A published project that names the city, as proof of local work. */
export function projectIn<P extends Pick<Project, "title" | "summary">>(area: string, projects: P[]): P | undefined {
  const a = area.toLowerCase();
  return projects.find((p) => `${p.title} ${p.summary}`.toLowerCase().includes(a));
}
