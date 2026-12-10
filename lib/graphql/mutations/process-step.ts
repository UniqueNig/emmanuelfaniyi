import { revalidateTag } from "next/cache";
import { builder, requireAdmin } from "../builder";
import { prisma } from "../../prisma";

const ProcessStepInput = builder.inputType("ProcessStepInput", {
  fields: (t) => ({
    title: t.string({ required: true }),
    description: t.string({ required: true }),
    duration: t.string({ required: false }),
    order: t.int({ required: false }),
  }),
});

function invalidate(userId: string) {
  revalidateTag("process-steps", { expire: 0 });
  revalidateTag(`process-steps:user:${userId}`, { expire: 0 });
}

async function assertOwnsStep(id: string, userId: string) {
  const exists = await prisma.processStep.findFirst({
    where: { id, userId },
    select: { id: true },
  });
  if (!exists) throw new Error("NOT_FOUND_OR_FORBIDDEN");
}

builder.mutationField("createProcessStep", (t) =>
  t.prismaField({
    type: "ProcessStep",
    args: { input: t.arg({ type: ProcessStepInput, required: true }) },
    resolve: async (query, _root, { input }, ctx) => {
      const session = requireAdmin(ctx);
      const userId = session.sub;
      const max = await prisma.processStep.aggregate({
        _max: { order: true },
        where: { userId },
      });
      const result = await prisma.processStep.create({
        ...query,
        data: {
          userId,
          title: input.title.trim(),
          description: input.description.trim(),
          duration: input.duration?.trim() || null,
          order: input.order ?? (max._max.order ?? -1) + 1,
        },
      });
      invalidate(userId);
      return result;
    },
  })
);

builder.mutationField("updateProcessStep", (t) =>
  t.prismaField({
    type: "ProcessStep",
    args: {
      id: t.arg.string({ required: true }),
      input: t.arg({ type: ProcessStepInput, required: true }),
    },
    resolve: async (query, _root, { id, input }, ctx) => {
      const session = requireAdmin(ctx);
      await assertOwnsStep(id, session.sub);
      const result = await prisma.processStep.update({
        ...query,
        where: { id },
        data: {
          title: input.title.trim(),
          description: input.description.trim(),
          duration: input.duration?.trim() || null,
          ...(input.order != null ? { order: input.order } : {}),
        },
      });
      invalidate(session.sub);
      return result;
    },
  })
);

builder.mutationField("deleteProcessStep", (t) =>
  t.boolean({
    args: { id: t.arg.string({ required: true }) },
    resolve: async (_root, { id }, ctx) => {
      const session = requireAdmin(ctx);
      await assertOwnsStep(id, session.sub);
      await prisma.processStep.delete({ where: { id } });
      invalidate(session.sub);
      return true;
    },
  })
);
