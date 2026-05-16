import { builder } from "../builder";

builder.prismaObject("ContactMessage", {
  fields: (t) => ({
    id: t.exposeID("id"),
    name: t.exposeString("name"),
    email: t.exposeString("email"),
    subject: t.exposeString("subject", { nullable: true }),
    message: t.exposeString("message"),
    read: t.exposeBoolean("read"),
    createdAt: t.expose("createdAt", { type: "DateTime" }),
  }),
});
