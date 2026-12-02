import { expect, test, type Page } from "@playwright/test";
const SAVE = "interclubs-manager-26";
async function start(page: Page) {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "EMPEZAR TEMPORADA 2026" }).click();
  await expect
    .poll(() =>
      page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? "null")?.saveVersion, SAVE),
    )
    .toBe(4);
}
async function match(page: Page) {
  await page.goto("/temporada", { waitUntil: "networkidle" });
  const begin = page.getByRole("button", { name: "EMPEZAR LA LIGA" });
  if (await begin.isVisible()) await begin.click();
  await page.getByRole("button", { name: "JUGAR JORNADA" }).click();
  await page.getByRole("button", { name: "Pausar", exact: true }).click();
}

test("pieces load, decisions pause all boards, and reload resumes the same position", async ({
  page,
}) => {
  await start(page);
  await match(page);
  await page.getByRole("button", { name: "Siguiente decisión" }).click();
  await expect(page.locator("#decision-title")).toBeVisible();
  await expect(page.getByRole("button", { name: "Siguiente decisión" })).toBeDisabled();
  const images = page
    .getByRole("button", { name: "Ampliar o reducir tablero 1", exact: true })
    .locator("img");
  await expect(images).toHaveCount(32);
  expect(
    await images.evaluateAll((imgs) =>
      imgs.every(
        (img) => (img as HTMLImageElement).complete && (img as HTMLImageElement).naturalWidth > 0,
      ),
    ),
  ).toBeTruthy();
  const before = await page.evaluate(
    () => JSON.parse(localStorage.getItem("interclubs-manager-26-live-v1")!).boards,
  );
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: "JUGAR JORNADA" }).click();
  await expect(page.locator("#decision-title")).toBeVisible();
  const after = await page.evaluate(
    () => JSON.parse(localStorage.getItem("interclubs-manager-26-live-v1")!).boards,
  );
  expect(after).toEqual(before);
  await expect(page.getByRole("button", { name: /^Simplificar/ })).toBeVisible();
});

test("complete an interactive round and write exactly one coherent result", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await start(page);
  await match(page);
  const finish = page.getByRole("button", { name: "Firmar el acta" });
  for (let i = 0; i < 30 && !(await finish.isEnabled()); i++) {
    if (await page.locator("#decision-title").isVisible()) {
      await page.getByRole("button", { name: /^Jugar posicional/ }).click();
      await page.waitForTimeout(50);
    } else {
      await page.getByRole("button", { name: "Siguiente decisión" }).click();
      await expect
        .poll(
          async () =>
            (await page.locator("#decision-title").isVisible()) || (await finish.isEnabled()),
          { timeout: 60000 },
        )
        .toBeTruthy();
    }
  }
  await expect(finish).toBeEnabled();
  const live = await page.evaluate(
    () => JSON.parse(localStorage.getItem("interclubs-manager-26-live-v1")!).boards,
  );
  expect(
    live.every((b: { over: boolean; score: number }) => b.over && [0, 0.5, 1].includes(b.score)),
  ).toBeTruthy();
  const liveScore = live.reduce((sum: number, b: { score: number }) => sum + b.score, 0);
  await finish.click();
  await expect
    .poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).round, SAVE))
    .toBe(2);
  const results = await page.evaluate((key) => {
    const s = JSON.parse(localStorage.getItem(key)!);
    const user = s.teams.find((t: { isUser: boolean }) => t.isUser);
    return s.results
      .filter(
        (r: { round: number; homeId: string; awayId: string }) =>
          r.round === 1 && (r.homeId === user.id || r.awayId === user.id),
      )
      .map((r: { homeId: string; homeScore: number; awayScore: number }) => ({
        mine: r.homeId === user.id ? r.homeScore : r.awayScore,
        total: r.homeScore + r.awayScore,
      }));
  }, SAVE);
  expect(results).toEqual([{ mine: liveScore, total: 4 }]);
  expect(errors).toEqual([]);
});

test("v2 save is backed up, migrated and negotiable on a mobile screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  const original = await page.evaluate((key) => {
    const s = JSON.parse(localStorage.getItem(key)!);
    s.saveVersion = 2;
    delete s.lifeLog;
    delete s.outsideOffers;
    s.teams.forEach((t: { players: { life?: unknown }[]; youth: { life?: unknown }[] }) =>
      [...t.players, ...t.youth].forEach((p) => delete p.life),
    );
    const raw = JSON.stringify(s);
    localStorage.setItem(key, raw);
    return raw;
  }, SAVE);
  await page.reload({ waitUntil: "networkidle" });
  await expect
    .poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).saveVersion, SAVE))
    .toBe(4);
  expect(await page.evaluate((key) => localStorage.getItem(`${key}-backup-before-v3`), SAVE)).toBe(
    original,
  );
  await page.goto("/plantilla", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "Vida del club y contratos" })).toBeVisible();
  await page.locator("summary").filter({ hasText: "Contrato y condiciones" }).first().click();
  const form = page
    .locator("details")
    .filter({ has: page.locator("summary").filter({ hasText: "Contrato y condiciones" }) })
    .first();
  const salary = form.getByLabel("Sueldo anual (€)");
  const current = Number(await salary.inputValue());
  await salary.fill(String(Math.ceil(current * 1.2)));
  await form.getByRole("button", { name: "Negociar renovación" }).click();
  await expect(form.getByRole("status")).toContainText(
    /acepta las condiciones|Presupuesto insuficiente/,
  );
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  ).toBeTruthy();
});

test("ill players are excluded and an away match gives black to board one", async ({ page }) => {
  await start(page);
  const illName = await page.evaluate((key) => {
    const s = JSON.parse(localStorage.getItem(key)!);
    const t = s.teams.find((t: { isUser: boolean }) => t.isUser);
    t.players[0].life.illnessWeeks = 2;
    const fx = s.fixtures.find(
      (f: { round: number; homeId: string; awayId: string }) =>
        f.round === 1 && (f.homeId === t.id || f.awayId === t.id),
    );
    const rival = fx.homeId === t.id ? fx.awayId : fx.homeId;
    fx.homeId = rival;
    fx.awayId = t.id;
    localStorage.setItem(key, JSON.stringify(s));
    return t.players[0].name;
  }, SAVE);
  await page.goto("/alineacion", { waitUntil: "networkidle" });
  await expect(
    page
      .getByRole("option")
      .filter({ hasText: `${illName} (` })
      .first(),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Alineación automática" }).click();
  await match(page);
  await expect(page.getByText("Tablero 1 · Negras", { exact: true })).toBeVisible();
});
