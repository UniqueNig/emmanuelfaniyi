import { Phone } from "lucide-react";
import { WhatsappIcon } from "@/components/icons/brand";
import { portfolioWhatsappMessage, telLink, whatsappLink } from "@/lib/phone";
import { cn } from "@/lib/cn";

/**
 * "Call" + "WhatsApp" rows for a portfolio owner's public phone number.
 * Renders nothing when the number is empty or too short to dial.
 */
export function PhoneLinks({
  phone,
  className,
  ownerName,
}: {
  phone?: string | null;
  className?: string;
  /** Used to personalise the pre-filled WhatsApp message. */
  ownerName?: string | null;
}) {
  const number = phone?.trim();
  if (!number) return null;
  const tel = telLink(number);
  const wa = whatsappLink(number, portfolioWhatsappMessage(ownerName));
  if (!tel && !wa) return null;

  const linkClass = cn(
    "group inline-flex items-center gap-3 hover:text-brand-500",
    className
  );
  const iconClass =
    "inline-flex size-9 items-center justify-center rounded-full border border-[color:var(--border)] transition-colors group-hover:border-brand-500/40";

  return (
    <>
      {tel && (
        <a href={tel} className={linkClass}>
          <span className={iconClass}>
            <Phone size={14} />
          </span>
          {number}
        </a>
      )}
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          <span className={iconClass}>
            <WhatsappIcon size={14} />
          </span>
          Chat on WhatsApp
        </a>
      )}
    </>
  );
}
