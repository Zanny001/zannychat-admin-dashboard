import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const page = fs.readFileSync(new URL("../app/live-economy/page.tsx", import.meta.url), "utf8");
const denied = fs.readFileSync(new URL("../app/access-denied/page.tsx", import.meta.url), "utf8");

test("LIVE economy page distinguishes read access from management access", () => {
  assert.match(page, /context\.permissions\.includes\('finance\.economy\.manage'\)/);
  assert.match(page, /Read-only finance access/);
  assert.match(page, /canManageEconomy \? <StandardPolicyForm/);
  assert.match(page, /canManageEconomy \? <TierAssignmentForm/);
  assert.match(page, /!rule\.is_active && canManageEconomy/);
});

test("finance access denial explains role permissions without suggesting a duplicate allowlist", () => {
  assert.match(denied, /staff role does not grant the required finance permission/);
  assert.match(denied, /Payout-review permission remains separate/);
  assert.doesNotMatch(denied, /staff allowlist/);
});
