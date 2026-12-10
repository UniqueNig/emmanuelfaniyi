import type { Metadata } from "next";
import { SettingsForm } from "@/components/workspace/settings-form";
import { PageTitle } from "@/components/workspace/ui";
import { hasGemini } from "@/lib/workspace/gemini";
import { getSettings, studioOwner } from "@/lib/workspace/owner";

export const metadata: Metadata = { title: "Settings" };

export default async function StudioSettingsPage() {
  const settings = await getSettings((await studioOwner()).sub);
  return (
    <>
      <PageTitle title="Settings" lead={`The caption writer is ${hasGemini() ? "connected to Gemini" : "not connected yet. Until it is, the calendar uses a ready-made first week"}.`} />
      <SettingsForm initial={settings} />
    </>
  );
}
