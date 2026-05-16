import { revalidateTag } from "next/cache";
import { builder, requireAdmin } from "../builder";
import { prisma } from "../../prisma";

const ProjectInput = builder.inputType("ProjectInput", {
  fields: (t) => ({
    slug: t.string({ required: true }),
    title: t.string({ required: true }),
    summary: t.string({ required: true }),
    description: t.string({ required: true }),
    role: t.string({ required: true }),
    year: t.int({ required: true }),
    liveUrl: t.string({ required: false }),
    repoUrl: t.string({ required: false }),
    coverImage: t.string({ required: true }),
    gallery: t.stringList({ required: true }),
    techStack: t.stringList({ required: true }),
    order: t.int({ required: false }),
    featured: t.boolean({ required: false }),
    published: t.boolean({ required: false }),
    metaTitle: t.string({ required: false }),
    metaDesc: t.string({ required: false }),
  }),
});

function invalidate(slug?: string) {
  revalidateTag("projects", { expire: 0 });
  if (slug) revalidateTag(`project-${slug}`, { expire: 0 });
}

builder.mutationField("createProject", (t) =>
  t.prismaField({
    type: "Project",
    args: { input: t.arg({ type: ProjectInput, required: true }) },
    resolve: async (query, _root, { input }, ctx) => {
      requireAdmin(ctx);
      const max = await prisma.project.aggregate({ _max: { order: true } });
      const result = await prisma.project.create({
        ...query,
        data: {
          slug: input.slug,
          title: input.title,
          summary: input.summary,
          description: input.description,
          role: input.role,
          year: input.year,
          liveUrl: input.liveUrl ?? null,
          repoUrl: input.repoUrl ?? null,
          coverImage: input.coverImage,
          gallery: input.gallery,
          techStack: input.techStack,
          order: input.order ?? (max._max.order ?? -1) + 1,
          featured: input.featured ?? false,
          published: input.published ?? true,
          metaTitle: input.metaTitle ?? null,
          metaDesc: input.metaDesc ?? null,
        },
      });
      invalidate(result.slug);
      return result;
    },
  })
);

builder.mutationField("updateProject", (t) =>
  t.prismaField({
    type: "Project",
    args: {
      id: t.arg.string({ required: true }),
      input: t.arg({ type: ProjectInput, required: true }),
    },
    resolve: async (query, _root, { id, input }, ctx) => {
      requireAdmin(ctx);
      const before = await prisma.project.findUnique({ where: { id } });
      const result = await prisma.project.update({
        ...query,
        where: { id },
        data: {
          slug: input.slug,
          title: input.title,
          summary: input.summary,
          description: input.description,
          role: input.role,
          year: input.year,
          liveUrl: input.liveUrl ?? null,
          repoUrl: input.repoUrl ?? null,
          coverImage: input.coverImage,
          gallery: input.gallery,
          techStack: input.techStack,
          ...(input.order != null ? { order: input.order } : {}),
          ...(input.featured != null ? { featured: input.featured } : {}),
          ...(input.published != null ? { published: input.published } : {}),
          metaTitle: input.metaTitle ?? null,
          metaDesc: input.metaDesc ?? null,
        },
      });
      invalidate(result.slug);
      if (before && before.slug !== result.slug) invalidate(before.slug);
      return result;
    },
  })
);

builder.mutationField("deleteProject", (t) =>
  t.boolean({
    args: { id: t.arg.string({ required: true }) },
    resolve: async (_root, { id }, ctx) => {
      requireAdmin(ctx);
      const project = await prisma.project.findUnique({ where: { id } });
      await prisma.project.delete({ where: { id } });
      invalidate(project?.slug);
      return true;
    },
  })
);
