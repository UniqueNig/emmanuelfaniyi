import "server-only";
import type { Metadata } from "next";
import type { Profile, Service, Skill } from "@prisma/client";
import { getProfile, getServices } from "./data/profile";
import { getUserByUsername } from "./data/user";
import { areaList } from "./places";
import { isBuilder, profileSocials } from "./studio";
import { getTenantUsername } from "./tenants";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

// Google Search Console ownership codes, by main address. Public by design; keep
// them in place, since Google re-checks. A new domain needs its own entry.
const GOOGLE_VERIFICATION: Record<string, string> = {
  "https://emmanuelfaniyi.vercel.app": "1htl3z41EIcXT52Ah7UWywzcPgH2FtIJtKksMyLifFg",
};

export const SEO_PAGES = ["home", "about", "services", "projects", "contact"] as const;
export type SeoPage = (typeof SEO_PAGES)[number];

/**
 * The one address search engines should index for this portfolio, no trailing
 * slash. The same portfolio can be served by the SaaS (/u/<name>) and by a
 * single-tenant deployment, so the owner's `mainUrl` wins on both.
 */
export function portfolioUrl(username: string, profile: Pick<Profile, "mainUrl"> | null): string {
  const main = profile?.mainUrl?.trim().replace(/\/+$/, "");
  if (main && /^https?:\/\//i.test(main)) return main;
  return getTenantUsername() === username ? siteUrl : `${siteUrl}/u/${username}`;
}

function pageUrl(base: string, page: SeoPage): string {
  return page === "home" ? base : `${base}/${page}`;
}

function pageText(page: SeoPage, name: string, profile: Profile | null, services: Service[]) {
  const role = profile?.title?.trim() ?? "";
  const areas = areaList(profile?.serviceAreas);

  // Local wording needs a role and at least one city; everyone else keeps the
  // plain titles. `absolute` skips the layout's "%s — Name" template.
  if (areas && role && isBuilder(role)) {
    const spoken = `${(profile?.serviceAreas ?? []).join(", ")} and remote clients`;
    const priced = services.find((s) => s.priceFrom);
    const article = /^[aeiou]/i.test(role) ? "an" : "a";
    const text: Record<SeoPage, { title: string; description: string }> = {
      home: {
        title: `${name} — ${role} in ${areas}`,
        description: `${name} is ${article} ${role.toLowerCase()} building websites, online stores and web apps for ${spoken}. See my work, prices and contact.`,
      },
      about: {
        title: `About ${name}, ${role} in ${areas}`,
        description: `Meet ${name}, ${article} ${role.toLowerCase()} working with ${spoken}. Experience, skills, education and CV.`,
      },
      services: {
        title: `Web Development Services in ${areas} — ${name}`,
        description: `Website, online store and web app development for ${spoken}.${priced ? ` ${priced.title} from ${priced.priceFrom}.` : ""} See prices and timelines.`,
      },
      projects: {
        title: `Websites & Web Apps by ${name}, ${role}`,
        description: `Websites, online stores and web apps built by ${name}, a web developer in ${areaList(profile?.serviceAreas, "and")}. Each has a case study.`,
      },
      contact: {
        title: `Hire ${article} ${role} in ${areas} — ${name}`,
        description: `Need a website or web app? Contact ${name}, web developer for ${spoken}, by WhatsApp, phone, email or the project form.`,
      },
    };
    return { ...text[page], absolute: true };
  }

  const lead = role ? `${name} — ${role}` : name;
  const summary =
    profile?.tagline?.trim() || profile?.bio?.trim().slice(0, 120) || "Portfolio: projects, services, and contact.";
  const plain: Record<SeoPage, { title: string; description: string }> = {
    home: { title: lead, description: `${lead}. ${summary}` },
    about: { title: "About", description: `About ${name}: background, experience, skills, and the tools they build with.` },
    services: { title: "Services", description: `Services offered by ${name}.` },
    projects: { title: "Projects", description: `Selected projects by ${name}.` },
    contact: { title: "Contact", description: `Get in touch with ${name}.` },
  };
  return { ...plain[page], absolute: page === "home" };
}

/**
 * Title, description, canonical URL and link preview for one portfolio page.
 * Each page must name ITSELF as canonical: inheriting the layout's home URL
 * tells search engines to drop the page.
 */
export async function portfolioMetadata(username: string, page: SeoPage): Promise<Metadata> {
  const user = await getUserByUsername(username);
  if (!user) return { title: "Not found", robots: { index: false, follow: false } };
  const [profile, services] = await Promise.all([getProfile(user.id), getServices(user.id)]);

  const name = profile?.name?.trim() || `@${username}`;
  const { title, description, absolute } = pageText(page, name, profile, services);
  const base = portfolioUrl(username, profile);
  const url = pageUrl(base, page);
  const socialTitle = absolute ? title : `${title} — ${name}`;
  // Versioned so WhatsApp, LinkedIn, X etc. refetch after a profile edit.
  const version = profile?.updatedAt ? new Date(profile.updatedAt).getTime() : 0;
  const images = [
    { url: `${base}/og/${page}?v=${version}`, width: 1200, height: 630, alt: socialTitle },
  ];

  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    verification: page === "home" ? { google: GOOGLE_VERIFICATION[base] } : undefined,
    openGraph: {
      type: page === "home" || page === "about" ? "profile" : "website",
      locale: "en_US",
      siteName: name,
      url,
      title: socialTitle,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title: socialTitle, description, images },
  };
}

