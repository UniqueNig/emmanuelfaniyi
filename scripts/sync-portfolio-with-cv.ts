/**
 * Bring Emmanuel's portfolio content (MongoDB) in line with his CV
 * (C:\Users\user\OneDrive\Desktop\Emmanuel-Faniyi-CV\cv-data.json).
 * Edit the content below when the CV changes, then re-run.
 *
 * Scoped to ONE user (default username "emmanuel"); never touches other tenants.
 * Idempotent: matches rows by company / slug / name and updates them in place.
 *
 *   npx tsx scripts/sync-portfolio-with-cv.ts [--user emmanuel] [--covers <dir>]
 *
 * --covers: folder of screenshots named "<project-slug>.png". Each one found
 * is uploaded to Cloudinary (portfolio/<slug>) as that project's cover. A new
 * project needs one; existing projects keep their cover otherwise.
 *
 * Projects on the CV are shown first, in CV order, and featured. Portfolio-only
 * projects keep their flags and follow after.
 *
 * Like the other scripts here it can't call revalidateTag: production picks
 * the changes up within the 60s unstable_cache window; locally, clear
 * .next/cache or wait.
 */

import path from "path";
import { existsSync } from "fs";
import { PrismaClient, type SkillCategory } from "@prisma/client";
import { v2 as cloudinary } from "cloudinary";
import { SKILLS_CATALOG } from "../lib/skills-catalog";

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
};

