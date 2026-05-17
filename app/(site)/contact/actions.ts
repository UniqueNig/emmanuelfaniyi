"use server";

import { z } from "zod";
import { Resend } from "resend";
import { prisma } from "@/lib/prisma";
import {
  contactNotificationHtml,
  contactNotificationText,
} from "@/lib/email/contact-notification";

const schema = z.object({
  name: z.string().min(1, "Name is required").max(120),
  email: z.string().email("Enter a valid email").max(200),
  phone: z
    .string()
    .min(1, "Phone number is required")
    .regex(/^\+\d{6,18}$/, "Enter a valid phone number with country code"),
  subject: z.string().max(160).optional(),
  message: z.string().min(10, "Message must be at least 10 characters").max(5000),
});

export type ContactState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | { status: "error"; message: string; fieldErrors?: Record<string, string[]> };

export async function submitContact(
  _prev: ContactState,
  formData: FormData
): Promise<ContactState> {
  const raw = {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").trim(),
    subject: String(formData.get("subject") ?? "").trim() || undefined,
    message: String(formData.get("message") ?? "").trim(),
  };

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<string, string[]>,
    };
  }

  try {
    await prisma.contactMessage.create({ data: parsed.data });
  } catch (e) {
    console.error("[contact] db save failed", e);
    return {
      status: "error",
      message: "Something went wrong saving your message. Please try again.",
    };
  }

  const resendKey = process.env.RESEND_API_KEY;
  const toAddr = process.env.CONTACT_EMAIL_TO;
  const fromAddr =
    process.env.CONTACT_EMAIL_FROM ?? "Portfolio <onboarding@resend.dev>";

  if (resendKey && toAddr) {
    try {
      const resend = new Resend(resendKey);
      const siteUrl =
        process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
      const payload = {
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        subject: parsed.data.subject,
        message: parsed.data.message,
        siteUrl,
      };
      const { error } = await resend.emails.send({
        from: fromAddr,
        to: toAddr,
        replyTo: parsed.data.email,
        subject: `[Portfolio] ${parsed.data.subject ?? "New message"} — ${parsed.data.name}`,
        text: contactNotificationText(payload),
        html: contactNotificationHtml(payload),
      });
      if (error) console.error("[contact] resend send failed", error);
    } catch (e) {
      console.error("[contact] resend threw", e);
    }
  } else {
    console.warn(
      "[contact] email skipped — RESEND_API_KEY and CONTACT_EMAIL_TO must both be set."
    );
  }

  return {
    status: "success",
    message: "Thanks — your message is in. I'll reply within a day or two.",
  };
}
