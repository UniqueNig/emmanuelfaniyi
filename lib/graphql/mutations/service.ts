import { revalidateTag } from "next/cache";
import { builder, requireAdmin } from "../builder";
import { prisma } from "../../prisma";

const ServiceInput = builder.inputType("ServiceInput", {
  fields: (t) => ({
    slug: t.string({ required: true }),
    title: t.string({ required: true }),
    description: t.string({ required: true }),
    icon: t.string({ required: false }),
    features: t.stringList({ required: true }),
    order: t.int({ required: false }),
    featured: t.boolean({ required: false }),
    published: t.boolean({ required: false }),
  }),
});

function invalidate() {
  revalidateTag("services", { expire: 0 });
}

builder.mutationField("createService", (t) =>
  t.prismaField({
    type: "Service",
    args: { input: t.arg({ type: ServiceInput, required: true }) },
    resolve: async (query, _root, { input }, ctx) => {
      requireAdmin(ctx);
      const max = await prisma.service.aggregate({ _max: { order: true } });
      const result = await prisma.service.create({
        ...query,
        data: {
          slug: input.slug,
          title: input.title,
          description: input.description,
          icon: input.icon ?? null,
          features: input.features,
          order: input.order ?? (max._max.order ?? -1) + 1,
          featured: input.featured ?? true,
          published: input.published ?? true,
        },
      });
      invalidate();
      return result;
    },
  })
);

builder.mutationField("updateService", (t) =>
  t.prismaField({
    type: "Service",
    args: {
      id: t.arg.string({ required: true }),
      input: t.arg({ type: ServiceInput, required: true }),
    },
    resolve: async (query, _root, { id, input }, ctx) => {
      requireAdmin(ctx);
      const result = await prisma.service.update({
        ...query,
        where: { id },
        data: {
          slug: input.slug,
          title: input.title,
          description: input.description,
          icon: input.icon ?? null,
          features: input.features,
          ...(input.order != null ? { order: input.order } : {}),
          ...(input.featured != null ? { featured: input.featured } : {}),
          ...(input.published != null ? { published: input.published } : {}),
        },
      });
      invalidate();
      return result;
    },
  })
);

builder.mutationField("deleteService", (t) =>
  t.boolean({
    args: { id: t.arg.string({ required: true }) },
    resolve: async (_root, { id }, ctx) => {
      requireAdmin(ctx);
      await prisma.service.delete({ where: { id } });
      invalidate();
      return true;
    },
  })
);
