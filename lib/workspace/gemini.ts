import "server-only";
import { z } from "zod";

// Models with a free tier, best first. The next one is tried when a model is
// busy or its free limit is used up.
const MODELS = (process.env.GEMINI_MODEL || "gemini-4-hydrogen,gemini-3.8-flash,gemini-3.6-flash,gemini-3.5-flash-lite")
  .split(",")
  .map((m) => m.trim())
  .filter(Boolean);

export const hasGemini = () => Boolean(process.env.GEMINI_API_KEY?.trim());

/** An error whose message is safe and useful to show in the Studio. */
export class WriterError extends Error {}

const responseSchema = z.object({
  status: z.string(),
  steps: z
    .array(z.object({ type: z.string(), content: z.array(z.object({ type: z.string(), text: z.string().optional() })).optional() }))
    .default([]),
});

/**
 * Asks Gemini for JSON in the given shape. On the free tier Google may use what
 * is sent to improve its products, so only public information belongs here:
 * never client names, proposals or invoices.
 */
export async function writeJson<T extends z.ZodType>(system: string, input: string, schema: T): Promise<z.infer<T>> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) throw new WriterError("Add your Gemini key first.");
  let limited = false;
  // All attempts together must finish before the Studio layout's maxDuration.
  const deadline = Date.now() + 110_000;

  for (const [i, model] of MODELS.entries()) {
    const left = deadline - Date.now();
    if (left < 5_000) break;
    // A busy model can hang, so time is kept back for the ones after it.
    const after = MODELS.length - 1 - i;
    const wait = after === 0 ? left : Math.max(5_000, Math.min(45_000, left - after * 20_000));
    let text: string;
    try {
      const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
        method: "POST",
        headers: { "x-goog-api-key": key, "Content-Type": "application/json", "Api-Revision": "2026-05-20" },
        body: JSON.stringify({
          model,
          system_instruction: system,
          input,
          store: false,
          generation_config: { thinking_level: "low" },
          response_format: { type: "text", mime_type: "application/json", schema: z.toJSONSchema(schema, { target: "draft-7" }) },
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(wait),
      });
      if (!res.ok) {
        const detail = (await res.text()).slice(0, 400);
        console.error("[gemini]", model, res.status, detail);
        if (res.status === 401 || res.status === 403 || /api key not valid/i.test(detail)) {
          throw new WriterError("Google didn't accept the Gemini key. Check GEMINI_API_KEY.");
        }
        if (res.status === 429) limited = true;
        continue;
      }
      text = responseSchema
        .parse(await res.json())
        .steps.filter((s) => s.type === "model_output")
        .flatMap((s) => s.content ?? [])
        .map((c) => c.text ?? "")
        .join("");
      return schema.parse(JSON.parse(text));
    } catch (error) {
      if (error instanceof WriterError) throw error;
      // A timeout, a dropped connection or an answer in the wrong shape.
      console.error("[gemini] no usable answer", model, error instanceof Error ? `${error.name}: ${error.message.slice(0, 300)}` : error);
    }
  }

  throw new WriterError(
    limited
      ? "Your free Gemini limit is used up for now. Try again later, or tomorrow."
      : "Gemini couldn't write the posts just now. Try again in a minute."
  );
}
