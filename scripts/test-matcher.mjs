import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const requiredFiles = [
  ".env.example",
  "database/schema.sql",
  "matching-engine/matcher.py",
  "src/lib/db.ts",
  "src/lib/matching.ts",
  "src/lib/i18n.ts",
  "src/lib/auth.ts",
  "src/lib/notifications.ts",
  "src/lib/offline-queue.ts",
  "src/lib/voice.ts",
  "src/app/page.tsx",
  "src/app/msme/page.tsx",
  "src/app/worker/page.tsx",
  "src/app/kiosk/page.tsx",
  "src/app/dic/page.tsx",
  "src/app/onboard/page.tsx",
  "src/app/evidence/page.tsx",
  "src/app/passport/[id]/page.tsx",
  "src/app/api/auth/otp/route.ts",
  "src/app/api/billing/route.ts",
  "src/app/api/notifications/route.ts",
];

for (const rel of requiredFiles) {
  const full = path.join(process.cwd(), rel);
  assert.ok(fs.existsSync(full), `Missing expected file: ${rel}`);
}

console.log(`Verified ${requiredFiles.length} core KaajSetu platform files exist.`);
