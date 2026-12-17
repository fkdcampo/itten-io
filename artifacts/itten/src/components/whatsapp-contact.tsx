import { FaWhatsapp } from "react-icons/fa";
import { WHATSAPP_CONTACT_URL, WHATSAPP_DISPLAY } from "@/lib/whatsapp";

export function WhatsAppContact({ floating = false, className = "" }: {
  floating?: boolean;
  className?: string;
}) {
  return (
    <a
      href={WHATSAPP_CONTACT_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Fale com a Itten pelo WhatsApp: ${WHATSAPP_DISPLAY}`}
      className={floating
        ? "fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-50 flex h-16 w-16 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-colors hover:bg-[#20BD5A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#128C7E]"
        : `inline-flex items-center gap-2 ${className}`}
      data-testid={floating ? "link-whatsapp-floating" : undefined}
    >
      <FaWhatsapp className={floating ? "h-10 w-10" : "h-5 w-5 shrink-0"} aria-hidden />
      {!floating && <span>WhatsApp {WHATSAPP_DISPLAY}</span>}
    </a>
  );
}
