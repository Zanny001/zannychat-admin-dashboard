import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manager = fs.readFileSync(path.join(root, "components/SupportCaseManager.tsx"), "utf8");
const proxy = fs.readFileSync(path.join(root, "app/api/platform-support/cases/[caseId]/route.ts"), "utf8");

test("support case manager exposes explicit unassignment without conflating it with keep-current", () => {
  assert.match(manager, /value="__unassign__">Unassign case/);
  assert.match(manager, /Keep current assignment/);
  assert.match(manager, /Currently unassigned/);
  assert.match(manager, /if\(assignee==="__unassign__"\)body\.assignedStaffId=null/);
  assert.match(manager, /else if\(assignee&&assignee!==detail\.case\.assigned_staff_id\)body\.assignedStaffId=assignee/);
});

test("support case proxy forwards explicit null assignment through the authenticated admin API", () => {
  assert.match(proxy, /proxyAdminRequest\(.*"PATCH", body\)/);
  assert.match(proxy, /isSameOriginMutation/);
});


test("support workspace offers safe quick response templates and labels automated acknowledgements", () => {
  assert.match(manager, /QUICK_RESPONSES/);
  assert.match(component, /Request more detail/);
  assert.match(component, /Never send your password or one-time verification code/);
  assert.match(component, /ZannyChat automated acknowledgement/);
  assert.match(component, /setInternalNote\(false\);setMessage\(item\.body\)/);
});


test("support workspace renders securely signed customer attachments", () => {
  assert.match(manager, /attachments\?\.length/);
  assert.match(manager, /attachment\.signedUrl/);
  assert.match(manager, /target="_blank" rel="noreferrer"/);
  assert.match(manager, /ZannyChat automated acknowledgement/);
});
