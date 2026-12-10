import type { Metadata } from "next";
import { studioDisplay, studioSignature } from "@/components/studio/fonts";
import { prisma } from "@/lib/prisma";
import { resolveTheme, themeCssVars } from "@/lib/themes";

export const metadata: Metadata = {
  title: { absolute: "Studio", template: "%s · Studio" },
  robots: { index: false, follow: false },
};

/** Dresses the private Studio in the owner's portfolio colours and type. */
export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  const owner = await prisma.user.findFirst({ where: { role: "OWNER" }, select: { profile: { select: { accent: true } } } });
  const accent = owner?.profile?.accent ?? "emerald";
  return (
    <div
      data-portfolio-theme={resolveTheme(accent)?.key ?? "default"}
      data-design="studio"
      className={`${studioDisplay.variable} ${studioSignature.variable} min-h-screen bg-background text-foreground`}
    >
      <style dangerouslySetInnerHTML={{ __html: themeCssVars(accent) }} />
      {children}
    </div>
  );
}
