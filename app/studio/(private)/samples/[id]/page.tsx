import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SampleEditor } from "@/components/workspace/sample-editor";
import { PageTitle } from "@/components/workspace/ui";
import { getProfile } from "@/lib/data/profile";
import { portfolioUrl } from "@/lib/seo";
import { studioOwner } from "@/lib/workspace/owner";
import { findSample } from "@/lib/workspace/samples/store";
import { BUSINESS_TYPES, type BusinessType } from "@/lib/workspace/samples/types";

export const metadata: Metadata = { title: "Sample" };

export default async function SamplePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await studioOwner();
  const [sample, profile] = await Promise.all([findSample(session.sub, (await params).id), getProfile(session.sub)]);
  if (!sample) notFound();
  const type = (BUSINESS_TYPES as readonly string[]).includes(sample.businessType) ? (sample.businessType as BusinessType) : "business";
  return (
    <>
      <PageTitle title={sample.content.name} lead="Edit anything, check the preview, then publish and send the link." />
      <SampleEditor
        key={sample.updatedAt.toISOString()}
        id={sample.id}
        slug={sample.slug}
        businessType={type}
        status={sample.status}
        sourceUrl={sample.sourceUrl}
        siteUrl={portfolioUrl(session.username, profile)}
        securityIssue={sample.facts?.securityIssue ?? ""}
        noWebsite={sample.facts?.source === "details"}
        content={sample.content}
      />
    </>
  );
}