const EXPERIENCE: ExperienceRow[] = [
  {
    company: "Self-employed",
    role: "Freelance Full-Stack Developer",
    location: "Remote",
    startDate: new Date("2026-12-01"),
    endDate: null,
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
    endDate: null,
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

type CvProject = {
  slug: string;
  /** Used only when creating; existing titles are kept. */
  title: string;
  summary: string;
  description: string;
  techStack: string[];
  liveUrl: string;
  /** Used only when creating; existing values are kept. */
  role: string;
  year: number;
  tags: string[];
};

/** In CV order. */
const CV_PROJECTS: CvProject[] = [
  {
    slug: "africa-banking-cyber-ai-summit",
    title: "Africa Banking Cyber-AI & Resilience Summit",
    summary:
      "Official website and CMS for a pan-African banking cybersecurity and AI summit, with three regional event sites on one codebase.",
    description:
      "Built and launched, for client OLAK Events, the official site of a pan-African banking cybersecurity and AI summit, with West, South and East Africa event sites on one codebase. Developed a secure admin dashboard (session login, Server Actions, Zod, Cloudinary uploads) for the client to edit events, partners, galleries, videos and regional pages without a developer. Implemented technical SEO: per-page metadata, auto-generated Open Graph images, JSON-LD event structured data, an XML sitemap and incremental static regeneration (ISR). Designed a fully responsive, cyber-themed UI with scroll-triggered animations, a video lightbox, animated statistics and expandable sections, keeping long pages easy to navigate on mobile.",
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
    liveUrl: "https://www.africabankingcyber-aisummit.com",
    role: "Freelance Full-Stack Developer",
    year: 2026,
    tags: ["web"],
  },
  {
    slug: "recruiter-queen",
    title: "Recruiter Queen",
    summary:
      "Job board and career site for a recruiter client, with hourly job imports, search, filters and weekly email job alerts.",
    description:
      "Built and launched a job board and career site for a recruiter client, importing jobs hourly from RSS, Greenhouse and Ashby feeds, with search, filters and weekly email job alerts. Developed an Express.js REST API on MongoDB and a secure admin dashboard to review ebook and article submissions, manage jobs, feeds and ads, and send automated emails via Resend. Designed a responsive Next.js and Tailwind CSS UI with multi-currency pricing and technical SEO: JobPosting JSON-LD, an XML sitemap, Open Graph images and on-demand revalidation.",
    techStack: [
      "Next.js 16",
      "TypeScript",
      "Express.js",
      "Node.js",
      "MongoDB",
      "Tailwind CSS",
      "Cloudinary",
      "Resend",
      "Render",
    ],
    liveUrl: "https://www.recruiterqueen.com",
    role: "Full-Stack Developer",
    year: 2026,
    tags: ["web"],
  },
  {
    slug: "fanfi",
    title: "FanFi",
    summary:
      "VTU and digital payments platform: fund a wallet, then buy airtime, data, electricity, cable TV and exam PINs. Also ships as an Android app.",
    description:
      "Built and launched a full-stack VTU and payments platform: users fund a wallet via Paystack or a dedicated bank account, then buy airtime, data, electricity, cable TV and exam PINs. Developed an Express.js and MongoDB REST API with Firebase authentication, PIN-protected wallet transactions, a key-secured developer API and an admin dashboard for KYC and pricing. Shipped an Android app with Capacitor and Firebase Cloud Messaging push alerts, a responsive React and Tailwind CSS UI, and scheduled jobs that keep prices in sync with provider APIs.",
    techStack: [
      "React",
      "Node.js",
      "Express.js",
      "MongoDB",
      "Firebase",
      "Paystack",
      "Capacitor",
    ],
    liveUrl: "https://fanpay-peach.vercel.app",
    role: "Full-Stack Developer",
    year: 2026,
    tags: ["web", "mobile"],
  },
  {
    slug: "fanmid-commerce",
    title: "FanMid Commerce",
    summary:
      "Full-stack fashion e-commerce platform with admin panel, payments, and 2,000+ curated products.",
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
    liveUrl: "https://fanmidcommerce.vercel.app/",
    role: "Full-Stack Developer",
    year: 2026,
    tags: ["web", "ecommerce"],
  },
  {
    slug: "abeokuta-gospel-competition",
    title: "Abeokuta Gospel Competition (AGC)",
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
    liveUrl: "https://agc-mauve.vercel.app/",
    role: "Full-Stack Developer",
    year: 2026,
    tags: ["web"],
  },
  {
    slug: "xclusive-glow",
    title: "Xclusive Glow",
    summary:
      "Headless Shopify store for a luxury beauty and fashion brand, built on Next.js 16 Server Components and the Storefront API.",
    description:
      "Built and launched a headless Shopify store for a client's luxury beauty and fashion brand, using Next.js 16 Server Components, the GraphQL Storefront API and Shopify checkout. Implemented secure customer authentication with OAuth 2.0 (PKCE) on Shopify's Customer Account API, encrypted session cookies, silent token refresh and order history pages. Designed a responsive UI with reusable components, dark and light themes, quick view, a wishlist and product recommendations, plus technical SEO (sitemap, canonical URLs, Open Graph).",
    techStack: [
      "Next.js 16",
      "TypeScript",
      "Shopify Storefront API",
      "GraphQL",
      "OAuth 2.0 (PKCE)",
      "Tailwind CSS",
      "Radix UI",
      "Vercel",
    ],
    liveUrl: "https://www.shopxclusiveglow.com",
    role: "Full-Stack Developer",
    year: 2026,
    tags: ["web", "ecommerce"],
  },
  {
    slug: "fanmid-consult",
    title: "FanMid Consult",
    summary:
      "Professional consulting platform with React frontend and Express.js backend.",
    description:
      "Developed a consulting platform with service listings, consultation booking and contact workflows, styled with Tailwind CSS for desktop and mobile. Built Express.js REST endpoints for form submissions, service inquiries and client data.",
    techStack: ["React", "Tailwind CSS", "Express.js", "REST APIs"],
    liveUrl: "https://fanmidconsult.vercel.app/",
    role: "Full-Stack Developer",
    year: 2026,
    tags: ["web"],
  },
];

/**
 * Skills added on the CV that have an icon in lib/skills-catalog.ts.
 * Existing skills are left alone; these are added if missing.
 */
const CV_SKILL_KEYS = ["shopify", "capacitor", "render"];

// ─── Run ──────────────────────────────────────────────────────────────────

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

async function uploadCover(file: string, slug: string): Promise<string> {
  const res = await cloudinary.uploader.upload(file, {
    folder: "portfolio",
    public_id: slug,
    overwrite: true,
    invalidate: true,
    resource_type: "image",
  });
  return res.secure_url;
}

async function main() {
  const username = arg("user") ?? "emmanuel";
  const coversDir = arg("covers");
  configureCloudinary();

  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) throw new Error(`No user "${username}"`);
  const userId = user.id;
  console.log(`[sync] user ${username} (${userId})`);

  // Profile.
  await prisma.profile.update({
    where: { userId },
    data: { bio: BIO, phone: PHONE, email: EMAIL },
  });
  console.log(`[sync] profile: bio, phone, email`);

  // Experience.
  for (const row of EXPERIENCE) {
    const existing = await prisma.experience.findFirst({
      where: { userId, company: row.company },
    });
    if (existing) {
      await prisma.experience.update({ where: { id: existing.id }, data: row });
      console.log(`[sync] experience updated: ${row.role} @ ${row.company}`);
    } else {
      await prisma.experience.create({
        data: { ...row, description: null, companyUrl: "", userId },
      });
      console.log(`[sync] experience created: ${row.role} @ ${row.company}`);
    }
  }

  // Projects on the CV: CV order, featured.
  for (const [order, p] of CV_PROJECTS.entries()) {
    const coverFile = coversDir ? path.join(coversDir, `${p.slug}.png`) : null;
    const newCover =
      coverFile && existsSync(coverFile)
        ? await uploadCover(coverFile, p.slug)
        : null;
    const existing = await prisma.project.findFirst({
      where: { userId, slug: p.slug },
    });
    const shared = {
      summary: p.summary,
      description: p.description,
      techStack: p.techStack,
      liveUrl: p.liveUrl,
      order,
      featured: true,
      published: true,
      ...(newCover ? { coverImage: newCover } : {}),
    };
    if (existing) {
      await prisma.project.update({ where: { id: existing.id }, data: shared });
      console.log(`[sync] project updated: ${p.slug}${newCover ? " (+cover)" : ""}`);
    } else {
      if (!newCover) throw new Error(`New project ${p.slug} needs a cover: --covers <dir> with ${p.slug}.png`);
      await prisma.project.create({
        data: {
          ...shared,
          coverImage: newCover,
          slug: p.slug,
          title: p.title,
          role: p.role,
          year: p.year,
          tags: p.tags,
          gallery: [],
          repoUrl: null,
          userId,
        },
      });
      console.log(`[sync] project created: ${p.slug}`);
    }
  }

  // Portfolio-only projects follow, keeping their relative order and flags.
  const cvSlugs = new Set(CV_PROJECTS.map((p) => p.slug));
  const others = (
    await prisma.project.findMany({
      where: { userId },
      orderBy: [{ order: "asc" }, { year: "desc" }],
    })
  ).filter((p) => !cvSlugs.has(p.slug));
  for (const [i, p] of others.entries()) {
    await prisma.project.update({
      where: { id: p.id },
      data: { order: CV_PROJECTS.length + i },
    });
  }
  console.log(`[sync] portfolio-only projects after CV ones: ${others.map((p) => p.slug).join(", ")}`);

  // Skills.
  const maxOrder =
    (await prisma.skill.aggregate({ where: { userId }, _max: { order: true } }))
      ._max.order ?? 0;
  let next = maxOrder + 1;
  for (const key of CV_SKILL_KEYS) {
    const cat = SKILLS_CATALOG.find((s) => s.key === key);
    if (!cat) throw new Error(`Skill "${key}" is not in lib/skills-catalog.ts`);
    const exists = await prisma.skill.findFirst({
      where: { userId, name: cat.name },
    });
    if (exists) continue;
    await prisma.skill.create({
      data: {
        name: cat.name,
        category: cat.category as SkillCategory,
        iconUrl: cat.iconUrl,
        order: next++,
        userId,
      },
    });
    console.log(`[sync] skill added: ${cat.name}`);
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
