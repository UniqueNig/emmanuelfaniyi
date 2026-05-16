import { builder, requireAdmin } from "../builder";
import { prisma } from "../../prisma";

builder.mutationField("markMessageRead", (t) =>
  t.prismaField({
    type: "ContactMessage",
    args: {
      id: t.arg.string({ required: true }),
      read: t.arg.boolean({ required: true }),
    },
    resolve: (query, _root, { id, read }, ctx) => {
      requireAdmin(ctx);
      return prisma.contactMessage.update({
        ...query,
        where: { id },
        data: { read },
      });
    },
  })
);

builder.mutationField("deleteMessage", (t) =>
  t.boolean({
    args: { id: t.arg.string({ required: true }) },
    resolve: async (_root, { id }, ctx) => {
      requireAdmin(ctx);
      await prisma.contactMessage.delete({ where: { id } });
      return true;
    },
  })
);
