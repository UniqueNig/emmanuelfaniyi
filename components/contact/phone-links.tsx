import { MessageCircle, Phone } from "lucide-react";
import { telLink, whatsappLink } from "@/lib/phone";
import { cn } from "@/lib/cn";

/**
 * "Call" + "WhatsApp" rows for a portfolio owner's public phone number.
 * Renders nothing when the number is empty or too short to dial.
 */
export function PhoneLinks({
  phone,
  className,
}: {
  phone?: string | null;
  className?: string;
}) {
  const number = phone?.trim();
  if (!number) return null;
  const tel = telLink(number);
  const wa = whatsappLink(number);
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
            <MessageCircle size={14} />
          </span>
          Chat on WhatsApp
        </a>
      )}
    </>
  );
}
