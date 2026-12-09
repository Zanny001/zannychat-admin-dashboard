import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const page = fs.readFileSync(path.join(root, "app/safety/page.tsx"), "utf8");
const consoleSource = fs.readFileSync(path.join(root, "components/SafetyCaseConsole.tsx"), "utf8");

test("Trust and Safety loads only the permission-scoped eligible assignee directory", () => {
  assert.match(page, /safety\.case\.manage/);
  assert.match(page, /\/admin\/platform\/safety\/assignees/);
  assert.match(page, /assigneesAvailable/);
});

test("case ownership control is permission-gated and sends an assignee only when changed", () => {
  assert.match(consoleSource, /canManageSafety&&assigneesAvailable/);
  assert.match(consoleSource, /assignees\.map\(person/);
  assert.match(consoleSource, /role_key\.replaceAll/);
  assert.match(consoleSource, /assignedTo!==undefined\?\{assignedTo\}:\{\}/);
  assert.match(consoleSource, /Existing assignment/);
  assert.match(consoleSource, /Staff assignment directory is unavailable/);
});
