import { expect, test } from "@playwright/test";
const SAVE = "interclubs-manager-26";
test("all seven piece styles load, update every board without changing the match, and persist after reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "EMPEZAR TEMPORADA 2026" }).click();
  await expect
    .poll(() =>
      page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null")?.saveVersion, SAVE),
    )
    .toBe(4);
  await page.goto("/temporada", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "EMPEZAR LA LIGA" }).click();
  await page.getByRole("button", { name: "JUGAR JORNADA" }).click();
  await page.getByRole("button", { name: "Pausar", exact: true }).click();
  await page.getByRole("button", { name: "Siguiente decisión" }).click();
  await expect(page.locator("#decision-title")).toBeVisible();
  const before = await page.evaluate(
    () => JSON.parse(localStorage.getItem("interclubs-manager-26-live-v1")!).boards,
  );
  const select = page.getByLabel("Estilo de piezas", { exact: true });
  for (const theme of [
    "cburnett",
    "merida",
    "staunton",
    "fantasy",
    "angular",
    "costa",
    "chessnut",
  ]) {
    await select.selectOption(theme);
    await expect(page.locator(`[data-piece-theme="${theme}"]`)).toHaveCount(4);
    const images = page.locator(`[data-piece-theme="${theme}"] img`);
    await expect
      .poll(() =>
        images.evaluateAll(
          (imgs) =>
            imgs.length > 80 &&
            imgs.every(
              (i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth > 0,
            ),
        ),
      )
      .toBe(true);
    const after = await page.evaluate(
      () => JSON.parse(localStorage.getItem("interclubs-manager-26-live-v1")!).boards,
    );
    expect(after).toEqual(before);
    if (theme !== "chessnut")
      expect(await images.first().getAttribute("src")).toContain("data:image/");
  }
  await select.selectOption("fantasy");
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: "JUGAR JORNADA" }).click();
  await expect(select).toHaveValue("fantasy");
  await expect(page.locator("#decision-title")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
  await page.screenshot({ path: "test-results/piezas-fantasia.png", fullPage: false });
});
