/**
 * One-shot: bring Emmanuel's portfolio content (MongoDB) in line with his CV
 * (C:\Users\user\OneDrive\Desktop\Emmanuel-Faniyi-CV\cv-data.json).
 *
 * Scoped to ONE user (default username "emmanuel"); never touches other tenants.
 * Idempotent: matches rows by company / slug and updates them in place.
 *
 *   npx tsx scripts/sync-portfolio-with-cv.ts [--user emmanuel] [--cover <png>]
 *
 * --cover uploads a screenshot to Cloudinary as the Africa Banking summit
 * project's cover image. Without it, an existing cover is kept.
 *
 * Like the other scripts here it can't call revalidateTag: production picks
 * the changes up within the 60s unstable_cache window; locally, clear
 * .next/cache or wait.
 */

import { PrismaClient } from "@prisma/client";
import { v2 as cloudinary } from "cloudinary";

process.loadEnvFile(".env");
const prisma = new PrismaClient();

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

// ─── Content, worded from cv-data.json ────────────────────────────────────

const BIO =
  "Full-Stack Developer with 3+ years of experience building fast, responsive and SEO-optimised web applications with React, Next.js, TypeScript, Node.js and MongoDB. I have shipped 15+ production websites and apps for SMEs, NGOs, startups and event organisers, taking them from Figma designs to deployed products with admin dashboards, authentication, payments and REST and GraphQL APIs. I write clean, reusable code, improve page speed (load times cut by up to 40%) and deliver on time in remote Agile teams. Open to full-time, contract and remote roles.";

const PHONE = "+234 813 487 9924";
const EMAIL = "faniyiemmanuel2018@gmail.com";

type ExperienceRow = {
  company: string;
  role: string;
  location: string;
  startDate: Date;
  endDate: Date | null;
  bullets: string[];
  order: number;
  /** Only set for new rows; existing descriptions are kept. */
  description?: string | null;
};

const EXPERIENCE: ExperienceRow[] = [
  {
    company: "Self-employed",
    role: "Freelance Full-Stack Developer",
    location: "Remote",
    startDate: new Date("2026-12-01"),
    endDate: null,
    description: null,
    bullets: [
      "Delivered the Africa Banking Cyber-AI & Resilience Summit website for OLAK Events end to end, from the client's event briefs to launch on a custom domain.",
      "Worked directly with the client through rounds of feedback, turning layout changes and content corrections into same-day releases.",
      "Set up hosting on Vercel with MongoDB Atlas and a custom domain, and handed over a content dashboard the client's team runs without a developer.",
    ],
    order: 0,
  },
  {
    company: "Semester Technologies",
    role: "Frontend Developer",
    location: "Remote",
    startDate: new Date("2025-02-01"),
    endDate: null, // CV: Feb 2025 – Present
    bullets: [
      "Developed and deployed 10+ responsive web applications with React, Next.js and Tailwind CSS, improving user engagement by 20%.",
      "Translated UI/UX designs from Figma into reusable React and Tailwind CSS components, keeping interfaces consistent across products.",
      "Reduced page load time by 40% and raised Lighthouse performance scores from 65 to 90+.",
      "Ensured cross-browser and cross-device compatibility across Chrome, Firefox, Safari and Edge.",
      "Collaborated in Agile sprints, delivering features up to 2 weeks ahead of deadline.",
    ],
    order: 1,
  },
  {
    company: "SQI College of ICT",
    role: "Full-Stack Developer (Trainee)",
    location: "Nigeria",
    startDate: new Date("2025-07-01"),
    endDate: new Date("2026-03-31"),
    bullets: [
      "Completed project-based full-stack training in the MERN stack (MongoDB, Express.js, React, Node.js) and modern Next.js workflows, working in Agile teams.",
      "Built dynamic full-stack applications with scalable frontend–backend integration, REST APIs and MongoDB persistence.",
    ],
    order: 2,
  },
  {
    company: "Floxy VBA",
    role: "WordPress Developer",
    location: "Remote",
    startDate: new Date("2022-12-01"),
    endDate: new Date("2024-02-29"),
    bullets: [
      "Designed, developed and maintained 15+ WordPress websites for SMEs, NGOs and e-commerce businesses, with 95% client satisfaction.",
      "Customised themes and plugins to meet each client's branding and functional needs.",
      "Implemented on-page SEO best practices, increasing organic traffic by about 30% on average.",
      "Integrated WooCommerce and payment gateways, supporting 50+ monthly transactions.",
      "Wrote user guides and technical documentation, reducing post-launch support requests by 25%.",
    ],
    order: 3,
  },
];

const ABCS_SLUG = "africa-banking-cyber-ai-summit";

