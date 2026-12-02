import { test, expect, type Page } from "@playwright/test";
const KEY = "interclubs-manager-26";
async function start(page: Page) {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "EMPEZAR TEMPORADA 2026" }).click();
  await expect
    .poll(() =>
      page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null")?.saveVersion, KEY),
    )
    .toBe(4);
  await page.evaluate((k) => {
    const s = JSON.parse(localStorage.getItem(k)!);
    s.teams.find((t: any) => t.isUser).budget = 2000000;
    localStorage.setItem(k, JSON.stringify(s));
  }, KEY);
  await page.reload({ waitUntil: "networkidle" });
}
test("opponent report is public without secretary; expert unlocks intervals without PM", async ({
  page,
}) => {
  await start(page);
  await page.goto("/alineacion", { waitUntil: "networkidle" });
  const report = page.getByRole("region", { name: "Informe del próximo rival" });
  await expect(report).toContainText("solo datos públicos");
  await report.locator("summary").first().click();
  await expect(report.locator("dl")).toHaveCount(0);
  await page.evaluate((k) => {
    const s = JSON.parse(localStorage.getItem(k)!);
    const c = s.staffMarket.find((x: any) => x.role === "secretario");
    c.quality = 91;
    s.staffHired.secretario = c;
    s.staffContracts.secretario = 2;
    localStorage.setItem(k, JSON.stringify(s));
  }, KEY);
  await page.reload({ waitUntil: "networkidle" });
  await report.locator("summary").first().click();
  await expect(report).toContainText("Informe experto");
  await expect(report).toContainText("(estimación)");
  await expect(report).not.toContainText("PM");
});
test("staff recruitment counteroffer persists and agreed terms sign the technician", async ({
  page,
}) => {
  await start(page);
  await page.goto("/tecnico", { waitUntil: "networkidle" });
  const section = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "Secretario técnico", exact: true }) });
  const card = section.locator("article").first();
  await card.getByLabel("Sueldo / jornada (€)").fill("100");
  await card.getByLabel("Prima negociable (€)").fill("0");
  await card.getByRole("button", { name: "Proponer incorporación" }).click();
  await expect(card).toContainText("contraoferta");
  await page.reload({ waitUntil: "networkidle" });
  await expect(card).toContainText("contraoferta");
  await card.getByRole("button", { name: "Usar condiciones solicitadas" }).click();
  await card.getByRole("button", { name: "Proponer incorporación" }).click();
  await expect(section).toContainText("En tu club");
  expect(
    await page.evaluate((k) => !!JSON.parse(localStorage.getItem(k)!).staffHired.secretario, KEY),
  ).toBeTruthy();
});
test("rival technician can be recruited by paying the clause; source loses the employee", async ({
  page,
}) => {
  await start(page);
  await page.goto("/tecnico", { waitUntil: "networkidle" });
  const section = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "Secretario técnico", exact: true }) });
  await section.locator("summary").click();
  const card = section.locator("details article").first();
  const name = await card.getByRole("heading").textContent();
  await card.getByLabel("Sueldo / jornada (€)").fill("100");
  await card.getByLabel("Prima negociable (€)").fill("0");
  await card.getByRole("button", { name: "Proponer incorporación" }).click();
  await expect(card).toContainText("contraoferta");
  await card.getByRole("button", { name: "Usar condiciones solicitadas" }).click();
  await card.getByRole("button", { name: "Proponer incorporación" }).click();
  await expect(section).toContainText("En tu club");
  await expect(section).toContainText(name!);
  const info = await page.evaluate((k) => {
    const s = JSON.parse(localStorage.getItem(k)!);
    const c = s.staffHired.secretario;
    return { name: c.name, duplicated: s.rivalStaff.some((x: any) => x.candidate.id === c.id) };
  }, KEY);
  expect(info.name).toBe(name);
  expect(info.duplicated).toBe(false);
});
test("new player contract can be bargained and signed from the market on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  await page.goto("/mercado", { waitUntil: "networkidle" });
  const form = page
    .locator("details")
    .filter({ has: page.locator("summary").filter({ hasText: "Negociar incorporación" }) })
    .first();
  await form.locator("summary").click();
  await form.getByLabel("Sueldo anual (€)").fill("100");
  await form.getByRole("button", { name: "Proponer contrato" }).click();
  await expect(form).toContainText("contraoferta");
  await form.getByRole("button", { name: "Usar condiciones solicitadas" }).click();
  await form.getByRole("button", { name: "Proponer contrato" }).click();
  const accepted = await page.evaluate(
    (k) =>
      Object.values(JSON.parse(localStorage.getItem(k)!).bargains).some(
        (b: any) => b.kind === "player-hire" && b.status === "accepted",
      ),
    KEY,
  );
  expect(accepted).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});
test("decision panel has the game palette and does not leak rival skill values or old messages", async ({
  page,
}) => {
  await start(page);
  await page.goto("/temporada", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "EMPEZAR LA LIGA" }).click();
  await page.getByRole("button", { name: "JUGAR JORNADA" }).click();
  await page.getByRole("button", { name: "Pausar", exact: true }).click();
  await page.getByRole("button", { name: "Siguiente decisión" }).click();
  const decision = page.locator("section").filter({ has: page.locator("#decision-title") });
  await expect(decision).toBeVisible();
  await expect(decision).toContainText("Sin observar");
  await expect(decision).not.toContainText("propio/rival");
  await expect(decision).not.toContainText("Finales ");
  expect(await decision.getAttribute("class")).not.toContain("amber");
  await page.screenshot({ path: "test-results/decision-v4.png", fullPage: false });
  await page.getByRole("button", { name: /^Atacar/ }).click();
  await page
    .locator("summary")
    .filter({ hasText: "Jugadas y decisiones anteriores" })
    .first()
    .click();
  await expect(page.locator("body")).not.toContainText("frente a");
});

test("v3 save keeps technician and money while making a raw pre-v4 backup", async ({ page }) => {
  await start(page);
  const raw = await page.evaluate((k) => {
    const s = JSON.parse(localStorage.getItem(k)!);
    s.saveVersion = 3;
    delete s.rivalStaff;
    delete s.bargains;
    const c = s.staffMarket.find((x: any) => x.role === "secretario");
    s.staffHired.secretario = c;
    s.staffContracts.secretario = 3;
    const raw = JSON.stringify(s);
    localStorage.removeItem(`${k}-backup-before-v4`);
    localStorage.setItem(k, raw);
    return raw;
  }, KEY);
  await page.reload({ waitUntil: "networkidle" });
  const after = await page.evaluate(
    (k) => ({
      s: JSON.parse(localStorage.getItem(k)!),
      backup: localStorage.getItem(`${k}-backup-before-v4`),
    }),
    KEY,
  );
  expect(after.backup).toBe(raw);
  expect(after.s.saveVersion).toBe(4);
  expect(after.s.staffContracts.secretario).toBe(3);
  expect(after.s.staffHired.secretario).toEqual(JSON.parse(raw).staffHired.secretario);
  expect(after.s.teams).toEqual(JSON.parse(raw).teams);
});
