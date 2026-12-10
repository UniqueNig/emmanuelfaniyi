import type { Metadata } from "next";
import { ProposalGenerator } from "@/components/workspace/proposal-generator";
import { PageTitle } from "@/components/workspace/ui";
import { prisma } from "@/lib/prisma";
import { parsePrice } from "@/lib/workspace/format";
import { studioOwner } from "@/lib/workspace/owner";
import { PRESETS } from "@/lib/workspace/presets";

export const metadata: Metadata = { title: "New proposal" };

type Query = { name?: string; company?: string; email?: string; phone?: string };

/** ?name=&company=&email=&phone= fill in the client, for links from a lead list. */
export default async function NewProposalPage({ searchParams }: { searchParams: Promise<Query> }) {
  const { sub: userId } = await studioOwner();
  const [services, q] = await Promise.all([prisma.service.findMany({ where: { userId } }), searchParams]);
  const presets = PRESETS.map((p) => {
    const s = services.find((x) => x.slug === p.service);
    return { key: p.key, label: p.label, price: { NGN: parsePrice(s?.priceFrom), USD: parsePrice(s?.priceFromUsd) }, timeline: s?.timeline ?? null };
  });
  const text = (v: unknown) => (typeof v === "string" ? v.slice(0, 160) : "");
  return (
    <>
      <PageTitle title="New proposal" lead="Everything else is written from your services, your process and your past work." />
      <ProposalGenerator presets={presets} client={{ name: text(q.name), company: text(q.company), email: text(q.email), phone: text(q.phone) }} />
    </>
  );
}
