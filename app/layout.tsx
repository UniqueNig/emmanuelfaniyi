import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

// Root-level defaults for the SaaS — they apply to marketing / login / signup /
// explore / admin. Per-user portfolio pages override these via their own
// generateMetadata in app/(site)/u/[username]/layout.tsx, so visitors of
// /u/<name> see THAT user's name, not the SaaS operator's.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Portfolio Builder — Ship a developer-grade portfolio in minutes",
    template: "%s — Portfolio Builder",
  },
  description:
    "Build a beautiful, SEO-friendly portfolio with a built-in admin panel. No code, no redeploys — sign up, fill it in, share your link.",
  keywords: [
    "Portfolio Builder",
    "Portfolio website",
    "Developer portfolio",
    "Designer portfolio",
    "Online resume",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Portfolio Builder",
    title: "Portfolio Builder — Ship a developer-grade portfolio in minutes",
    description:
      "Build a beautiful, SEO-friendly portfolio with a built-in admin panel. Free while in early access.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Portfolio Builder — Ship a developer-grade portfolio in minutes",
    description:
      "Build a beautiful, SEO-friendly portfolio with a built-in admin panel.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0b" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Read the user's theme preference from the cookie set by ThemeProvider.
  // Resolving server-side means the initial HTML already has the right
  // `.dark` / `.light` class — no client script, no flash, no React 19
  // <script> warning. For first-time visitors with no cookie we default to
  // `dark`; the provider will flip to system preference after hydration if
  // they haven't explicitly chosen.
  const cookieStore = await cookies();
  const stored = cookieStore.get("theme")?.value;
  const resolved =
    stored === "light" || stored === "dark" ? stored : "dark";

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased ${resolved}`}
      style={{ colorScheme: resolved }}
    >
      <body className="min-h-full bg-background text-foreground">
        <ThemeProvider initialTheme={resolved}>{children}</ThemeProvider>
      </body>
    </html>
  );
}
