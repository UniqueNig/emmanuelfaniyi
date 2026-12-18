import type { Metadata } from "next";
import { SampleBuilder, type BuilderStart } from "@/components/workspace/sample-builder";
import { PageTitle } from "@/components/workspace/ui";
import { hasGemini } from "@/lib/workspace/gemini";
import { studioOwner } from "@/lib/workspace/owner";
import { BUSINESS_TYPES, type BusinessType } from "@/lib/workspace/samples/types";

export const metadata: Metadata = { title: "New sample" };

type Query = Record<string, string | string[] | undefined>;

/** Map common niche words (from a lead list) to a business type. */
function typeFrom(value: string): BusinessType {
  const v = value.toLowerCase();
  if ((BUSINESS_TYPES as readonly string[]).includes(v)) return v as BusinessType;
  if (/restaurant|food|cafe|café|bar|bakery|catering|kitchen|eatery/.test(v)) return "restaurant";
  if (/clinic|dental|dentist|health|medical|hospital|pharmacy|physio/.test(v)) return "clinic";
  if (/salon|spa|barber|beauty|hair|nail|lash/.test(v)) return "salon";
  if (/shop|store|boutique|retail|fashion|market/.test(v)) return "shop";
  return "business";
}

/**
 * Prefilled from a link, e.g. from Fieldnote:
 * ?url= for a business with a website, or ?name=&type=&city=&country=&phone=&whatsapp=&email=&address=&maps= without one.
 */
export default async function NewSamplePage({ searchParams }: { searchParams: Promise<Query> }) {
  await studioOwner();
  const q = await searchParams;
  const text = (key: string, max = 160) => {
    const v = q[key];
    return (Array.isArray(v) ? v[0] : v)?.slice(0, max).trim() ?? "";
  };
  const url = text("url", 500);
  const maps = text("maps", 500);
  const start: BuilderStart = {
    mode: url || !text("name") ? "website" : "details",
    url,
    details: {
      name: text("name", 80),
      businessType: typeFrom(text("type", 60)),
      city: text("city", 80),
      country: text("country", 60),
      phone: text("phone", 30),
      whatsapp: text("whatsapp", 20).replace(/\D/g, ""),
      email: text("email", 120),
      address: text("address"),
      mapsUrl: /^https:\/\//.test(maps) ? maps : "",
      socialUrl: "",
      offers: "",
      about: "",
      images: [],
      color: "",
    },
  };
  return (
    <>
      <PageTitle
        title="New sample"
        lead="Build a concept homepage from their website, or from what you know about them if they don't have one yet. You can edit everything before anyone sees it."
      />
      <SampleBuilder hasGemini={hasGemini()} start={start} />
    </>
  );
}
