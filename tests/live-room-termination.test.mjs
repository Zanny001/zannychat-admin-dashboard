import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const page = fs.readFileSync(path.join(root, "app/live-operations/page.tsx"), "utf8");
const component = fs.readFileSync(path.join(root, "components/LiveRoomTermination.tsx"), "utf8");
const proxy = fs.readFileSync(path.join(root, "app/api/platform-live/rooms/[streamId]/terminate/route.ts"), "utf8");

test("whole-room termination UI is permission-gated and scoped to active rooms or cleanup retries", () => {
  assert.match(page, /live\.rooms\.terminate/);
  assert.match(page, /LiveRoomTermination/);
  assert.match(component, /if\(!canTerminate\|\|!\(roomStatus==="live"\|\|retryAvailable\)\)return null/);
  assert.match(component, /reason\.trim\(\)\.length<5/);
  assert.match(component, /cleanupPending===true/);
  assert.match(component, /router\.refresh\(\)/);
});

test("termination proxy rejects cross-origin mutations and forwards only through the authenticated admin proxy", () => {
  assert.match(proxy, /isSameOriginMutation\(request\)/);
  assert.match(proxy, /proxyAdminRequest/);
  assert.match(proxy, /\/admin\/platform\/live\/rooms\//);
  assert.match(proxy, /\/terminate/);
});
