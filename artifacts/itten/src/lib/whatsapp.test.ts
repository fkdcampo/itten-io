import test from "node:test";
import assert from "node:assert/strict";
import {
  prepareWhatsAppConfirmation,
  buildWhatsAppConfirmationUrl,
  WHATSAPP_CONTACT_URL,
} from "./whatsapp.ts";

const confirmationUrl = buildWhatsAppConfirmationUrl({
  name: "Pessoa de Teste",
  profession: "Fisioterapeuta",
  country: "Brasil (+55)",
  whatsapp: "+55 11 91234 5678",
  email: "teste@example.com",
});

function fakeWindow() {
  const navigations: string[] = [];
  const popup = {
    closed: false,
    opener: {} as unknown,
    location: { replace(url: string) { navigations.push(url); } },
    document: { title: "", body: { textContent: "" as string | null } },
    close() { this.closed = true; },
  };
  return { popup, navigations };
}

test("confirmation targets the specified number with the exact message", () => {
  assert.equal(WHATSAPP_CONTACT_URL, "https://wa.me/5511992591387");
  const url = new URL(confirmationUrl);
  assert.equal(url.searchParams.get("text"), [
    "Confirmo minha inscrição no webinar:",
    "Tecnologia para um futuro mais humano",
    "",
    "Data: 24 de novembro de 2026, às 19h30 (horário de São Paulo)",
    "",
    "Nome: Pessoa de Teste",
    "Profissão: Fisioterapeuta",
    "País: Brasil (+55)",
    "Celular/WhatsApp: +55 11 91234 5678",
    "E-mail: teste@example.com",
  ].join("\n"));
});

test("reserves only a local blank tab until the webhook succeeds", () => {
  const { popup, navigations } = fakeWindow();
  const confirmation = prepareWhatsAppConfirmation(confirmationUrl, (url, target) => {
    assert.equal(url, "about:blank");
    assert.equal(target, "_blank");
    return popup;
  });
  assert.deepEqual(navigations, []);
  assert.equal(popup.opener, null);
  confirmation.confirm();
  assert.deepEqual(navigations, [confirmationUrl]);
});

test("failure closes the reserved tab without opening WhatsApp", () => {
  const { popup, navigations } = fakeWindow();
  const confirmation = prepareWhatsAppConfirmation(confirmationUrl, () => popup);
  confirmation.cancel();
  assert.equal(popup.closed, true);
  assert.deepEqual(navigations, []);
});

test("blocked popups or a user-closed tab do not break registration", () => {
  const blocked = prepareWhatsAppConfirmation(confirmationUrl, () => null);
  assert.doesNotThrow(() => blocked.confirm());
  assert.doesNotThrow(() => blocked.cancel());
  const { popup, navigations } = fakeWindow();
  const closed = prepareWhatsAppConfirmation(confirmationUrl, () => popup);
  popup.closed = true;
  closed.confirm();
  assert.deepEqual(navigations, []);
});
