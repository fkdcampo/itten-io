import test from "node:test";
import assert from "node:assert/strict";
import { normalizeRegistrationPhone } from "./registration-phone.ts";

test("Brazilian national phone includes DDI 55 exactly once", () => {
  assert.equal(normalizeRegistrationPhone("(11) 91234-5678", "BR"), "5511912345678");
  assert.equal(normalizeRegistrationPhone("+55 11 91234-5678", "BR"), "5511912345678");
});

test("Portugal accepts a nine-digit national phone", () => {
  assert.equal(normalizeRegistrationPhone("912345678", "PT"), "351912345678");
  assert.equal(normalizeRegistrationPhone("+351 912345678", "PT"), "351912345678");
});

test("North American number includes DDI 1", () => {
  assert.equal(normalizeRegistrationPhone("2025550123", "US"), "12025550123");
});

test("invalid countries, numbers and mismatched international codes are rejected", () => {
  assert.equal(normalizeRegistrationPhone("912345678", "ZZ"), null);
  assert.equal(normalizeRegistrationPhone("123", "BR"), null);
  assert.equal(normalizeRegistrationPhone("+351912345678", "BR"), null);
  assert.equal(normalizeRegistrationPhone("hello 11912345678", "BR"), null);
});
