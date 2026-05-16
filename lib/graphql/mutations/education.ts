import { revalidateTag } from "next/cache";
import { builder, requireAdmin } from "../builder";
import { prisma } from "../../prisma";

const EducationInput = builder.inputType("EducationInput", {
  fields: (t) => ({
    school: t.string({ required: true }),
    degree: t.string({ required: true }),
    range: t.string({ required: true }),
    location: t.string({ required: false }),
    description: t.string({ required: false }),
    order: t.int({ required: false }),
  }),
});

function invalidate() {
  revalidateTag("education-list", { expire: 0 });
}

builder.mutationField("createEducation", (t) =>
  t.prismaField({
    type: "Education",
    args: { input: t.arg({ type: EducationInput, required: true }) },
    resolve: async (query, _root, { input }, ctx) => {
      requireAdmin(ctx);
      const max = await prisma.education.aggregate({ _max: { order: true } });
      const result = await prisma.education.create({
        ...query,
        data: {
          school: input.school,
          degree: input.degree,
          range: input.range,
          location: input.location ?? null,
          description: input.description ?? null,
          order: input.order ?? (max._max.order ?? -1) + 1,
        },
      });
      invalidate();
      return result;
    },
  })
);

builder.mutationField("updateEducation", (t) =>
  t.prismaField({
    type: "Education",
    args: {
      id: t.arg.string({ required: true }),
      input: t.arg({ type: EducationInput, required: true }),
    },
    resolve: async (query, _root, { id, input }, ctx) => {
      requireAdmin(ctx);
      const result = await prisma.education.update({
        ...query,
        where: { id },
        data: {
          school: input.school,
          degree: input.degree,
          range: input.range,
          location: input.location ?? null,
          description: input.description ?? null,
          ...(input.order != null ? { order: input.order } : {}),
        },
      });
      invalidate();
      return result;
    },
  })
);

builder.mutationField("deleteEducation", (t) =>
  t.boolean({
    args: { id: t.arg.string({ required: true }) },
    resolve: async (_root, { id }, ctx) => {
      requireAdmin(ctx);
      await prisma.education.delete({ where: { id } });
      invalidate();
      return true;
    },
  })
);