// ─── Structured data (JSON-LD) ──────────────────────────────────────────

function cities(profile: Profile | null) {
  const country = profile?.location?.split(",").at(-1)?.trim();
  return (profile?.serviceAreas ?? []).map((name) => ({
    "@type": "City",
    name,
    ...(country && country !== name ? { containedInPlace: { "@type": "Country", name: country } } : {}),
  }));
}

/** Site name and owner, for the home page. Only facts already shown on the site. */
export function personJsonLd(username: string, profile: Profile | null, skills: Pick<Skill, "name">[]) {
  const base = portfolioUrl(username, profile);
  const name = profile?.name ?? username;
  const areas = cities(profile);
  return {
    "@context": "https://schema.org",
    "@graph": [
      // The name Google can show above the link in results.
      { "@type": "WebSite", name, url: `${base}/` },
      {
        "@type": "ProfilePage",
        url: base,
        mainEntity: {
          "@type": "Person",
          "@id": `${base}#person`,
          name,
          url: base,
          jobTitle: profile?.title,
          description: profile?.bio,
          image: profile?.avatarUrl && /^https?:/.test(profile.avatarUrl) ? profile.avatarUrl : undefined,
          sameAs: profileSocials(profile).map((s) => s.href),
          knowsAbout: skills.map((s) => s.name),
          workLocation: areas.length ? areas : undefined,
        },
      },
    ],
  };
}

/** "₦850,000" -> 850000. Null when there is no usable number. */
function amount(price: string | null): number | null {
  const n = Number(price?.replace(/[^\d.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function servicesJsonLd(username: string, profile: Profile | null, services: Service[]) {
  const base = portfolioUrl(username, profile);
  const areas = cities(profile);
  return {
    "@context": "https://schema.org",
    "@graph": services.map((s) => {
      const offers = [
        s.priceFrom?.includes("₦") ? { currency: "NGN", min: amount(s.priceFrom) } : null,
        s.priceFromUsd?.includes("$") ? { currency: "USD", min: amount(s.priceFromUsd) } : null,
      ].filter((o): o is { currency: string; min: number } => Boolean(o?.min));
      return {
        "@type": "Service",
        name: s.title,
        description: s.description,
        url: `${base}/services`,
        provider: { "@type": "Person", "@id": `${base}#person`, name: profile?.name ?? username, url: base },
        areaServed: areas.length ? areas : undefined,
        offers: offers.length
          ? offers.map((o) => ({
              "@type": "Offer",
              priceCurrency: o.currency,
              priceSpecification: { "@type": "PriceSpecification", priceCurrency: o.currency, minPrice: o.min },
            }))
          : undefined,
      };
    }),
  };
}
