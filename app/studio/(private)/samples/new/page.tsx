import type { Metadata } from "next";
import { SampleBuilder } from "@/components/workspace/sample-builder";
import { PageTitle } from "@/components/workspace/ui";
import { hasGemini } from "@/lib/workspace/gemini";
import { studioOwner } from "@/lib/workspace/owner";

export const metadata: Metadata = { title: "New sample" };

export default async function NewSamplePage() {
  await studioOwner();
  return (
    <>
      <PageTitle
        title="New sample"
        lead="Studio reads their public website (name, logo, colours, photos, contact details, rating) and builds a concept homepage you can edit before anyone sees it."
      />
      <SampleBuilder hasGemini={hasGemini()} />
    </>
  );
}
