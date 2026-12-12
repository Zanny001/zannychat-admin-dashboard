import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const shell = fs.readFileSync(new URL("../components/AdminShell.tsx", import.meta.url), "utf8");
const page = fs.readFileSync(new URL("../app/creators/verification/page.tsx", import.meta.url), "utf8");
const queue = fs.readFileSync(new URL("../components/VerificationQueue.tsx", import.meta.url), "utf8");
const api = fs.readFileSync(new URL("../app/api/creator-verification/route.ts", import.meta.url), "utf8");
const creatorPage = fs.readFileSync(new URL("../app/creators/page.tsx", import.meta.url), "utf8");

test("publisher verification navigation and page require the dedicated creator verification read permission", () => {
  assert.match(shell, /href: "\/creators\/verification"/);
  assert.match(shell, /"\/creators\/verification": "creator\.verification\.read"/);
  assert.match(page, /context\.permissions\.includes\("creator\.verification\.read"\)/);
  assert.match(creatorPage, /Review publisher applications/);
});

test("review workspace displays private evidence through short-lived signed links and audit-backed decisions", () => {
  assert.match(queue, /PRIVATE EVIDENCE/);
  assert.match(queue, /Open securely/);
  assert.match(queue, /Approve publisher/);
  assert.match(queue, /Request information/);
  assert.match(queue, /Review decision saved and recorded in the platform audit trail/);
  assert.match(api, /isSameOriginMutation/);
  assert.match(api, /proxyAdminRequest/);
});

test("review queue keeps applicant identity details and evidence behind the admin backend session", () => {
  assert.match(page, /getAdminContext/);
  assert.match(queue, /fetch\("\/api\/creator-verification/);
  assert.match(queue, /cache: "no-store"/);
  assert.match(api, /admin\/creator-verification\/applications/);
  assert.doesNotMatch(queue, /supabase\.from\(/);
});
