import test from "node:test";
import assert from "node:assert/strict";
import {
  prepareWhatsAppConfirmation,
  WHATSAPP_CONFIRMATION_URL,
  WHATSAPP_CONTACT_URL,
} from "./whatsapp.ts";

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
  const url = new URL(WHATSAPP_CONFIRMATION_URL);
  assert.equal(url.searchParams.get("text"), "Confirmo minha inscrição");
});

test("reserves only a local blank tab until the webhook succeeds", () => {
  const { popup, navigations } = fakeWindow();
  const confirmation = prepareWhatsAppConfirmation((url, target) => {
    assert.equal(url, "about:blank");
    assert.equal(target, "_blank");
    return popup;
  });
  assert.deepEqual(navigations, []);
  assert.equal(popup.opener, null);
  confirmation.confirm();
  assert.deepEqual(navigations, [WHATSAPP_CONFIRMATION_URL]);
});

test("failure closes the reserved tab without opening WhatsApp", () => {
  const { popup, navigations } = fakeWindow();
  const confirmation = prepareWhatsAppConfirmation(() => popup);
  confirmation.cancel();
  assert.equal(popup.closed, true);
  assert.deepEqual(navigations, []);
});

test("blocked popups or a user-closed tab do not break registration", () => {
  const blocked = prepareWhatsAppConfirmation(() => null);
  assert.doesNotThrow(() => blocked.confirm());
  assert.doesNotThrow(() => blocked.cancel());
  const { popup, navigations } = fakeWindow();
  const closed = prepareWhatsAppConfirmation(() => popup);
  popup.closed = true;
  closed.confirm();
  assert.deepEqual(navigations, []);
});
