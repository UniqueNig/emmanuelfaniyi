import { builder } from "../builder";

builder.prismaObject("Faq", {
  fields: (t) => ({
    id: t.exposeID("id"),
    question: t.exposeString("question"),
    answer: t.exposeString("answer"),
    order: t.exposeInt("order"),
    createdAt: t.expose("createdAt", { type: "DateTime" }),
    updatedAt: t.expose("updatedAt", { type: "DateTime" }),
  }),
});
