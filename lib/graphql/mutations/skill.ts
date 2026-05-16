import { revalidateTag } from "next/cache";
import { SkillCategory } from "@prisma/client";
import { builder, requireAdmin } from "../builder";
import { prisma } from "../../prisma";
import { SKILLS_CATALOG } from "../../skills-catalog";
import { SkillCategoryEnum } from "../types/enums";

const SkillInput = builder.inputType("SkillInput", {
  fields: (t) => ({
    name: t.string({ required: true }),
    category: t.field({ type: SkillCategoryEnum, required: true }),
    iconUrl: t.string({ required: false }),
    order: t.int({ required: false }),
  }),
});

function invalidate() {
  revalidateTag("skills", { expire: 0 });
  revalidateTag("profile", { expire: 0 });
}

builder.mutationField("createSkill", (t) =>
  t.prismaField({
    type: "Skill",
    args: { input: t.arg({ type: SkillInput, required: true }) },
    resolve: async (query, _root, { input }, ctx) => {
      requireAdmin(ctx);
      const max = await prisma.skill.aggregate({ _max: { order: true } });
      const result = await prisma.skill.create({
        ...query,
        data: {
          name: input.name,
          category: input.category,
          iconUrl: input.iconUrl ?? null,
          order: input.order ?? (max._max.order ?? -1) + 1,
        },
      });
      invalidate();
      return result;
    },
  })
);

builder.mutationField("updateSkill", (t) =>
  t.prismaField({
    type: "Skill",
    args: {
      id: t.arg.string({ required: true }),
      input: t.arg({ type: SkillInput, required: true }),
    },
    resolve: async (query, _root, { id, input }, ctx) => {
      requireAdmin(ctx);
      const result = await prisma.skill.update({
        ...query,
        where: { id },
        data: {
          name: input.name,
          category: input.category,
          iconUrl: input.iconUrl ?? null,
          ...(input.order != null ? { order: input.order } : {}),
        },
      });
      invalidate();
      return result;
    },
  })
);

builder.mutationField("deleteSkill", (t) =>
  t.boolean({
    args: { id: t.arg.string({ required: true }) },
    resolve: async (_root, { id }, ctx) => {
      requireAdmin(ctx);
      await prisma.skill.delete({ where: { id } });
      invalidate();
      return true;
    },
  })
);

builder.mutationField("addSkillFromCatalog", (t) =>
  t.prismaField({
    type: "Skill",
    args: { key: t.arg.string({ required: true }) },
    resolve: async (query, _root, { key }, ctx) => {
      requireAdmin(ctx);
      const catalog = SKILLS_CATALOG.find((s) => s.key === key);
      if (!catalog) throw new Error(`Unknown catalog key: ${key}`);
      // Don't duplicate if the same-named skill already exists.
      const existing = await prisma.skill.findFirst({
        where: { name: catalog.name },
      });
      if (existing) return existing;
      const max = await prisma.skill.aggregate({ _max: { order: true } });
      const result = await prisma.skill.create({
        ...query,
        data: {
          name: catalog.name,
          category: catalog.category as SkillCategory,
          iconUrl: catalog.iconUrl,
          order: (max._max.order ?? -1) + 1,
        },
      });
      invalidate();
      return result;
    },
  })
);

builder.mutationField("reorderSkills", (t) =>
  t.boolean({
    args: { ids: t.arg.stringList({ required: true }) },
    resolve: async (_root, { ids }, ctx) => {
      requireAdmin(ctx);
      await prisma.$transaction(
        ids.map((id, i) =>
          prisma.skill.update({ where: { id }, data: { order: i } })
        )
      );
      invalidate();
      return true;
    },
  })
);
