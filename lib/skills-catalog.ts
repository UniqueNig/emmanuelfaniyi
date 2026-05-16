/**
 * Catalog of well-known tech skills the admin can pick from instead of uploading
 * a logo for each one. Each entry maps to a stable CDN-hosted SVG.
 * The admin UI will show this list as a checkbox grid; selected items get inserted
 * into the Skill table on save.
 */

import type { SkillCategory } from "@prisma/client";

export type CatalogSkill = {
  key: string;
  name: string;
  category: SkillCategory;
  iconUrl: string;
};

const DEVICON = (path: string) =>
  `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${path}`;
const SIMPLE = (slug: string) =>
  `https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/${slug}.svg`;

export const SKILLS_CATALOG: CatalogSkill[] = [
  // Languages
  { key: "html", name: "HTML5", category: "LANGUAGE", iconUrl: DEVICON("html5/html5-original.svg") },
  { key: "css", name: "CSS3", category: "LANGUAGE", iconUrl: DEVICON("css3/css3-original.svg") },
  { key: "javascript", name: "JavaScript", category: "LANGUAGE", iconUrl: DEVICON("javascript/javascript-original.svg") },
  { key: "typescript", name: "TypeScript", category: "LANGUAGE", iconUrl: DEVICON("typescript/typescript-original.svg") },

  // Frameworks / Libraries
  { key: "react", name: "React", category: "FRAMEWORK", iconUrl: DEVICON("react/react-original.svg") },
  { key: "nextjs", name: "Next.js", category: "FRAMEWORK", iconUrl: DEVICON("nextjs/nextjs-original.svg") },
  { key: "express", name: "Express.js", category: "FRAMEWORK", iconUrl: DEVICON("express/express-original.svg") },
  { key: "nodejs", name: "Node.js", category: "FRAMEWORK", iconUrl: DEVICON("nodejs/nodejs-original.svg") },
  { key: "tailwind", name: "Tailwind CSS", category: "FRAMEWORK", iconUrl: DEVICON("tailwindcss/tailwindcss-original.svg") },
  { key: "bootstrap", name: "Bootstrap", category: "FRAMEWORK", iconUrl: DEVICON("bootstrap/bootstrap-original.svg") },
  { key: "graphql", name: "GraphQL", category: "FRAMEWORK", iconUrl: DEVICON("graphql/graphql-plain.svg") },
  { key: "rest", name: "REST APIs", category: "FRAMEWORK", iconUrl: SIMPLE("openapiinitiative") },

  // Databases
  { key: "mongodb", name: "MongoDB", category: "DATABASE", iconUrl: DEVICON("mongodb/mongodb-original.svg") },
  { key: "postgresql", name: "PostgreSQL", category: "DATABASE", iconUrl: DEVICON("postgresql/postgresql-original.svg") },
  { key: "mysql", name: "MySQL", category: "DATABASE", iconUrl: DEVICON("mysql/mysql-original.svg") },
  { key: "redis", name: "Redis", category: "DATABASE", iconUrl: DEVICON("redis/redis-original.svg") },
  { key: "prisma", name: "Prisma", category: "DATABASE", iconUrl: SIMPLE("prisma") },

  // Tools
  { key: "git", name: "Git", category: "TOOL", iconUrl: DEVICON("git/git-original.svg") },
  { key: "github", name: "GitHub", category: "TOOL", iconUrl: DEVICON("github/github-original.svg") },
  { key: "vscode", name: "VS Code", category: "TOOL", iconUrl: DEVICON("vscode/vscode-original.svg") },
  { key: "docker", name: "Docker", category: "TOOL", iconUrl: DEVICON("docker/docker-original.svg") },
  { key: "vercel", name: "Vercel", category: "TOOL", iconUrl: SIMPLE("vercel") },
  { key: "figma", name: "Figma", category: "DESIGN", iconUrl: DEVICON("figma/figma-original.svg") },

  // CMS / Platforms
  { key: "wordpress", name: "WordPress", category: "TOOL", iconUrl: DEVICON("wordpress/wordpress-original.svg") },
  { key: "woocommerce", name: "WooCommerce", category: "TOOL", iconUrl: SIMPLE("woocommerce") },
  { key: "firebase", name: "Firebase", category: "DATABASE", iconUrl: DEVICON("firebase/firebase-original.svg") },
];

export function getCatalogSkill(key: string): CatalogSkill | undefined {
  return SKILLS_CATALOG.find((s) => s.key === key);
}
