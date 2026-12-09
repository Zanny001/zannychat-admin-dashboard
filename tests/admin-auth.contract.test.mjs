import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const read = (path) => fs.readFileSync(new URL(path, import.meta.url), "utf8");

test("staff access verifies Supabase identity and the backend LIVE economy allowlist", () => {
  const auth = read("../lib/auth/admin.ts");
  assert.match(auth, /supabase\.auth\.getUser\(\)/);
  assert.match(auth, /\/live\/admin\/reward-policy\/access/);
  assert.match(auth, /access\?\.isAdmin !== true/);
  assert.match(auth, /Authorization: "Bearer " \+ accessToken/);
  assert.doesNotMatch(auth, /service_role|SERVICE_ROLE/i);
});

test("browser code uses only the public Supabase anon or publishable key", () => {
  const client = read("../lib/supabase/client.ts");
  const example = read("../.env.example");
  assert.match(client, /NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY/);
  assert.match(client, /NEXT_PUBLIC_SUPABASE_ANON_KEY/);
  assert.doesNotMatch(client, /SERVICE_ROLE|service_role/i);
  assert.match(example, /NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY/);
  assert.doesNotMatch(example, /SERVICE_ROLE|service_role/i);
});

test("mutating proxy routes enforce same-origin and server-side authorization", () => {
  const proxy = read("../lib/backend/proxy.ts");
  const tier = read("../app/api/live-economy/tiers/[creatorId]/route.ts");
  const rules = read("../app/api/live-economy/rules/route.ts");
  assert.match(proxy, /getAdminContext\(\)/);
  assert.match(proxy, /Authorization: "Bearer " \+ context\.accessToken/);
  assert.match(proxy, /cache: "no-store"/);
  assert.match(tier, /isSameOriginMutation/);
  assert.match(rules, /isSameOriginMutation/);
});

test("payout review is not proxied through the LIVE economy admin permission", () => {
  const files = ["../app/api/live-economy/rules/route.ts","../app/api/live-economy/tiers/route.ts","../app/api/live-economy/tiers/[creatorId]/route.ts"].map(read).join("\n");
  assert.doesNotMatch(files, /payout-review|LIVE_PAYOUT_ADMIN_USER_IDS/);
});

test("Next proxy refreshes Supabase SSR sessions using verified user lookup", () => {
  const proxy = read("../proxy.ts");
  assert.match(proxy, /supabase\.auth\.getUser\(\)/);
  assert.match(proxy, /request\.cookies\.getAll\(\)/);
  assert.match(proxy, /response\.cookies\.set/);
});
