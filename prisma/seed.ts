import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { SKILLS_CATALOG } from "../lib/skills-catalog";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env before running the seed."
    );
  }
  if (password.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters.");
  }

  // ─── First user (Emmanuel) ────────────────────────────────────────────
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.upsert({
    where: { email },
    update: { passwordHash },
    create: {
      email,
      passwordHash,
      username: "emmanuel",
      emailVerified: true,
    },
  });
  console.log(`[seed] User ready: ${user.username} (${user.email})`);

  // ─── Profile (single row) ─────────────────────────────────────────────
  const existingProfile = await prisma.profile.findFirst();
  if (!existingProfile) {
    await prisma.profile.create({
      data: {
        name: "Emmanuel Faniyi",
        title: "MERN + Next.js Developer",
        tagline: "Building digital products with intention.",
        bio: "I'm Emmanuel — a MERN-stack and Next.js developer who builds modern, performant web applications end-to-end. I love turning ambiguous problems into shipped products: from system design through clean APIs to the small UI details that make people smile. Currently open to new opportunities and collaborations.",
        email,
        location: "Lagos, Nigeria",
        avatarUrl:
          "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=480&h=480&fit=crop",
        resumeUrl: "",
        github: "https://github.com/",
        linkedin: "https://www.linkedin.com/in/emmanuelfaniyi4/",
        twitter: "",
        instagram: "",
        dribbble: "",
      },
    });
    console.log(`[seed] Profile created.`);
  } else {
    console.log(`[seed] Profile already exists, skipping.`);
  }

  // ─── Skills (only seed if empty) ──────────────────────────────────────
  const skillCount = await prisma.skill.count();
  if (skillCount === 0) {
    const selectedKeys = [
      "html",
      "css",
      "bootstrap",
      "tailwind",
      "react",
      "nextjs",
      "mongodb",
      "express",
      "nodejs",
      "graphql",
      "rest",
      "typescript",
    ];
    const toCreate = selectedKeys
      .map((k, i) => {
        const cat = SKILLS_CATALOG.find((s) => s.key === k);
        if (!cat) return null;
        return {
          name: cat.name,
          category: cat.category,
          iconUrl: cat.iconUrl,
          order: i,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
    await prisma.skill.createMany({ data: toCreate });
    console.log(`[seed] Created ${toCreate.length} skills.`);
  } else {
    console.log(`[seed] Skills already exist (${skillCount}), skipping.`);
  }

  // ─── Services ─────────────────────────────────────────────────────────
  const serviceCount = await prisma.service.count();
  if (serviceCount === 0) {
    await prisma.service.createMany({
      data: [
        {
          slug: "full-stack-web-development",
          title: "Full-Stack Web Development",
          description:
            "End-to-end web apps built on the MERN stack and Next.js — from idea to production, with clean architecture and a focus on performance.",
          icon: "Code2",
          features: [
            "Next.js & React (App Router, RSC, Server Actions)",
            "Express + MongoDB backends",
            "Auth, payments, file uploads, real-time",
            "Deployed on Vercel, Railway, or your cloud",
          ],
          order: 0,
          featured: true,
          published: true,
        },
        {
          slug: "api-backend-engineering",
          title: "API & Backend Engineering",
          description:
            "REST and GraphQL APIs designed for scale, with sensible data modelling, validation, and observability baked in.",
          icon: "Server",
          features: [
            "REST & GraphQL (Yoga, Apollo, Pothos)",
            "MongoDB & PostgreSQL data modelling",
            "Auth (JWT, OAuth) & rate limiting",
            "OpenAPI / GraphQL schemas + docs",
          ],
          order: 1,
          featured: true,
          published: true,
        },
        {
          slug: "ui-engineering",
          title: "UI Engineering",
          description:
            "Responsive, accessible interfaces with thoughtful motion. Hand-crafted in React + Tailwind, optimized down to the smallest interaction.",
          icon: "Sparkles",
          features: [
            "Pixel-precise Figma-to-React translation",
            "Design systems & reusable components",
            "Motion (Framer Motion) & micro-interactions",
            "A11y, performance, and Core Web Vitals",
          ],
          order: 2,
          featured: true,
          published: true,
        },
        {
          slug: "technical-consultation",
          title: "Technical Consultation",
          description:
            "Code reviews, architecture audits, and pairing sessions to help your team ship faster with fewer regressions.",
          icon: "Compass",
          features: [
            "Architecture reviews & recommendations",
            "Code reviews and refactoring",
            "Pairing on tricky bugs or migrations",
            "Tech stack selection for new projects",
          ],
          order: 3,
          featured: true,
          published: true,
        },
      ],
    });
    console.log(`[seed] Created 4 services.`);
  } else {
    console.log(`[seed] Services already exist (${serviceCount}), skipping.`);
  }

  // ─── Projects ────────────────────────────────────────────────────────
  const projectCount = await prisma.project.count();
  if (projectCount === 0) {
    const projects = [
      {
        slug: "saas-analytics-dashboard",
        title: "SaaS Analytics Dashboard",
        summary:
          "A multi-tenant analytics dashboard with real-time charts and team management.",
        description:
          "Built from scratch with the App Router, this dashboard surfaces real-time product metrics for SaaS teams. It supports multi-tenant workspaces, role-based access, custom date ranges, and Stripe billing. The backend uses MongoDB aggregation pipelines to crunch millions of events into sub-second responses.",
        role: "Solo Full-Stack Engineer",
        year: 2025,
        liveUrl: "https://example.com",
        repoUrl: "https://github.com/",
        coverImage:
          "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1600&h=900&fit=crop",
        gallery: [
          "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1600&h=900&fit=crop",
          "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=1600&h=900&fit=crop",
        ],
        techStack: ["Next.js", "TypeScript", "MongoDB", "Tailwind", "Stripe"],
        order: 0,
        featured: true,
        published: true,
      },
      {
        slug: "mern-ecommerce-platform",
        title: "MERN E-Commerce Platform",
        summary:
          "Full marketplace with cart, checkout, admin and Stripe — built on the MERN stack.",
        description:
          "A complete e-commerce platform with product catalog, search, cart, Stripe checkout, order tracking, and an admin panel for inventory management. Optimized for SEO with product-level schema markup and ISR for category pages.",
        role: "Full-Stack Developer",
        year: 2024,
        liveUrl: "https://example.com",
        repoUrl: "https://github.com/",
        coverImage:
          "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1600&h=900&fit=crop",
        gallery: [
          "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1600&h=900&fit=crop",
        ],
        techStack: ["React", "Node.js", "Express", "MongoDB", "Stripe"],
        order: 1,
        featured: true,
        published: true,
      },
      {
        slug: "realtime-chat-app",
        title: "Realtime Chat App",
        summary:
          "1:1 and group messaging with typing indicators, read receipts, and file sharing.",
        description:
          "A modern messaging app with WebSocket-powered real-time updates, group conversations, typing indicators, and file uploads via Cloudinary. The presence system uses Redis pub/sub for cross-instance sync.",
        role: "Full-Stack Developer",
        year: 2024,
        liveUrl: "https://example.com",
        repoUrl: "https://github.com/",
        coverImage:
          "https://images.unsplash.com/photo-1611606063065-ee7946f0787a?w=1600&h=900&fit=crop",
        gallery: [],
        techStack: ["Next.js", "Socket.IO", "MongoDB", "Redis", "Cloudinary"],
        order: 2,
        featured: true,
        published: true,
      },
      {
        slug: "developer-portfolio-cms",
        title: "Developer Portfolio CMS",
        summary:
          "A headless CMS for developers to manage their own portfolio without redeploying.",
        description:
          "A GraphQL-powered CMS purpose-built for developer portfolios — manage projects, services, and case studies from an admin panel and watch the public site update in seconds via on-demand revalidation.",
        role: "Solo Engineer",
        year: 2025,
        liveUrl: "https://example.com",
        repoUrl: "https://github.com/",
        coverImage:
          "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1600&h=900&fit=crop",
        gallery: [],
        techStack: ["Next.js", "GraphQL", "MongoDB", "Tailwind", "Framer Motion"],
        order: 3,
        featured: true,
        published: true,
      },
      {
        slug: "appointment-booking-system",
        title: "Appointment Booking System",
        summary:
          "Calendar-based booking with email confirmations and admin scheduling.",
        description:
          "A booking platform for service businesses. Customers pick a slot from an interactive calendar, receive email confirmations, and the admin manages availability through a Notion-like dashboard.",
        role: "Backend & API Engineer",
        year: 2023,
        liveUrl: "https://example.com",
        repoUrl: "https://github.com/",
        coverImage:
          "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=1600&h=900&fit=crop",
        gallery: [],
        techStack: ["Express", "MongoDB", "REST", "React", "Resend"],
        order: 4,
        featured: false,
        published: true,
      },
      {
        slug: "headless-blog-platform",
        title: "Headless Blog Platform",
        summary:
          "Markdown-first blogging engine with categories, search, and OG image generation.",
        description:
          "A fast, SEO-friendly blog platform with markdown content, dynamic OG image generation, tag-based filtering, and full-text search. Built to handle thousands of posts with sub-100ms TTFB.",
        role: "Full-Stack Developer",
        year: 2023,
        liveUrl: "https://example.com",
        repoUrl: "https://github.com/",
        coverImage:
          "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1600&h=900&fit=crop",
        gallery: [],
        techStack: ["Next.js", "MongoDB", "MDX", "Tailwind"],
        order: 5,
        featured: false,
        published: true,
      },
    ];
    await prisma.project.createMany({ data: projects });
    console.log(`[seed] Created ${projects.length} projects.`);
  } else {
    console.log(`[seed] Projects already exist (${projectCount}), skipping.`);
  }

  // ─── Experience ───────────────────────────────────────────────────────
  const expCount = await prisma.experience.count();
  if (expCount === 0) {
    await prisma.experience.createMany({
      data: [
        {
          company: "Freelance",
          role: "Full-Stack Developer",
          location: "Remote",
          startDate: new Date("2023-01-01"),
          endDate: null,
          description:
            "Working with founders and small teams to ship MVPs and revamp existing products on the MERN + Next.js stack.",
          bullets: [
            "Shipped 10+ production web apps across e-commerce, SaaS, and content.",
            "Designed REST and GraphQL APIs serving millions of requests/month.",
            "Built reusable component libraries that cut feature time by ~40%.",
          ],
          companyUrl: "",
          order: 0,
        },
        {
          company: "Tech Studio",
          role: "Frontend Developer",
          location: "Lagos, Nigeria",
          startDate: new Date("2021-06-01"),
          endDate: new Date("2022-12-31"),
          description:
            "Built customer-facing dashboards and marketing sites for fintech and edtech clients.",
          bullets: [
            "Owned the frontend for two flagship dashboards (React + Tailwind).",
            "Improved Core Web Vitals to 'good' across all key pages.",
            "Mentored two junior developers on React patterns and code review.",
          ],
          companyUrl: "",
          order: 1,
        },
        {
          company: "Open Source / Self-taught",
          role: "Junior Developer",
          location: "Remote",
          startDate: new Date("2020-01-01"),
          endDate: new Date("2021-05-31"),
          description:
            "Cut my teeth shipping side projects, contributing to OSS, and learning the full web stack.",
          bullets: [
            "Built and deployed first 5 production projects.",
            "Learned JavaScript, React, Node, MongoDB from the ground up.",
          ],
          companyUrl: "",
          order: 2,
        },
      ],
    });
    console.log(`[seed] Created 3 experience entries.`);
  } else {
    console.log(`[seed] Experience already exists (${expCount}), skipping.`);
  }

  console.log(`\n[seed] Done. Edit any of this content from the admin panel.`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });
