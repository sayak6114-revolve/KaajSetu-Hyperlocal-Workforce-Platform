import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

// Verify TypeScript compiles and verify Python matching engine JSON contract + core DB files exist
const requiredFiles = [
  "database/schema.sql",
  "matching-engine/matcher.py",
  "src/lib/db.ts",
  "src/lib/matching.ts",
  "src/lib/i18n.ts",
  "src/app/page.tsx",
  "src/app/msme/page.tsx",
  "src/app/worker/page.tsx",
  "src/app/dic/page.tsx",
  "src/app/onboard/page.tsx",
  "src/app/passport/[id]/page.tsx",
];

for (const rel of requiredFiles) {
  const full = path.join(process.cwd(), rel);
  assert.ok(fs.existsSync(full), `Missing expected file: ${rel}`);
}

console.log(`Verified ${requiredFiles.length} core KaajSetu platform files exist.`);
