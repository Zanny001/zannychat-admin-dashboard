import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const page = fs.readFileSync(path.join(root, "app/calls-operations/page.tsx"), "utf8");

test("calls operations reads aggregate quality metrics through the permission-scoped backend route", () => {
  assert.match(page, /\/admin\/platform\/calls\/quality\?days=7/);
  assert.match(page, /Network reliability intelligence/);
  assert.match(page, /median_rtt_ms/);
  assert.match(page, /median_jitter_ms/);
  assert.match(page, /p95_packet_loss_pct/);
  assert.match(page, /median_connection_setup_ms/);
});

test("empty quality telemetry is reported honestly and privacy boundaries are explicit", () => {
  assert.match(page, /No call quality samples have been recorded yet/);
  assert.match(page, /An empty window is not evidence of perfect call quality/);
  assert.match(page, /does not collect user identity in quality samples/);
  assert.match(page, /audio\/video content or recordings/);
});
