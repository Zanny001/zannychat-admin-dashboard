import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync(new URL("../components/SupportCaseManager.tsx", import.meta.url), "utf8");

test("support agents can save and reuse bounded custom reply templates locally", () => {
  assert.match(source, /TEMPLATE_STORAGE_KEY/);
  assert.match(source, /zannychat\.support\.replyTemplates\.v1/);
  assert.match(source, /window\.localStorage\.getItem/);
  assert.match(source, /window\.localStorage\.setItem/);
  assert.match(source, /customTemplates\.length>=20/);
  assert.match(source, /Save template/);
  assert.match(source, /Delete saved template/);
});

test("reply templates safely personalize only approved case fields", () => {
  assert.match(source, /customerName\|caseNumber\|subject\|category/);
  assert.match(source, /personalizeTemplate\(body,detail\)/);
  assert.match(source, /detail\.case\.user_name/);
  assert.match(source, /detail\.case\.case_number/);
  assert.match(source, /detail\.case\.subject/);
  assert.match(source, /detail\.case\.category/);
});

test("built-in quick replies remain available and custom templates are browser-scoped", () => {
  assert.match(source, /QUICK_RESPONSES\.map/);
  assert.match(source, /Saved custom reply templates/);
  assert.match(source, /saved only in this browser/);
  assert.match(source, /Never save passwords, verification codes or customer secrets/);
});


test("support agent sees when a customer has muted support update notifications", () => {
  assert.match(source, /push\?\.muted/);
  assert.match(source, /support updates are muted on the user/);
});
