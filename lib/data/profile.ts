import "server-only";
import { unstable_cache } from "next/cache";
import { prisma } from "../prisma";

// Auto-expiry safety net. In production, admin mutations call
// revalidateTag(<tag>) for instant freshness. The 60s window only matters when
// something updates the DB outside the app (seed scripts, MongoDB Compass, etc.)
// so stale data never sticks around for more than a minute.
const REVALIDATE_SECONDS = 60;

export const getProfile = unstable_cache(
  async () => prisma.profile.findFirst(),
  ["profile"],
  { tags: ["profile"], revalidate: REVALIDATE_SECONDS }
);

export const getSkills = unstable_cache(
  async () =>
    prisma.skill.findMany({
      orderBy: [{ order: "asc" }, { name: "asc" }],
    }),
  ["skills"],
  { tags: ["skills"], revalidate: REVALIDATE_SECONDS }
);

export const getServices = unstable_cache(
  async () =>
    prisma.service.findMany({
      where: { published: true },
      orderBy: { order: "asc" },
    }),
  ["services"],
  { tags: ["services"], revalidate: REVALIDATE_SECONDS }
);

export const getFeaturedServices = unstable_cache(
  async () =>
    prisma.service.findMany({
      where: { published: true, featured: true },
      orderBy: { order: "asc" },
      take: 4,
    }),
  ["services-featured"],
  { tags: ["services"], revalidate: REVALIDATE_SECONDS }
);

export const getProjects = unstable_cache(
  async () =>
    prisma.project.findMany({
      where: { published: true },
      orderBy: [{ order: "asc" }, { year: "desc" }],
    }),
  ["projects"],
  { tags: ["projects"], revalidate: REVALIDATE_SECONDS }
);

export const getFeaturedProjects = unstable_cache(
  async () =>
    prisma.project.findMany({
      where: { published: true, featured: true },
      orderBy: [{ order: "asc" }, { year: "desc" }],
      take: 4,
    }),
  ["projects-featured"],
  { tags: ["projects"], revalidate: REVALIDATE_SECONDS }
);

export const getProjectBySlug = (slug: string) =>
  unstable_cache(
    async () => prisma.project.findUnique({ where: { slug } }),
    [`project-${slug}`],
    { tags: ["projects", `project-${slug}`], revalidate: REVALIDATE_SECONDS }
  )();

export const getAllProjectSlugs = unstable_cache(
  async () =>
    prisma.project.findMany({
      where: { published: true },
      select: { slug: true },
    }),
  ["project-slugs"],
  { tags: ["projects"], revalidate: REVALIDATE_SECONDS }
);

export const getExperience = unstable_cache(
  async () =>
    prisma.experience.findMany({
      orderBy: [{ order: "asc" }, { startDate: "desc" }],
    }),
  ["experience"],
  { tags: ["experience"], revalidate: REVALIDATE_SECONDS }
);

export const getEducation = unstable_cache(
  async () =>
    prisma.education.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    }),
  ["education-list"],
  { tags: ["education-list"], revalidate: REVALIDATE_SECONDS }
);

export const getCertifications = unstable_cache(
  async () =>
    prisma.certification.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    }),
  ["certifications"],
  { tags: ["certifications"], revalidate: REVALIDATE_SECONDS }
);
