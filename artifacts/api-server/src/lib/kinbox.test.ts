import test from "node:test";
import assert from "node:assert/strict";
import { sendRegistrationToKinbox } from "./kinbox.ts";

const endpoint = "https://webhook.kinbox.com.br/v3/inbound/test";
const contact = { name: "Teste técnico", whatsapp: "5511999990000", country: "BR", email: "test@example.invalid", profession: "Fisioterapeuta" };

test("sends contact fields including profession via server POST", async () => {
  let calls = 0;
  const request: typeof fetch = async (url, options) => {
    calls++;
    assert.equal(String(url), endpoint);
    assert.equal(options?.method, "POST");
    assert.deepEqual(JSON.parse(String(options?.body)), contact);
    assert.equal(options?.redirect, "error");
    assert.ok(options?.signal instanceof AbortSignal);
    assert.match(new Headers(options?.headers).get("Idempotency-Key")!, /^[a-f0-9]{64}$/);
    return new Response(null, { status: 204 });
  };
  await sendRegistrationToKinbox(contact, endpoint, request);
  assert.equal(calls, 1);
});

test("reports a rejected delivery without retrying automations", async () => {
  let calls = 0;
  const request: typeof fetch = async () => {
    calls++;
    return new Response("private provider details", { status: 500 });
  };
  await assert.rejects(sendRegistrationToKinbox(contact, endpoint, request), /did not accept/);
  assert.equal(calls, 1);
});

test("propagates network failures instead of claiming success", async () => {
  const request: typeof fetch = async () => { throw new Error("network unavailable"); };
  await assert.rejects(sendRegistrationToKinbox(contact, endpoint, request), /network unavailable/);
});

test("requires a configured Kinbox endpoint without making a request", async () => {
  const request: typeof fetch = async () => { assert.fail("must not make a request"); };
  await assert.rejects(sendRegistrationToKinbox(contact, "", request), /not configured/);
  await assert.rejects(
    sendRegistrationToKinbox(contact, "https://example.invalid/collect", request),
    /Invalid Kinbox/,
  );
});
