import { revalidateTag } from "next/cache";
import { builder, requireAdmin } from "../builder";
import { prisma } from "../../prisma";

const FaqInput = builder.inputType("FaqInput", {
  fields: (t) => ({
    question: t.string({ required: true }),
    answer: t.string({ required: true }),
    order: t.int({ required: false }),
  }),
});

function invalidate(userId: string) {
  revalidateTag("faqs", { expire: 0 });
  revalidateTag(`faqs:user:${userId}`, { expire: 0 });
}

async function assertOwnsFaq(id: string, userId: string) {
  const exists = await prisma.faq.findFirst({
    where: { id, userId },
    select: { id: true },
  });
  if (!exists) throw new Error("NOT_FOUND_OR_FORBIDDEN");
}

builder.mutationField("createFaq", (t) =>
  t.prismaField({
    type: "Faq",
    args: { input: t.arg({ type: FaqInput, required: true }) },
    resolve: async (query, _root, { input }, ctx) => {
      const session = requireAdmin(ctx);
      const userId = session.sub;
      const max = await prisma.faq.aggregate({
        _max: { order: true },
        where: { userId },
      });
      const result = await prisma.faq.create({
        ...query,
        data: {
          userId,
          question: input.question.trim(),
          answer: input.answer.trim(),
          order: input.order ?? (max._max.order ?? -1) + 1,
        },
      });
      invalidate(userId);
      return result;
    },
  })
);

builder.mutationField("updateFaq", (t) =>
  t.prismaField({
    type: "Faq",
    args: {
      id: t.arg.string({ required: true }),
      input: t.arg({ type: FaqInput, required: true }),
    },
    resolve: async (query, _root, { id, input }, ctx) => {
      const session = requireAdmin(ctx);
      await assertOwnsFaq(id, session.sub);
      const result = await prisma.faq.update({
        ...query,
        where: { id },
        data: {
          question: input.question.trim(),
          answer: input.answer.trim(),
          ...(input.order != null ? { order: input.order } : {}),
        },
      });
      invalidate(session.sub);
      return result;
    },
  })
);

builder.mutationField("deleteFaq", (t) =>
  t.boolean({
    args: { id: t.arg.string({ required: true }) },
    resolve: async (_root, { id }, ctx) => {
      const session = requireAdmin(ctx);
      await assertOwnsFaq(id, session.sub);
      await prisma.faq.delete({ where: { id } });
      invalidate(session.sub);
      return true;
    },
  })
);
