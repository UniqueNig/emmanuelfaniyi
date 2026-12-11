import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import type { Profile } from "@prisma/client";
import { resolveTheme } from "@/lib/themes";
import { GRAPHIC_SIZES, type GraphicSize, type Media } from "@/lib/workspace/types";

const asset = (path: string) => readFile(join(process.cwd(), "assets", path));
/** Satori can't read local files itself, so pictures go in as data URLs. */
const jpeg = (data: Buffer) => `data:image/jpeg;base64,${data.toString("base64")}`;

/** Emoji would be fetched from a third-party CDN and don't suit the type. */
const clean = (s: string) => s.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "").replace(/\s+/g, " ").trim();

/** "https://www.instagram.com/someone/" to "@someone" */
const handle = (url: string | null | undefined) => {
  const name = url?.replace(/[?#].*$/, "").replace(/\/+$/, "").split("/").pop()?.replace(/^@/, "");
  return name ? `@${name}` : "";
};

const cloudinary = (url: string, transform: string) => url.replace(/(res\.cloudinary\.com\/[^/]+\/image\/upload\/)/, `$1${transform}/`);

type Scale = Record<number, string>;

/** One ribbon of fine lines that twists as it crosses, as fractions of the canvas. */
const RIBBON = { from: [-0.1, 0.95, 0.35, 0.99, 0.55, 0.55, 1.1, 0.43], to: [-0.1, 0.79, 0.45, 0.73, 0.62, 1.03, 1.1, 0.79], lines: 28 };

/** Near black behind the words, opening into the portfolio's own colour at the bottom right. */
function backdrop(width: number, height: number, scale: Scale): string {
  const ribbon = Array.from({ length: RIBBON.lines }, (_, i) => {
    const t = i / (RIBBON.lines - 1);
    const p = RIBBON.from.map((v, j) => ((v + (RIBBON.to[j] - v) * t) * (j % 2 ? height : width)).toFixed(1));
    return `M${p[0]} ${p[1]}C${p.slice(2).join(" ")}`;
  }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${scale[900]}" stop-opacity="0.2"/><stop offset="0.55" stop-color="${scale[900]}" stop-opacity="0.72"/><stop offset="1" stop-color="${scale[600]}"/>
      </linearGradient>
      <radialGradient id="r" gradientUnits="userSpaceOnUse" cx="${width}" cy="${height}" r="${Math.min(width, height) * 0.85}">
        <stop offset="0" stop-color="${scale[500]}" stop-opacity="0.75"/><stop offset="1" stop-color="${scale[500]}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="l" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${width}" y2="0">
        <stop offset="0" stop-color="${scale[300]}" stop-opacity="0.05"/><stop offset="0.55" stop-color="${scale[300]}" stop-opacity="0.26"/><stop offset="1" stop-color="${scale[100]}" stop-opacity="0.5"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="#020807"/><rect width="100%" height="100%" fill="url(#g)"/><rect width="100%" height="100%" fill="url(#r)"/>
    <path d="${ribbon}" fill="none" stroke="url(#l)" stroke-width="1.5"/>
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/** The background of a photo post. assets/posts/me-<size>.jpg keep the owner on the right, clear of the card. */
async function photoFor(size: GraphicSize, own?: Buffer): Promise<string> {
  if (!own) return jpeg(await asset(`posts/me-${size}.jpg`));
  const { width, height } = GRAPHIC_SIZES[size];
  // "attention" keeps the face in view when the photo has to be cropped.
  return jpeg(await sharp(own).rotate().resize(width, height, { fit: "cover", position: "attention" }).jpeg({ quality: 88 }).toBuffer());
}

export type GraphicInput = {
  profile: Profile | null;
  media: Media;
  /** Cover picture of the project being featured, if any. */
  projectImage: string | null;
  size: GraphicSize;
  /** A photo the owner picked for a photo post, in place of the usual one. */
  photo?: Buffer;
};

/** A ready-to-post PNG. Always signed with the owner's picture, name and handle. */
export async function socialGraphic({ profile, media, projectImage, size, photo }: GraphicInput): Promise<ImageResponse> {
  const { width: W, height: H } = GRAPHIC_SIZES[size];
  const wide = size === "wide";
  const square = size === "square";
  const scale: Scale = (resolveTheme(profile?.accent) ?? resolveTheme("emerald")!).scale;
  const accent = scale[300];
  const name = profile?.name?.trim() ?? "";
  const site = profile?.mainUrl?.replace(/^https?:\/\//, "").replace(/\/$/, "") ?? "";
  // The wide size is for X, where the handle can differ.
  const at = wide ? handle(profile?.twitter) || handle(profile?.instagram) : handle(profile?.instagram) || handle(profile?.twitter);
  // A closing full stop only looks right when there is more than one sentence.
  const words = clean(media.headline);
  const headline = words.indexOf(".") === words.length - 1 ? words.slice(0, -1) : words;
  const ask = clean(media.ask ?? "");
  const points = media.points.map(clean).filter(Boolean);
  const isPhoto = media.type === "photo";

  const [regular, semiBold, script, face, background, pair] = await Promise.all([
    asset("fonts/Archivo-Regular.ttf"),
    asset("fonts/Archivo-SemiBold.ttf"),
    asset("fonts/MrsSaintDelafield.ttf"),
    asset("posts/me-face.jpg").then(jpeg),
    isPhoto ? photoFor(size, photo) : backdrop(W, H, scale),
    media.beforeAfter ? Promise.all(["before", "after"].map((when) => asset(`posts/${media.beforeAfter}-${when}.jpg`).then(jpeg))) : null,
  ]);

  const signature = (d: number) => (
    <div style={{ display: "flex", alignItems: "center", gap: d * 0.12 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={face} width={d} height={d} style={{ borderRadius: d, border: `${Math.round(d * 0.018)}px solid #ffffff` }} alt="" />
      <div style={{ display: "flex", flexDirection: "column", gap: d * 0.03 }}>
        <div style={{ display: "flex", fontSize: d * 0.2, letterSpacing: -0.5 }}>{name}</div>
        {at && <div style={{ display: "flex", fontSize: d * 0.145, opacity: 0.85 }}>{at}</div>}
      </div>
    </div>
  );

  const picture = !isPhoto && projectImage;
  const scores = media.scores ?? [];
  const busy = points.length > 0 || picture || pair || scores.length > 0;
  const n = headline.length;
  const titleSize = isPhoto ? (n > 40 ? 52 : 60) : busy ? (n > 40 ? 60 : 68) : n > 70 ? 70 : n > 40 ? 80 : 92;
  const title = <div style={{ display: "flex", fontSize: titleSize, fontWeight: 600, lineHeight: 1.22, letterSpacing: -titleSize * 0.012, textWrap: "balance" }}>{headline}</div>;
  const question = ask && <div style={{ display: "flex", fontSize: isPhoto ? 36 : Math.round(titleSize * 0.74), fontWeight: 600, lineHeight: 1.25, textWrap: "balance" }}>{ask}</div>;

  const fonts = [
    { name: "Archivo", data: regular, weight: 400 as const },
    { name: "Archivo", data: semiBold, weight: 600 as const },
    { name: "Signature", data: script, weight: 400 as const },
  ];
  const canvas = { width: "100%", height: "100%", display: "flex", position: "relative", background: "#000000", color: "#ffffff", fontFamily: "Archivo" } as const;
  const fill = (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={background} width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }} alt="" />
  );

  if (isPhoto) {
    return new ImageResponse(
      (
        <div style={canvas}>
          {fill}
          <div style={{ display: "flex", flexDirection: "column", gap: 34, position: "absolute", left: wide ? 72 : 64, bottom: wide ? 72 : 76, width: wide ? 600 : 540, background: `linear-gradient(140deg, #03110c 0%, ${scale[900]} 62%, ${scale[600]} 100%)`, borderRadius: 28, padding: "42px 44px 48px" }}>
            {signature(124)}
            {title}
            {question || null}
          </div>
        </div>
      ),
      { width: W, height: H, fonts }
    );
  }

  const list = points.length > 0 && (
    <div style={{ display: "flex", flexDirection: "column", width: "100%", gap: square ? 24 : wide ? 22 : 36 }}>
      {points.map((p, i) => (
        <div key={i} style={{ display: "flex", gap: 26, fontSize: 46, lineHeight: 1.25 }}>
          <div style={{ display: "flex", width: 40, flexShrink: 0, fontWeight: 600, color: accent }}>{i + 1}</div>
          <div style={{ display: "flex", flex: 1 }}>{p}</div>
        </div>
      ))}
    </div>
  );

  const pad = wide ? 96 : 100;
  const frameW = wide ? 720 : W - pad * 2;
  const frameH = wide ? 460 : square ? 440 : 600;
  const frame = picture && (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={cloudinary(picture, `c_fill,g_north,w_${frameW},h_${frameH},q_auto:good,f_jpg`)} width={frameW} height={frameH} style={{ objectFit: "cover", objectPosition: "top", borderRadius: 20, border: "2px solid rgba(255,255,255,0.22)" }} alt="" />
  );

  // The old look sits behind, smaller; the new one overlaps its corner. Pictures are 1440 x 860.
  const [areaW, areaH, oldW, newW] = wide ? [760, 530, 450, 570] : square ? [880, 520, 420, 540] : [880, 720, 540, 730];
  const shot = (src: string, label: string, w: number, where: Record<string, number>, fresh: boolean) => (
    <div style={{ display: "flex", flexDirection: "column", position: "absolute", width: w, ...where }}>
      <div style={{ display: "flex", alignSelf: fresh ? "flex-end" : "flex-start", marginBottom: 12, fontSize: 30, fontWeight: 600 }}>{label}</div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} width={w} height={Math.round((w * 860) / 1440)} style={{ borderRadius: 20, border: "2px solid rgba(255,255,255,0.22)", boxShadow: "0 24px 70px rgba(0,0,0,0.6)" }} alt="" />
    </div>
  );
  const compare = pair && (
    <div style={{ display: "flex", position: "relative", width: areaW, height: areaH, flexShrink: 0 }}>
      {shot(pair[0], "Before", oldW, { left: 0, top: 0 }, false)}
      {shot(pair[1], "After", newW, { right: 0, bottom: 0 }, true)}
    </div>
  );
  // PageSpeed-style rings: the new score inside, the old one underneath.
  const ringD = wide ? 150 : square ? 168 : 220;
  const ring = (score: number) => {
    const r = ringD / 2 - 9;
    const length = 2 * Math.PI * r;
    const colour = score >= 90 ? "#0cce6b" : score >= 50 ? "#ffa400" : "#ff4e42";
    return (
      <div style={{ display: "flex", position: "relative", width: ringD, height: ringD, alignItems: "center", justifyContent: "center" }}>
        <svg width={ringD} height={ringD} viewBox={`0 0 ${ringD} ${ringD}`} style={{ position: "absolute", left: 0, top: 0 }}>
          <circle cx={ringD / 2} cy={ringD / 2} r={r} fill="#020807" fillOpacity={0.6} stroke="rgba(255,255,255,0.14)" strokeWidth={12} />
          <circle
            cx={ringD / 2}
            cy={ringD / 2}
            r={r}
            fill="none"
            stroke={colour}
            strokeWidth={12}
            strokeLinecap="round"
            strokeDasharray={`${(length * score) / 100} ${length}`}
            transform={`rotate(-90 ${ringD / 2} ${ringD / 2})`}
          />
        </svg>
        <div style={{ display: "flex", fontSize: ringD * 0.34, fontWeight: 600, color: colour, letterSpacing: -1 }}>{score}</div>
      </div>
    );
  };
  const scoreGrid = scores.length > 0 && (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", rowGap: wide ? 26 : 40, width: wide ? 560 : square ? "100%" : 760, alignSelf: wide ? "center" : "center" }}>
      {scores.map((s, i) => (
        <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, width: wide || !square ? "48%" : "24%" }}>
          {ring(s.after)}
          <div style={{ display: "flex", fontSize: wide ? 28 : square ? 26 : 34, fontWeight: 600, textAlign: "center" }}>{s.label}</div>
          <div style={{ display: "flex", fontSize: wide ? 24 : square ? 22 : 28, opacity: 0.75 }}>{s.before === s.after ? "Kept" : `Was ${s.before}`}</div>
        </div>
      ))}
    </div>
  );
  const visual = compare || frame || scoreGrid;

  const play = media.type === "video" && (
    <div style={{ display: "flex", width: 132, height: 132, borderRadius: 132, background: "#ffffff", alignItems: "center", justifyContent: "center" }}>
      <svg width="54" height="61" viewBox="0 0 62 70" style={{ marginLeft: 10 }}>
        <path d="M6 4 L58 35 L6 66 Z" fill="#000000" stroke="#000000" strokeWidth="8" strokeLinejoin="round" />
      </svg>
    </div>
  );

  return new ImageResponse(
    (
      <div style={canvas}>
        {fill}
        <div style={{ display: "flex", position: "absolute", left: 44, top: 44 }}>{signature(wide ? 190 : 216)}</div>
        <div
          style={{
            display: "flex",
            flexDirection: visual && wide ? "row" : "column",
            justifyContent: visual && wide ? "space-between" : "center",
            alignItems: visual && wide ? "center" : "flex-start",
            gap: visual ? 48 : square ? 48 : 64,
            width: "100%",
            height: "100%",
            // Leaves the top to the signature and keeps the words above the footer.
            padding: wide ? `220px ${pad}px 100px` : `${square ? 262 : 290}px ${pad}px ${square ? 110 : 150}px`,
          }}
        >
          {play || null}
          {visual && wide ? <div style={{ display: "flex", flex: 1 }}>{title}</div> : title}
          {list || null}
          {visual || null}
          {question || null}
        </div>
        <div style={{ display: "flex", position: "absolute", left: pad, right: pad, bottom: wide ? 34 : 44, height: 64, alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 28, opacity: 0.85 }}>{site}</div>
          <div style={{ display: "flex", fontFamily: "Signature", fontSize: 66, lineHeight: 1, whiteSpace: "nowrap", paddingTop: 12 }}>{name}</div>
        </div>
      </div>
    ),
    { width: W, height: H, fonts }
  );
}
