import { builder, requireAdmin } from "../builder";
import { prisma } from "../../prisma";

// All these list ALL items including unpublished — only the admin should see these.

builder.queryField("adminSkills", (t) =>
  t.prismaField({
    type: ["Skill"],
    resolve: (query, _root, _args, ctx) => {
      requireAdmin(ctx);
      return prisma.skill.findMany({
        ...query,
        orderBy: [{ order: "asc" }, { name: "asc" }],
      });
    },
  })
);

builder.queryField("adminServices", (t) =>
  t.prismaField({
    type: ["Service"],
    resolve: (query, _root, _args, ctx) => {
      requireAdmin(ctx);
      return prisma.service.findMany({
        ...query,
        orderBy: { order: "asc" },
      });
    },
  })
);

builder.queryField("adminService", (t) =>
  t.prismaField({
    type: "Service",
    nullable: true,
    args: { id: t.arg.string({ required: true }) },
    resolve: (query, _root, { id }, ctx) => {
      requireAdmin(ctx);
      return prisma.service.findUnique({ ...query, where: { id } });
    },
  })
);

builder.queryField("adminProjects", (t) =>
  t.prismaField({
    type: ["Project"],
    resolve: (query, _root, _args, ctx) => {
      requireAdmin(ctx);
      return prisma.project.findMany({
        ...query,
        orderBy: [{ order: "asc" }, { year: "desc" }],
      });
    },
  })
);

builder.queryField("adminProject", (t) =>
  t.prismaField({
    type: "Project",
    nullable: true,
    args: { id: t.arg.string({ required: true }) },
    resolve: (query, _root, { id }, ctx) => {
      requireAdmin(ctx);
      return prisma.project.findUnique({ ...query, where: { id } });
    },
  })
);

builder.queryField("adminExperience", (t) =>
  t.prismaField({
    type: ["Experience"],
    resolve: (query, _root, _args, ctx) => {
      requireAdmin(ctx);
      return prisma.experience.findMany({
        ...query,
        orderBy: [{ order: "asc" }, { startDate: "desc" }],
      });
    },
  })
);

builder.queryField("adminMessages", (t) =>
  t.prismaField({
    type: ["ContactMessage"],
    resolve: (query, _root, _args, ctx) => {
      requireAdmin(ctx);
      return prisma.contactMessage.findMany({
        ...query,
        orderBy: { createdAt: "desc" },
      });
    },
  })
);

builder.queryField("adminUnreadMessageCount", (t) =>
  t.int({
    resolve: (_root, _args, ctx) => {
      requireAdmin(ctx);
      return prisma.contactMessage.count({ where: { read: false } });
    },
  })
);

type AdminStats = {
  projects: number;
  services: number;
  skills: number;
  experience: number;
  messages: number;
  unreadMessages: number;
};

const AdminStatsRef = builder.objectRef<AdminStats>("AdminStats").implement({
  fields: (t) => ({
    projects: t.exposeInt("projects"),
    services: t.exposeInt("services"),
    skills: t.exposeInt("skills"),
    experience: t.exposeInt("experience"),
    messages: t.exposeInt("messages"),
    unreadMessages: t.exposeInt("unreadMessages"),
  }),
});

builder.queryField("adminStats", (t) =>
  t.field({
    type: AdminStatsRef,
    resolve: async (_root, _args, ctx): Promise<AdminStats> => {
      requireAdmin(ctx);
      const [projects, services, skills, experience, messages, unreadMessages] =
        await Promise.all([
          prisma.project.count(),
          prisma.service.count(),
          prisma.skill.count(),
          prisma.experience.count(),
          prisma.contactMessage.count(),
          prisma.contactMessage.count({ where: { read: false } }),
        ]);
      return { projects, services, skills, experience, messages, unreadMessages };
    },
  })
);
