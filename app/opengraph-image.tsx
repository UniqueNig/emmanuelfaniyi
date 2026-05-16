import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Emmanuel Faniyi — Developer & Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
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
            gap: 12,
            fontSize: 24,
            color: "#87878f",
          }}
        >
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: 999,
              background: "#2d5bff",
            }}
          />
          emmanuelfaniyi.vercel.app
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 88, lineHeight: 1.05, fontWeight: 600, letterSpacing: -2 }}>
            Emmanuel Faniyi
          </div>
          <div style={{ fontSize: 36, color: "#b1b1b9", maxWidth: 900 }}>
            Developer & Engineer — building digital products with intention.
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#87878f" }}>
          <span>Projects · Services · Writing</span>
          <span>↗ Portfolio</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