const ABCS = {
  slug: ABCS_SLUG,
  title: "Africa Banking Cyber-AI & Resilience Summit",
  summary:
    "Official website and CMS for a pan-African banking cybersecurity and AI summit, with three regional event sites on one codebase.",
  description:
    "Built and launched, for client OLAK Events, the official website of a pan-African banking cybersecurity and AI summit, with three regional event sites (West, South and East Africa) on one codebase. Developed a secure admin dashboard (session-based login, Next.js Server Actions, Zod validation, Cloudinary image uploads) that lets the client update events, partners, galleries, videos and every regional page without a developer. Implemented technical SEO: per-page metadata, auto-generated Open Graph images, JSON-LD event structured data, an XML sitemap and incremental static regeneration (ISR). Designed a fully responsive, cyber-themed UI with scroll-triggered animations, a video lightbox, animated statistics and expandable sections, keeping long pages easy to navigate on mobile.",
  role: "Freelance Full-Stack Developer",
  year: 2026,
  liveUrl: "https://www.africabankingcyber-aisummit.com",
  techStack: [
    "Next.js 16",
    "TypeScript",
    "MongoDB",
    "Mongoose",
    "Tailwind CSS",
    "Framer Motion",
    "Zod",
    "Cloudinary",
    "Vercel",
  ],
  tags: ["web"],
  order: -2, // first, ahead of the portfolio itself (-1)
  featured: true,
  published: true,
};

/** Existing projects whose copy should match the CV wording. */
const PROJECT_UPDATES: Record<
  string,
  { summary?: string; description: string; techStack: string[] }
> = {
  "fanmid-commerce": {
    description:
      "Built a full-stack fashion store across four categories (Tops, Bottoms, Outerwear, Accessories) with 2,000+ curated products. Implemented a GraphQL API with Apollo Server, JWT-based authentication and a full admin panel for inventory and order management. Integrated Paystack for secure checkout, added dark and light themes, and used the Next.js App Router for server-side rendering and fast page loads.",
    techStack: [
      "Next.js 15",
      "TypeScript",
      "GraphQL",
      "Apollo Server",
      "MongoDB",
      "Tailwind CSS",
      "Paystack",
    ],
  },
  "abeokuta-gospel-competition": {
    summary:
      "Live voting platform for a gospel talent competition: contestant profiles, Paystack vote purchases and a stage-by-stage leaderboard.",
    description:
      "Built the voting platform for Season 1 of a gospel talent competition, where fans browse contestant profiles, buy votes through Paystack and follow a stage-by-stage leaderboard. Developed a GraphQL API with Apollo Server and MongoDB for contestants, stages, payments and votes, with Cloudinary uploads for contestant photos. Created an admin dashboard with JWT authentication and role-based access (super admin, contestant, stage and finance roles) to manage contestants, stages, payments and revenue.",
    techStack: [
      "Next.js 16",
      "TypeScript",
      "GraphQL",
      "Apollo Server",
      "MongoDB",
      "Tailwind CSS",
      "Paystack",
      "Cloudinary",
    ],
  },
  "fanmid-consult": {
    description:
      "Developed a consulting platform with service listings, consultation booking and contact workflows, styled with Tailwind CSS for desktop and mobile. Built RESTful API endpoints with Express.js to handle form submissions, service inquiries and client data management.",
    techStack: ["React", "Tailwind CSS", "Express.js", "REST APIs"],
  },
};

// ─── Run ──────────────────────────────────────────────────────────────────

async function uploadCover(path: string): Promise<string> {
  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  const res = await cloudinary.uploader.upload(path, {
    folder: "portfolio",
    public_id: ABCS_SLUG,
    overwrite: true,
    invalidate: true,
    resource_type: "image",
  });
  return res.secure_url;
}

async function main() {
  const username = arg("user") ?? "emmanuel";
  const coverPath = arg("cover");

  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) throw new Error(`No user "${username}"`);
  const userId = user.id;
  console.log(`[sync] user ${username} (${userId})`);

  // Profile: bio, contact details.
  const profile = await prisma.profile.update({
    where: { userId },
    data: { bio: BIO, phone: PHONE, email: EMAIL },
  });
  console.log(`[sync] profile: bio, phone, email updated (${profile.name})`);

  // Experience.
  for (const row of EXPERIENCE) {
    const { description, ...data } = row;
    const existing = await prisma.experience.findFirst({
      where: { userId, company: row.company },
    });
    if (existing) {
      await prisma.experience.update({ where: { id: existing.id }, data });
      console.log(`[sync] experience updated: ${row.role} @ ${row.company}`);
    } else {
      await prisma.experience.create({
        data: { ...data, description: description ?? null, companyUrl: "", userId },
      });
      console.log(`[sync] experience created: ${row.role} @ ${row.company}`);
    }
  }

  // Existing projects.
  for (const [slug, data] of Object.entries(PROJECT_UPDATES)) {
    const res = await prisma.project.updateMany({
      where: { userId, slug },
      data,
    });
    console.log(`[sync] project ${slug}: ${res.count ? "updated" : "NOT FOUND"}`);
  }

  // New project: Africa Banking Cyber-AI & Resilience Summit.
  const existing = await prisma.project.findFirst({
    where: { userId, slug: ABCS_SLUG },
  });
  const coverImage = coverPath
    ? await uploadCover(coverPath)
    : existing?.coverImage;
  if (!coverImage) {
    throw new Error("Pass --cover <png> the first time to set the cover image.");
  }
  if (coverPath) console.log(`[sync] cover uploaded: ${coverImage}`);
  if (existing) {
    await prisma.project.update({
      where: { id: existing.id },
      data: { ...ABCS, coverImage },
    });
    console.log(`[sync] project updated: ${ABCS.title}`);
  } else {
    await prisma.project.create({
      data: { ...ABCS, coverImage, gallery: [], repoUrl: null, userId },
    });
    console.log(`[sync] project created: ${ABCS.title}`);
  }

  console.log("\n[sync] Done.");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });
