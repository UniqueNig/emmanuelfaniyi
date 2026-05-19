import { ImageResponse } from "next/og";

const ACCENT = "#2d5bff";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

/**
 * Root favicon — generic Portfolio Builder mark. Shown on marketing, login,
 * signup, /explore, /admin, /platform — anywhere there's no per-user context.
 * Tenant portfolios at /u/<name> have their own icon.tsx that overrides this.
 */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: ACCENT,
          color: "white",
          fontSize: 22,
          fontWeight: 700,
          fontFamily: "sans-serif",
          borderRadius: 4,
        }}
      >
        P
      </div>
    ),
    { ...size }
  );
}
