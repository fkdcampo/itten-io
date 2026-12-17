export const WHATSAPP_NUMBER = "5511992591387";
export const WHATSAPP_DISPLAY = "+55 (11) 99259-1387";
export const WHATSAPP_CONTACT_URL = `https://wa.me/${WHATSAPP_NUMBER}`;
interface RegistrationDetails {
  name: string;
  profession: string;
  country: string;
  whatsapp: string;
  email: string;
}

export function buildWhatsAppConfirmationUrl(details: RegistrationDetails) {
  const message = [
    "Confirmo minha inscrição no webinar:",
    "Tecnologia para um futuro mais humano",
    "",
    "Data: 24 de novembro de 2026, às 19h30 (horário de São Paulo)",
    "",
    `Nome: ${details.name}`,
    `Profissão: ${details.profession}`,
    `País: ${details.country}`,
    `Celular/WhatsApp: ${details.whatsapp}`,
    `E-mail: ${details.email}`,
  ].join("\n");
  return `${WHATSAPP_CONTACT_URL}?text=${encodeURIComponent(message)}`;
}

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
  confirmationUrl: string,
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
        if (popup && !popup.closed) popup.location.replace(confirmationUrl);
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
