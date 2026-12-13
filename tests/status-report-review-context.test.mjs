import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const page = fs.readFileSync(path.join(root, "app/safety/page.tsx"), "utf8");
const consoleSource = fs.readFileSync(path.join(root, "components/SafetyCaseConsole.tsx"), "utf8");

test("Status report metadata is typed through the staff-only report intake page", () => {
  assert.match(page, /status_id\?: string \| null/);
  assert.match(page, /status_text\?: string \| null/);
  assert.match(page, /status_media_kind\?: string \| null/);
  assert.match(page, /status_created_at\?: string \| null/);
  assert.match(page, /status_expires_at\?: string \| null/);
});

test("report intake distinguishes Status reports and displays only safe textual evidence metadata", () => {
  assert.match(consoleSource, /report\.status_id\?"STATUS REPORT":"USER REPORT"/);
  assert.match(consoleSource, /STATUS EVIDENCE/);
  assert.match(consoleSource, /report\.status_text\?\.trim\(\)/);
  assert.match(consoleSource, /Original expiry/);
  assert.match(consoleSource, /Status text is unavailable/);
  assert.doesNotMatch(consoleSource, /signedUrl|signed_url|media_path|storage_path/);
});
