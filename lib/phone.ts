/**
 * Strip everything except digits. WhatsApp's wa.me expects a digits-only string
 * with the country code but NO + prefix.
 */
export function whatsappLink(phone: string, text?: string): string | null {
  const digits = phone.replace(/[^\d]/g, "");
  if (digits.length < 6) return null;
  const query = text?.trim() ? `?text=${encodeURIComponent(text.trim())}` : "";
  return `https://wa.me/${digits}${query}`;
}

/**
 * Message pre-filled in WhatsApp when a visitor taps "Chat on WhatsApp" on a
 * portfolio, so they can send it straight away (or edit it first).
 */
export function portfolioWhatsappMessage(ownerName?: string | null): string {
  const first = ownerName?.trim().split(/\s+/)[0];
  return `Hi${first ? ` ${first}` : ""}, I came across your portfolio and I'd like to chat with you about a project or role.`;
}

export function telLink(phone: string): string | null {
  const cleaned = phone.replace(/[^\d+]/g, "");
  if (cleaned.replace(/\+/g, "").length < 6) return null;
  return `tel:${cleaned}`;
}
