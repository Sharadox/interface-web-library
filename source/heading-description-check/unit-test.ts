import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, test } from "vitest";
import { checkHeadingDescriptions } from "@sharadox/interface-web-library/heading-description-check";

let folder = "";
afterEach(() => rmSync(folder, { recursive: true, force: true }));

/** A source folder with these files in it. */
const sourceWith = (files: Record<string, string>) => {
  folder = mkdtempSync(join(tmpdir(), "heading-description-check-"));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(join(folder, name, ".."), { recursive: true });
    writeFileSync(join(folder, name), text);
  }
  return folder;
};

test("finds every titled section or card without a description, with its file and line", () => {
  const source = sourceWith({
    "role-list/index.tsx": [
      "export const A = () => (",
      '  <Card title="Roles" action={<Button onClick={() => go(1 > 0)}>Add</Button>}>',
      "    <Card",
      '      title={say(words.name, "en")}',
      '      description={say(words.nameText, "en")}',
      "    />",
      "  </Card>",
      ");",
    ].join("\n"),
    "access-page/index.tsx": [
      'const a = <AccountSection id="accesses" title={"Accesses \\" {"}>…</AccountSection>;',
      "const b = <AccountSection {...section} />;",
      "const c = <AccountSectionList title='x' />;",
      "const d = <Card>Ana</Card>;",
      "const e = <PlatformSection id='now' title={`Now ${'}'}`} description={null} />;",
      "const f = <PlatformSection id='later'\ttitle=\"Later\" />;",
    ].join("\n"),
    "role-list/unit-test.tsx": '<Card title="Not looked at" />',
    "role-list/test-fixture/index.tsx": '<Card title="Not looked at" />',
    "role-list/notes.md": '<Card title="Not looked at" />',
  });
  expect(checkHeadingDescriptions(source, { components: ["Card", "AccountSection", "PlatformSection"] })).toEqual([
    { file: "access-page/index.tsx", line: 1, component: "AccountSection" },
    { file: "access-page/index.tsx", line: 6, component: "PlatformSection" },
    { file: "role-list/index.tsx", line: 2, component: "Card" },
  ]);
});

test("Card alone by default; nothing found in a folder where every heading says what it is", () => {
  const source = sourceWith({
    "name-card/index.tsx": '<Card title="Name" description="What people call you.">Ana</Card>',
    "page/index.ts": "export const page = 1;",
  });
  expect(checkHeadingDescriptions(source)).toEqual([]);
});
