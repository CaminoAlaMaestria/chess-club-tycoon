import { test, expect } from "@playwright/test";
const KEY = "interclubs-manager-26";
test("migration reuses a large identical backup without consuming another full copy or deleting history", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "EMPEZAR TEMPORADA 2026" }).click();
  await expect
    .poll(() =>
      page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null")?.saveVersion, KEY),
    )
    .toBe(4);
  const raw = await page.evaluate((k) => {
    const s = JSON.parse(localStorage.getItem(k)!);
    s.saveVersion = 2;
    const compact = JSON.stringify(s);
    s.testPadding = "x".repeat(Math.max(0, 1800000 - compact.length));
    const raw = JSON.stringify(s);
    localStorage.clear();
    localStorage.setItem(k, raw);
    localStorage.setItem(`${k}-backup-before-v2`, "historical-do-not-delete");
    localStorage.setItem(`${k}-backup-before-v3`, raw);
    let reproduced = false;
    try {
      localStorage.setItem(`${k}-backup-before-v4`, raw);
    } catch (e) {
      reproduced = e instanceof DOMException && e.name === "QuotaExceededError";
    }
    if (!reproduced) throw new Error("Test must reproduce original quota failure");
    return raw;
  }, KEY);
  await page.reload({ waitUntil: "networkidle" });
  await expect
    .poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).saveVersion, KEY))
    .toBe(4);
  expect(await page.evaluate((k) => localStorage.getItem(`${k}-backup-before-v3`), KEY)).toBe(raw);
  expect(await page.evaluate((k) => localStorage.getItem(`${k}-backup-before-v2`), KEY)).toBe(
    "historical-do-not-delete",
  );
  expect(await page.evaluate((k) => localStorage.getItem(`${k}-backup-before-v4`), KEY)).toBeNull();
  await expect(page.getByRole("alert")).toHaveCount(0);
});
