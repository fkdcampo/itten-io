import { createHash } from "node:crypto";

type RegistrationContact = { name: string; whatsapp: string; country: string; email: string; profession: string };

export async function sendRegistrationToKinbox(
  contact: RegistrationContact,
  endpoint = process.env.KINBOX_WEBHOOK_URL,
  request: typeof fetch = fetch,
): Promise<void> {
  if (!endpoint) throw new Error("Kinbox webhook is not configured");
  const url = new URL(endpoint);
  if (
    url.origin !== "https://webhook.kinbox.com.br" ||
    !url.pathname.startsWith("/v3/inbound/") ||
    url.username || url.password || url.search || url.hash
  ) {
    throw new Error("Invalid Kinbox webhook configuration");
  }

  // One attempt per submission: automatic retries could repeat Kinbox automations.
  const response = await request(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": createHash("sha256").update(`itten-webinar:${contact.email}`).digest("hex"),
    },
    body: JSON.stringify(contact),
    signal: AbortSignal.timeout(8_000),
    redirect: "error",
  });
  await response.body?.cancel();
  if (!response.ok) throw new Error("Kinbox did not accept the registration");
}
