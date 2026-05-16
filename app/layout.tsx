import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ThemeScript } from "@/components/providers/theme-script";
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

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Emmanuel Faniyi — Developer & Engineer",
    template: "%s — Emmanuel Faniyi",
  },
  description:
    "Emmanuel Faniyi is a developer building modern, performant web and mobile experiences. Explore selected projects, services, and ways to get in touch.",
  keywords: [
    "Emmanuel Faniyi",
    "Software Developer",
    "Full-Stack Developer",
    "Next.js Developer",
    "Portfolio",
  ],
  authors: [{ name: "Emmanuel Faniyi" }],
  creator: "Emmanuel Faniyi",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Emmanuel Faniyi",
    title: "Emmanuel Faniyi — Developer & Engineer",
    description:
      "Selected work, services, and writing from Emmanuel Faniyi — a developer who ships modern web and mobile products.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Emmanuel Faniyi — Developer & Engineer",
    description: "Selected work, services, and writing from Emmanuel Faniyi.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0b" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-full bg-background text-foreground">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
