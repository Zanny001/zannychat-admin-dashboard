import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const shell = fs.readFileSync(new URL("../components/AdminShell.tsx", import.meta.url), "utf8");
const page = fs.readFileSync(new URL("../app/live-payout-review/page.tsx", import.meta.url), "utf8");
const consoleComponent = fs.readFileSync(new URL("../components/PayoutVerificationQueue.tsx", import.meta.url), "utf8");
const accessRoute = fs.readFileSync(new URL("../app/api/live-payout-review/access/route.ts", import.meta.url), "utf8");
const queueRoute = fs.readFileSync(new URL("../app/api/live-payout-review/queue/route.ts", import.meta.url), "utf8");
const decisionRoute = fs.readFileSync(new URL("../app/api/live-payout-review/[creatorId]/route.ts", import.meta.url), "utf8");

test("payout verification navigation is restricted to the dedicated finance permission", () => {
  assert.match(shell, /href: "\/live-payout-review"/);
  assert.match(shell, /"\/live-payout-review": "finance\.payouts\.review"/);
  assert.match(page, /context\.permissions\.includes\("finance\.payouts\.review"\)/);
});

test("payout verification page uses the independent admin session and backend authorization", () => {
  assert.match(page, /getAdminContext/);
  assert.match(page, /\/live\/admin\/payout-review\/access/);
  assert.match(page, /\/live\/admin\/payout-review\/queue/);
  assert.match(page, /No creator identity decision can be made/);
});

test("verification console requires evidence for verified decisions and clearly separates payouts from identity review", () => {
  assert.match(consoleComponent, /verificationProvider\.length < 2/);
  assert.match(consoleComponent, /verificationReference\.length < 3/);
  assert.match(consoleComponent, /No transfer was initiated/);
  assert.match(consoleComponent, /Keep creator withdrawals on hold/);
  assert.doesNotMatch(consoleComponent, /name=["'](?:bvn|nin|identity_document)["']/i);
});

test("payout review API proxies through the admin session and rejects cross-origin mutations", () => {
  assert.match(accessRoute, /proxyAdminRequest/);
  assert.match(queueRoute, /proxyAdminRequest/);
  assert.match(decisionRoute, /isSameOriginMutation/);
  assert.match(decisionRoute, /proxyAdminRequest/);
  assert.match(decisionRoute, /Invalid creator id/);
});
