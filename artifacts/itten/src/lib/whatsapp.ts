export const WHATSAPP_NUMBER = "5511992591387";
export const WHATSAPP_DISPLAY = "+55 (11) 99259-1387";
export const WHATSAPP_CONTACT_URL = `https://wa.me/${WHATSAPP_NUMBER}`;
export const WHATSAPP_CONFIRMATION_URL =
  `${WHATSAPP_CONTACT_URL}?text=${encodeURIComponent("Confirmo minha inscrição")}`;

interface ConfirmationWindow {
  closed: boolean;
  close(): void;
  opener: unknown;
  location: { replace(url: string): void };
  document: { title: string; body: { textContent: string | null } };
}

// Reserve a tab during the click, before awaiting the webhook, to avoid popup blocking.
// WhatsApp is never opened unless the registration response reports success.
export function prepareWhatsAppConfirmation(
  openWindow: (url: string, target: string) => ConfirmationWindow | null =
    (url, target) => window.open(url, target),
) {
  let popup: ConfirmationWindow | null = null;
  try {
    popup = openWindow("about:blank", "_blank");
    if (popup) {
      popup.opener = null;
      popup.document.title = "Concluindo sua inscrição — Itten";
      popup.document.body.textContent =
        "Estamos concluindo sua inscrição. O WhatsApp abrirá após a confirmação.";
    }
  } catch {
    // The success screen always includes a direct link if the browser blocks popups.
  }
  return {
    confirm() {
      try {
        if (popup && !popup.closed) popup.location.replace(WHATSAPP_CONFIRMATION_URL);
      } catch {
        // A manual confirmation link remains available in the original page.
      }
    },
    cancel() {
      try {
        if (popup && !popup.closed) popup.close();
      } catch {
        // Closing a browser-controlled window must not interrupt error feedback.
      }
    },
  };
}
