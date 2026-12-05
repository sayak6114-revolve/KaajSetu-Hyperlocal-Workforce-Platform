import assert from "node:assert/strict";
import fs from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith(".") && !path.extname(specifier) && context.parentURL) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const tsPath = path.resolve(parentDir, `${specifier}.ts`);
      if (fs.existsSync(tsPath)) {
        return { url: pathToFileURL(tsPath).href, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
});

const {
  ROLE_NAVIGATION,
  getNavItemsForRole,
  getRedirectPathForUnauthorized,
  isRouteAllowedForRole,
} = await import("../src/lib/navigation.ts");

const { SUPPORTED_LANGUAGES, TRANSLATIONS, translate } = await import("../src/lib/i18n.ts");

const { readStoredLanguage, resolveInitialLanguage, writeStoredLanguage } = await import(
  "../src/lib/language-storage.ts"
);

// 2.1 Role-based navigation tests
assert.deepEqual(
  ROLE_NAVIGATION.guest.map((i) => i.fallbackLabel),
  ["Home", "Login / Get started", "Demo"]
);
assert.deepEqual(
  ROLE_NAVIGATION.worker.map((i) => i.fallbackLabel),
  ["Jobs", "My Passport", "Agreements"]
);
assert.deepEqual(
  ROLE_NAVIGATION.msme.map((i) => i.fallbackLabel),
  ["Post", "Matches", "Agreements"]
);
assert.deepEqual(
  ROLE_NAVIGATION.dic_kiosk.map((i) => i.fallbackLabel),
  ["DIC Kiosk", "DIC Analytics", "Onboard"]
);

assert.ok(
  !getNavItemsForRole({
    role: "worker",
    phone: "1",
    entityId: "wrk-101",
    displayName: "A",
    verifiedAt: "",
  }).some((i) => i.href.includes("/kiosk") || i.href.includes("/dic"))
);
assert.ok(
  !getNavItemsForRole({
    role: "msme",
    phone: "1",
    entityId: "msme-1",
    displayName: "B",
    verifiedAt: "",
  }).some((i) => i.href.includes("/kiosk") || i.href.includes("/dic"))
);

// Route guards
assert.equal(isRouteAllowedForRole("worker", "/msme"), false);
assert.equal(getRedirectPathForUnauthorized("worker", "/msme"), "/worker");
assert.equal(getRedirectPathForUnauthorized("worker", "/dic"), "/worker");
assert.equal(isRouteAllowedForRole("msme", "/worker"), false);
assert.equal(getRedirectPathForUnauthorized("msme", "/worker"), "/msme");
assert.equal(isRouteAllowedForRole("dic_kiosk", "/dic"), true);
assert.equal(isRouteAllowedForRole("dic_kiosk", "/kiosk"), true);
assert.equal(isRouteAllowedForRole(null, "/msme"), false);
assert.equal(getRedirectPathForUnauthorized(null, "/msme"), "/login?next=%2Fmsme");

// 2.2 Language persistence & translation parity tests
function collectKeys(obj, prefix = "") {
  return Object.entries(obj).flatMap(([k, v]) => {
    const full = prefix ? `${prefix}.${k}` : k;
    return v && typeof v === "object" ? collectKeys(v, full) : [full];
  });
}
const enKeys = collectKeys(TRANSLATIONS.en).sort();
for (const code of SUPPORTED_LANGUAGES) {
  const keys = collectKeys(TRANSLATIONS[code]).sort();
  assert.deepEqual(keys, enKeys, `Translation keys mismatch for ${code}`);
  for (const key of keys) {
    assert.ok(translate(code, key).length > 0, `Empty string for ${code}:${key}`);
  }
}

const mem = new Map();
const mockStorage = {
  getItem: (k) => mem.get(k) ?? null,
  setItem: (k, v) => mem.set(k, v),
};
writeStoredLanguage("hi", mockStorage);
assert.equal(readStoredLanguage(mockStorage), "hi");
assert.equal(
  resolveInitialLanguage({ storage: mockStorage, profileLanguage: "bn", cookieLanguage: "en" }),
  "hi"
);
assert.equal(
  resolveInitialLanguage({ storage: null, profileLanguage: "hi", cookieLanguage: "en" }),
  "hi"
);
assert.equal(
  resolveInitialLanguage({ storage: null, profileLanguage: null, cookieLanguage: "bn" }),
  "bn"
);

console.log("Role-based navigation, route guard, and i18n persistence tests passed.");
