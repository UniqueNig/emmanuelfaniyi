import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { Profile } from "@prisma/client";
import { absoluteAvatarUrl } from "@/lib/og-helpers";
import { resolveTheme } from "@/lib/themes";
import { initials, isBuilder } from "@/lib/studio";
import { areaList } from "@/lib/places";
import { portfolioUrl, type SeoPage } from "@/lib/seo";

const SIZE = { width: 1200, height: 630 };

/** Cloudinary photos are cropped and shrunk first; the originals are large. */
function photoUrl(avatarUrl: string | null | undefined, w: number, h: number): string | null {
  const url = absoluteAvatarUrl(avatarUrl);
  return url?.replace(/(res\.cloudinary\.com\/[^/]+\/image\/upload\/)/, `$1c_fill,g_north,w_${w},h_${h},q_auto,f_jpg/`) ?? null;
}

const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));

/** Navy panel with a faint grid and accent glow. An SVG, because Satori clips CSS radial gradients. */
function backdrop(brand: string): string {
  const { width, height } = SIZE;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs>
      <radialGradient id="g" gradientUnits="userSpaceOnUse" cx="1010" cy="200" r="640">
        <stop offset="0" stop-color="${brand}" stop-opacity="0.42"/><stop offset="1" stop-color="${brand}" stop-opacity="0"/>
      </radialGradient>
      <pattern id="p" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="${brand}" stroke-opacity="0.13"/></pattern>
    </defs>
    <rect width="100%" height="100%" fill="#070b18"/><rect width="100%" height="100%" fill="url(#p)"/><rect width="100%" height="100%" fill="url(#g)"/>
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/** Same wording as each page's own heading. */
function heading(page: SeoPage, name: string, role: string): [string, string] {
  switch (page) {
    case "about":
      return [`Hi, I'm ${name.split(/\s+/)[0]}.`, isBuilder(role) ? "I build for the web." : "Here's my story."];
    case "services":
      return ["Ways I can", "help you ship."];
    case "projects":
      return ["Built, shipped", "and in use."];
    case "contact":
      return ["Let's talk about", "your project."];
    default:
      return [name, role];
  }
}

const BADGE: Record<SeoPage, string> = {
  home: "Open to work",
  about: "About",
  services: "Services",
  projects: "Work",
  contact: "Contact",
};

/** Link preview in the Studio look: navy panel, grid, green glow, photo card, signature. */
export async function studioCard(username: string, profile: Profile | null, page: SeoPage) {
  const name = profile?.name?.trim() || `@${username}`;
  const role = profile?.title?.trim() || "Portfolio";
  const scale = resolveTheme(profile?.accent)?.scale;
  const brand = scale?.[500] ?? "#10b981";
  const bright = scale?.[400] ?? "#34d399";
  const photo = photoUrl(profile?.avatarUrl, 720, 900);
  const areas = areaList(profile?.serviceAreas);
  const [lead, accent] = heading(page, name, role);
  const address = portfolioUrl(username, profile).replace(/^https?:\/\//, "") + (page === "home" ? "" : `/${page}`);
  const longest = Math.max(lead.length, accent.length);
  const fontSize = longest > 20 ? 60 : longest > 17 ? 66 : 76;

  const [extraBold, semiBold, signature, mono] = await Promise.all([
    font("Archivo-ExtraBold.ttf"),
    font("Archivo-SemiBold.ttf"),
    font("MrsSaintDelafield.ttf"),
    font("GeistMono-Medium.ttf"),
  ]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#070b18", color: "#eef2ff", fontFamily: "Archivo" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={backdrop(brand)} width={SIZE.width} height={SIZE.height} style={{ position: "absolute", left: 0, top: 0 }} alt="" />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 12, display: "flex", background: brand }} />

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 770, padding: "66px 0 54px 64px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: "Geist Mono", fontSize: 20, letterSpacing: 2.5, textTransform: "uppercase" }}>
            <div style={{ display: "flex", background: "#eef2ff", color: "#070b18", borderRadius: 99, padding: "8px 18px" }}>{BADGE[page]}</div>
            {(page !== "home" || areas) && <div style={{ display: "flex", color: "#9aa6c9" }}>{page === "home" ? areas : role}</div>}
          </div>

          <div style={{ display: "flex", flexDirection: "column", fontSize, fontWeight: 800, lineHeight: 1.04, letterSpacing: -2.4 }}>
            <div style={{ display: "flex" }}>{lead}</div>
            <div style={{ display: "flex", color: bright }}>{accent}</div>
            {page !== "home" && areas && (
              <div style={{ display: "flex", marginTop: 26, fontSize: 29, fontWeight: 600, letterSpacing: -0.4, color: "#b8c2e0" }}>
                {`${name} · ${areas}`}
              </div>
            )}
            {page === "home" && isBuilder(role) && (
              <div style={{ display: "flex", marginTop: 26, fontSize: 29, fontWeight: 600, letterSpacing: -0.4, color: "#b8c2e0" }}>
                Websites, online stores and web apps
              </div>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: "Geist Mono", fontSize: 21, color: "#9aa6c9" }}>
            <div style={{ display: "flex", width: 54, height: 54, borderRadius: 15, background: brand, color: "#070b18", alignItems: "center", justifyContent: "center", fontFamily: "Archivo", fontWeight: 800, fontSize: 24 }}>
              {initials(name.replace(/^@/, ""))}
            </div>
            {address}
          </div>
        </div>

        <div style={{ position: "absolute", right: 64, top: 72, width: 356, height: 486, display: "flex", transform: "rotate(2.5deg)" }}>
          <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#ffffff", borderRadius: 34, padding: 16, boxShadow: "0 40px 80px rgba(0,0,0,0.55)" }}>
            <div style={{ display: "flex", width: 324, height: 364, borderRadius: 22, overflow: "hidden", background: brand, alignItems: "center", justifyContent: "center" }}>
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo} width={324} height={405} style={{ objectFit: "cover", alignSelf: "flex-start" }} alt="" />
              ) : (
                <div style={{ display: "flex", fontSize: 120, fontWeight: 800, color: "#070b18" }}>{initials(name.replace(/^@/, ""))}</div>
              )}
            </div>
            <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", fontFamily: "Signature", fontSize: 62, lineHeight: 1, whiteSpace: "nowrap", paddingTop: 14, color: scale?.[700] ?? "#047857" }}>
              {name.replace(/^@/, "")}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...SIZE,
      fonts: [
        { name: "Archivo", data: extraBold, weight: 800 },
        { name: "Archivo", data: semiBold, weight: 600 },
        { name: "Signature", data: signature, weight: 400 },
        { name: "Geist Mono", data: mono, weight: 500 },
      ],
    }
  );
}

