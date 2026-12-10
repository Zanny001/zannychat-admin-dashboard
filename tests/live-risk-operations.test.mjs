import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const shell = fs.readFileSync(new URL("../components/AdminShell.tsx", import.meta.url), "utf8");
const page = fs.readFileSync(new URL("../app/live-risk-operations/page.tsx", import.meta.url), "utf8");
const api = fs.readFileSync(new URL("../app/api/live-risk-operations/queue/route.ts", import.meta.url), "utf8");

test("LIVE refund and dispute navigation requires finance economy read permission", () => {
  assert.match(shell, /href: "\/live-risk-operations"/);
  assert.match(shell, /"\/live-risk-operations": "finance\.economy\.read"/);
  assert.match(page, /context\.permissions\.includes\("finance\.economy\.read"\)/);
});

test("risk queue is fetched through the authenticated backend proxy", () => {
  assert.match(api, /proxyAdminRequest/);
  assert.match(api, /\/live\/admin\/risk-operations\/queue/);
  assert.match(page, /\/live\/admin\/risk-operations\/access/);
});

test("risk console is read-only and presents provider dispute deadlines", () => {
  assert.match(page, /read-only/i);
  assert.match(page, /provider_due_at/);
  assert.match(page, /does not issue refunds/);
  assert.match(page, /No mock actions/i);
});
