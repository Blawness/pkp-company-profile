import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";

// A requireUser() layout above /admin/login makes it redirect to itself forever.
test("admin login sits outside the gated panel layout", () => {
  expect(existsSync("app/(admin)/admin/login/page.tsx")).toBe(true);
  expect(existsSync("app/(admin)/admin/layout.tsx")).toBe(false);
  expect(readFileSync("app/(admin)/layout.tsx", "utf8")).not.toContain(
    "requireUser",
  );
  expect(
    readFileSync("app/(admin)/admin/(panel)/layout.tsx", "utf8"),
  ).toContain("await requireUser()");
});
