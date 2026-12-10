"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "urql";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import type { Faq, ProcessStep } from "@prisma/client";
import { Button } from "@/components/admin/ui/button";
import { Field, Input, Label, Textarea } from "@/components/admin/ui/field";
import { Confirm } from "@/components/admin/ui/confirm";
import { useToast } from "@/components/admin/ui/toast";

/**
 * Two small lists for the Studio design: FAQs and "how I work" steps.
 * Both share one list + modal shape, so they're driven by a field config.
 */

type FieldDef = {
  key: string;
  label: string;
  hint?: string;
  placeholder?: string;
  multiline?: boolean;
  required?: boolean;
};

type Item = { id: string; order: number } & Record<string, unknown>;

type ManagerProps = {
  noun: string;
  items: Item[];
  fields: FieldDef[];
  /** Line shown as each row's heading and sub-line. */
  title: (item: Item) => string;
  subtitle: (item: Item) => string;
  mutations: { create: string; update: string; remove: string };
  emptyText: string;
};

function ListManager({
  noun,
  items,
  fields,
  title,
  subtitle,
  mutations,
  emptyText,
}: ManagerProps) {
  const router = useRouter();
  const { show } = useToast();
  const [editing, setEditing] = useState<Item | "new" | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [, create] = useMutation(mutations.create);
  const [, update] = useMutation(mutations.update);
  const [, del] = useMutation(mutations.remove);

  const onDelete = async () => {
    if (!confirmId) return;
    const r = await del({ id: confirmId });
    setConfirmId(null);
    if (r.error) show("error", r.error.message);
    else {
      show("success", "Removed.");
      router.refresh();
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={() => setEditing("new")}>
          <Plus size={14} />
          Add {noun}
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[color:var(--border)] p-10 text-center text-sm text-[color:var(--muted)]">
          {emptyText}
        </div>
      ) : (
        <ol className="flex flex-col gap-3">
          {items.map((item, i) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-4 rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-5"
            >
              <span className="mt-0.5 font-mono text-xs text-[color:var(--muted)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-semibold">{title(item)}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-[color:var(--muted)]">
                  {subtitle(item)}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="inline-flex size-9 items-center justify-center rounded-lg text-[color:var(--muted)] hover:bg-[color:var(--border)]/40 hover:text-foreground"
                  aria-label="Edit"
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmId(item.id)}
                  className="inline-flex size-9 items-center justify-center rounded-lg text-[color:var(--muted)] hover:bg-red-500/10 hover:text-red-500"
                  aria-label="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}

      {editing && (
        <ItemModal
          noun={noun}
          fields={fields}
          initial={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSubmit={async (values, order) => {
            const input: Record<string, unknown> = { order };
            for (const f of fields) {
              const v = values[f.key]?.trim() ?? "";
              input[f.key] = v || (f.required ? "" : null);
            }
            const r =
              editing === "new"
                ? await create({ input })
                : await update({ id: editing.id, input });
            if (r.error) {
              show("error", r.error.message);
              return;
            }
            show("success", editing === "new" ? "Added." : "Updated.");
            setEditing(null);
            router.refresh();
          }}
        />
      )}

      <Confirm
        open={confirmId !== null}
        title={`Delete this ${noun}?`}
        description="It will disappear from your portfolio."
        onConfirm={onDelete}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  );
}

function ItemModal({
  noun,
  fields,
  initial,
  onClose,
  onSubmit,
}: {
  noun: string;
  fields: FieldDef[];
  initial: Item | null;
  onClose: () => void;
  onSubmit: (values: Record<string, string>, order: number) => Promise<void>;
}) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      fields.map((f) => [f.key, (initial?.[f.key] as string | null) ?? ""])
    )
  );
  const [order, setOrder] = useState(initial?.order ?? 0);
  const [busy, setBusy] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4"
      onClick={onClose}
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          await onSubmit(values, order);
          setBusy(false);
        }}
        className="my-8 flex w-full max-w-2xl flex-col gap-5 rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">
            {initial ? `Edit ${noun}` : `New ${noun}`}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-[color:var(--muted)] hover:text-foreground"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {fields.map((f) => (
          <Field key={f.key}>
            <Label htmlFor={f.key} hint={f.hint}>
              {f.label}
            </Label>
            {f.multiline ? (
              <Textarea
                id={f.key}
                rows={4}
                required={f.required}
                placeholder={f.placeholder}
                value={values[f.key]}
                onChange={(e) =>
                  setValues((p) => ({ ...p, [f.key]: e.target.value }))
                }
              />
            ) : (
              <Input
                id={f.key}
                required={f.required}
                placeholder={f.placeholder}
                value={values[f.key]}
                onChange={(e) =>
                  setValues((p) => ({ ...p, [f.key]: e.target.value }))
                }
              />
            )}
          </Field>
        ))}

        <Field>
          <Label htmlFor="order" hint="lower comes first">
            Order
          </Label>
          <Input
            id="order"
            type="number"
            value={order}
            onChange={(e) => setOrder(Number(e.target.value))}
            className="w-24"
          />
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" loading={busy}>
            {initial ? "Save" : "Add"}
          </Button>
        </div>
      </form>
    </div>
  );
}

export function FaqManager({ items }: { items: Faq[] }) {
  return (
    <ListManager
      noun="question"
      items={items as unknown as Item[]}
      emptyText="No questions yet. The FAQ section stays hidden until you add one."
      fields={[
        {
          key: "question",
          label: "Question",
          required: true,
          placeholder: "e.g. How long does a project take?",
        },
        { key: "answer", label: "Answer", required: true, multiline: true },
      ]}
      title={(i) => String(i.question)}
      subtitle={(i) => String(i.answer)}
      mutations={{
        create: `mutation CreateFaq($input: FaqInput!) { createFaq(input: $input) { id } }`,
        update: `mutation UpdateFaq($id: String!, $input: FaqInput!) { updateFaq(id: $id, input: $input) { id } }`,
        remove: `mutation DeleteFaq($id: String!) { deleteFaq(id: $id) }`,
      }}
    />
  );
}

export function ProcessManager({ items }: { items: ProcessStep[] }) {
  return (
    <ListManager
      noun="step"
      items={items as unknown as Item[]}
      emptyText="No steps yet. The process section stays hidden until you add one."
      fields={[
        {
          key: "title",
          label: "Step",
          required: true,
          placeholder: "e.g. Discovery call",
        },
        {
          key: "duration",
          label: "When",
          hint: "optional, a short label",
          placeholder: "e.g. Day 1",
        },
        { key: "description", label: "What happens", required: true, multiline: true },
      ]}
      title={(i) => String(i.title) + (i.duration ? ` · ${i.duration}` : "")}
      subtitle={(i) => String(i.description)}
      mutations={{
        create: `mutation CreateProcessStep($input: ProcessStepInput!) { createProcessStep(input: $input) { id } }`,
        update: `mutation UpdateProcessStep($id: String!, $input: ProcessStepInput!) { updateProcessStep(id: $id, input: $input) { id } }`,
        remove: `mutation DeleteProcessStep($id: String!) { deleteProcessStep(id: $id) }`,
      }}
    />
  );
}
