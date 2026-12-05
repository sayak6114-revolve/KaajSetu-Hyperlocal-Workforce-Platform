import assert from "node:assert/strict";
import {
  ROLE_NAVIGATION,
  getNavItemsForRole,
  getRedirectPathForUnauthorized,
  isRouteAllowedForRole,
} from "../src/lib/navigation.ts";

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

// Workers & MSMEs must not see DIC Kiosk or DIC Analytics
assert.ok(!getNavItemsForRole({ role: "worker", phone: "1", entityId: "wrk-101", displayName: "A", verifiedAt: "" }).some((i) => i.href.includes("/kiosk") || i.href.includes("/dic")));
assert.ok(!getNavItemsForRole({ role: "msme", phone: "1", entityId: "msme-1", displayName: "B", verifiedAt: "" }).some((i) => i.href.includes("/kiosk") || i.href.includes("/dic")));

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

console.log("Role-based navigation & route guard tests passed.");
