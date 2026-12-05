import { WhatsappIcon } from "@/components/icons/brand";
import { portfolioWhatsappMessage, whatsappLink } from "@/lib/phone";

/**
 * Floating WhatsApp button (bottom-right) on every page of a portfolio whose
 * owner has set a phone number. Opens a chat with a ready-to-send message.
 */
export function WhatsappButton({
  phone,
  ownerName,
}: {
  phone?: string | null;
  ownerName?: string | null;
}) {
  const href = phone?.trim()
    ? whatsappLink(phone, portfolioWhatsappMessage(ownerName))
    : null;
  if (!href) return null;

  const first = ownerName?.trim().split(/\s+/)[0];
  const label = first ? `Chat with ${first} on WhatsApp` : "Chat on WhatsApp";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="group fixed bottom-6 right-6 z-40 inline-flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/25 ring-4 ring-[#25D366]/20 transition-transform hover:-translate-y-0.5 hover:scale-105 focus-visible:outline-none focus-visible:ring-[#25D366]/60 md:bottom-8 md:right-8"
    >
      <WhatsappIcon size={28} />
      <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full bg-[color:var(--foreground)] px-3 py-1.5 text-xs font-medium text-[color:var(--background)] opacity-0 shadow-md transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 md:block">
        Chat on WhatsApp
      </span>
    </a>
  );
}
