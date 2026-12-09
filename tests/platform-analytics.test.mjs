import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const page = fs.readFileSync(path.join(root, "app/analytics/page.tsx"), "utf8");
const shell = fs.readFileSync(path.join(root, "components/AdminShell.tsx"), "utf8");
const overview = fs.readFileSync(path.join(root, "app/page.tsx"), "utf8");

test("analytics is visible only to the platform.analytics.read permission", () => {
  assert.match(shell, /href: "\/analytics"/);
  assert.match(shell, /"\/analytics": "platform\.analytics\.read"/);
  assert.match(page, /context\.permissions\.includes\("platform\.analytics\.read"\)/);
  assert.match(overview, /href: "\/analytics"/);
});

test("analytics consumes the real backend aggregate endpoint and supports 7/30 day windows", () => {
  assert.match(page, /\/admin\/platform\/analytics\?days=/);
  assert.match(page, /searchParams\.days === "30"/);
  assert.match(page, /href="\/analytics\?days=7"/);
  assert.match(page, /href="\/analytics\?days=30"/);
  assert.match(page, /daily_activity/);
});

test("analytics exposes aggregate product, finance, safety and support metrics without message content", () => {
  for (const token of ["registered_total", "messages_sent", "calls_started", "streams_started", "spark_purchase_gross_ngn_minor", "creator_payouts_paid_ngn_minor", "cases_opened", "median_first_response_minutes", "admin_actions"]) {
    assert.ok(page.includes(token), "missing analytics field: " + token);
  }
  assert.match(page, /No message content or personal account details are exposed/);
  assert.match(page, /No estimated or placeholder metrics are shown/);
  assert.match(page, /No currency conversion or payout settlement is inferred/);
});