/** The original Folonest preview, for portfolios on the classic design. */
export function classicCard(username: string, profile: Profile | null) {
  const name = profile?.name?.trim() || `@${username}`;
  const title = profile?.title?.trim() || "Portfolio";
  const tagline = profile?.tagline?.trim() || profile?.bio?.trim().slice(0, 140) || "Built with Folonest.";
  const accent = resolveTheme(profile?.accent)?.scale[500] ?? "#2d5bff";
  const avatarUrl = absoluteAvatarUrl(profile?.avatarUrl);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0a0a0b",
          color: "#f7f7f8",
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontSize: 24,
            color: "#87878f",
          }}
        >
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: 999,
              background: accent,
            }}
          />
          /u/{username}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
          <div
            style={{
              width: 140,
              height: 140,
              borderRadius: 999,
              background: accent,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 56,
              fontWeight: 700,
              color: "white",
              flexShrink: 0,
              overflow: "hidden",
            }}
          >
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                width={140}
                height={140}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                alt=""
              />
            ) : (
              initials(name.replace(/^@/, "")) || "??"
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{
                fontSize: 72,
                lineHeight: 1.05,
                fontWeight: 600,
                letterSpacing: -2,
                maxWidth: 800,
              }}
            >
              {name}
            </div>
            <div style={{ fontSize: 30, color: accent }}>{title}</div>
          </div>
        </div>

        <div
          style={{
            fontSize: 26,
            color: "#b1b1b9",
            maxWidth: 1000,
            lineHeight: 1.35,
          }}
        >
          {tagline}
        </div>
      </div>
    ),
    SIZE
  );
}
