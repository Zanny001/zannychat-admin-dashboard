import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const page = fs.readFileSync(path.join(root, "app/security/page.tsx"), "utf8");
const shell = fs.readFileSync(path.join(root, "components/AdminShell.tsx"), "utf8");
const overview = fs.readFileSync(path.join(root, "app/page.tsx"), "utf8");

test("security posture is permission-gated in navigation and page rendering", () => {
  assert.match(shell, /href: "\/security"/);
  assert.match(shell, /"\/security": "platform\.security\.read"/);
  assert.match(page, /context\.permissions\.includes\("platform\.security\.read"\)/);
  assert.match(overview, /href: "\/security"/);
});

test("security posture loads live database-derived metrics and fails closed", () => {
  assert.match(page, /\/admin\/platform\/security\/posture/);
  for (const token of ["without_policy_tables", "without_policy_with_client_grants", "security_definer_authenticated", "security_definer_anon", "active_admin_sessions", "successful_actions_7d", "unsuccessful_actions_7d"]) {
    assert.ok(page.includes(token), "missing posture field: " + token);
  }
  assert.match(page, /No estimated security status is shown/);
});

test("external Auth hardening finding is clearly labelled and links to official settings and guidance", () => {
  assert.match(page, /Leaked password protection is currently reported as disabled/);
  assert.match(page, /Pro plan and above/);
  assert.match(page, /supabase\.com\/docs\/guides\/auth\/password-security/);
  assert.match(page, /Re-run the advisor after changing the setting/);
});
