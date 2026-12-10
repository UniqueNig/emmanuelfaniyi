import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/auth";
import { PageHeader } from "@/components/admin/page-header";
import { FaqManager, ProcessManager } from "./content-manager";

export default async function FaqAdminPage() {
  const session = await verifySession();
  const [faqs, steps] = await Promise.all([
    prisma.faq.findMany({
      where: { userId: session.sub },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    }),
    prisma.processStep.findMany({
      where: { userId: session.sub },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <PageHeader
        title="FAQ & Process"
        description="Shown on the Studio design's home page. Each section stays hidden until it has at least one entry."
      />
      <div className="flex flex-col gap-12">
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[color:var(--muted)]">
            How I work
          </h2>
          <ProcessManager items={steps} />
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[color:var(--muted)]">
            Frequently asked questions
          </h2>
          <FaqManager items={faqs} />
        </section>
      </div>
    </div>
  );
}
