import { MessageCircle } from "lucide-react";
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
        ? "fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[var(--paper)] bg-[#167347] text-white shadow-lg transition-colors hover:bg-[#105A36] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--teal)]"
        : `inline-flex items-center gap-2 ${className}`}
      data-testid={floating ? "link-whatsapp-floating" : undefined}
    >
      <MessageCircle className={floating ? "h-7 w-7" : "h-5 w-5 shrink-0"} aria-hidden />
      {!floating && <span>WhatsApp {WHATSAPP_DISPLAY}</span>}
    </a>
  );
}
