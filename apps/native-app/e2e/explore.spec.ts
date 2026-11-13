import { test, expect } from "@playwright/test";
import { loginAs, stubApi } from "./helpers/auth";
import { byTestId, waitForApp } from "./helpers/app";
import { createE2EStore, VOLUNTEER_ID } from "./helpers/stub";

test.describe("Explore", () => {
  test("visitor empty explore shows sign-up copy", async ({ page }) => {
    await stubApi(page);
    await page.goto("/");
    await waitForApp(page);
    await byTestId(page, "welcome-visitor").click();
    await expect(
      page.getByText(/Discover missionary opportunities|Sign up to see opportunities|Nenhuma oportunidade/i).first()
    ).toBeVisible({ timeout: 20000 });
  });

  test("visitor sees a seeded mission and apply opens auth-gate", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity({ title: "Community Lunch" });
    await stubApi(page, { store });
    await page.goto("/");
    await waitForApp(page);
    await byTestId(page, "welcome-visitor").click();
    await expect(page.getByText("Community Lunch").first()).toBeVisible({ timeout: 20000 });
    await byTestId(page, "apply-opportunity").first().click();
    await expect(byTestId(page, "auth-gate-login")).toBeVisible();
  });

  test("visitor web header shows Eventos and Ministerios and can open ministries", async ({
    page,
  }) => {
    await stubApi(page);
    await page.goto("/");
    await waitForApp(page);
    await byTestId(page, "welcome-visitor").click();
    await expect(
      page.getByRole("button", { name: /Events|Eventos/i }).first()
    ).toBeVisible({ timeout: 20000 });
    await expect(
      page.getByRole("button", { name: /Ministries|Ministerios|Ministérios/i }).first()
    ).toBeVisible();
    await expect(byTestId(page, "web-header-login")).toBeVisible();
    await page.getByRole("button", { name: /Ministries|Ministerios|Ministérios/i }).first().click();
    await expect(
      page.getByPlaceholder(/Search ministries|Buscar ministerios|Buscar ministérios/i)
    ).toBeVisible({ timeout: 20000 });
  });

  test("volunteer sees missions, can favorite, and open filters sort and map", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity({ title: "Community Lunch" });
    await loginAs(page, "volunteer", { store });
    await expect(page.getByText("Community Lunch").first()).toBeVisible({ timeout: 20000 });

    await byTestId(page, "explore-favorite").first().click();
    await byTestId(page, "explore-filters").click();
    await expect(page.getByText(/Filtros|Filters/i).first()).toBeVisible();
    await page.getByText(/^Limpar$|^Clear$/i).click();

    await byTestId(page, "explore-sort").click();
    await expect(page.getByText(/Ordenar|Sort|Recentes|Recent/i).first()).toBeVisible();
    await page.getByText(/Recentes|Recent/i).first().click();

    await byTestId(page, "explore-map").click();
    await expect(page.locator("body")).toBeVisible();
  });

  test("organization sees own missions and can toggle active", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity({ title: "Community Lunch", active: true });
    await loginAs(page, "organization", { store });
    await expect(page.getByText("Community Lunch").first()).toBeVisible({ timeout: 20000 });
    await byTestId(page, "org-toggle-active").first().click();
    await expect(byTestId(page, "org-toggle-active").first()).toBeVisible();
  });

  test("volunteer can apply a ministry filter", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity({ title: "Community Lunch", requirements: [1] });
    store.seedOpportunity({ title: "Tech Workshop", requirements: [4] });
    await loginAs(page, "volunteer", { store });
    await expect(page.getByText("Community Lunch").first()).toBeVisible({ timeout: 20000 });
    await expect(page.getByText("Tech Workshop").first()).toBeVisible();

    await byTestId(page, "explore-filters").click();
    await expect(page.getByText(/Filtros|Filters/i).first()).toBeVisible();
    await page.getByText(/^Tecnologia$|^Technology$/i).evaluate((node) => {
      const target = (node.closest("[tabindex], [role='button']") ||
        node.parentElement ||
        node) as HTMLElement;
      target.click();
    });
    await byTestId(page, "explore-apply-filters").evaluate((node) => (node as HTMLElement).click());

    await expect(page.getByText("Tech Workshop").first()).toBeVisible({ timeout: 20000 });
    await expect(page.getByText("Community Lunch")).toHaveCount(0);
  });

  test("organization empty home shows create copy", async ({ page }) => {
    await loginAs(page, "organization");
    await expect(
      page.getByText(/No active opportunities|Create Opportunity|Criar oportunidade/i).first()
    ).toBeVisible();
  });

  test("volunteer can filter by period", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity({ title: "Morning Meal", period: "morning" });
    store.seedOpportunity({ title: "Evening Prayer", period: "evening" });
    await loginAs(page, "volunteer", { store });
    await expect(page.getByText("Morning Meal").first()).toBeVisible({ timeout: 20000 });
    await expect(page.getByText("Evening Prayer").first()).toBeVisible();

    await byTestId(page, "explore-filters").click();
    await expect(page.getByText(/Filtros|Filters/i).first()).toBeVisible();
    await page.getByText(/^Evening$|^Noite$/i).evaluate((node) => {
      const target = (node.closest("[tabindex], [role='button']") ||
        node.parentElement ||
        node) as HTMLElement;
      target.click();
    });
    await byTestId(page, "explore-apply-filters").evaluate((node) => (node as HTMLElement).click());

    await expect(page.getByText("Evening Prayer").first()).toBeVisible({ timeout: 20000 });
    await expect(page.getByText("Morning Meal")).toHaveCount(0);
  });

  test("volunteer can filter by distance", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity({ title: "Nearby Kitchen", distance: 3 });
    store.seedOpportunity({ title: "Far Shelter", distance: 12 });
    await loginAs(page, "volunteer", { store });
    await expect(page.getByText("Nearby Kitchen").first()).toBeVisible({ timeout: 20000 });
    await expect(page.getByText("Far Shelter").first()).toBeVisible();

    await byTestId(page, "explore-filters").click();
    await expect(page.getByText(/Filtros|Filters/i).first()).toBeVisible();
    await page.getByText(/^5 km$/i).evaluate((node) => {
      const target = (node.closest("[tabindex], [role='button']") ||
        node.parentElement ||
        node) as HTMLElement;
      target.click();
    });
    await byTestId(page, "explore-apply-filters").evaluate((node) => (node as HTMLElement).click());

    await expect(page.getByText("Nearby Kitchen").first()).toBeVisible({ timeout: 20000 });
    await expect(page.getByText("Far Shelter")).toHaveCount(0);
  });

  test("volunteer sort by recent puts the newer mission first", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity({ title: "Old Mission", created_at: "2020-01-01T00:00:00.000Z" });
    store.seedOpportunity({ title: "New Mission", created_at: "2026-10-01T00:00:00.000Z" });
    await loginAs(page, "volunteer", { store });
    await expect(page.getByText("Old Mission").first()).toBeVisible({ timeout: 20000 });
    await expect(page.getByText("New Mission").first()).toBeVisible();

    await byTestId(page, "explore-sort").click();
    await expect(byTestId(page, "sort-recent")).toBeVisible({ timeout: 15000 });
    const resorted = page.waitForResponse((response) =>
      response.url().includes("explore_opportunities")
    );
    await byTestId(page, "sort-recent").evaluate((node) => (node as HTMLElement).click());
    await resorted;

    await expect(
      page.getByText(/^(New Mission|Old Mission)$/).locator("visible=true").first()
    ).toHaveText("New Mission", { timeout: 20000 });
  });

  test("volunteer can show favorites only and then unfavorite", async ({ page }) => {
    const store = createE2EStore();
    const lunch = store.seedOpportunity({ title: "Community Lunch" });
    store.seedOpportunity({ title: "Tech Workshop" });
    store.favorites.push({ user_id: VOLUNTEER_ID, opportunity_id: lunch.id });
    await loginAs(page, "volunteer", { store });
    await expect(page.getByText("Community Lunch").first()).toBeVisible({ timeout: 20000 });
    await expect(page.getByText("Tech Workshop").first()).toBeVisible();

    await byTestId(page, "explore-filters").click();
    await expect(page.getByText(/Filtros|Filters/i).first()).toBeVisible();
    await byTestId(page, "filter-favorites-only").evaluate((node) =>
      (node as HTMLElement).click()
    );
    await byTestId(page, "explore-apply-filters").evaluate((node) => (node as HTMLElement).click());

    await expect(page.getByText("Community Lunch").first()).toBeVisible({ timeout: 20000 });
    await expect(page.getByText("Tech Workshop")).toHaveCount(0);

    await byTestId(page, "explore-favorite").first().click();
    await expect(byTestId(page, "explore-favorite").first()).toBeVisible();
  });

  test("expired events are hidden from the wall the day after end_date", async ({ page }) => {
    const store = createE2EStore();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const endDate = yesterday.toISOString().slice(0, 10);
    store.seedOpportunity({ title: "Expired Camp", end_date: endDate });
    store.seedOpportunity({ title: "Open Kitchen" });
    await loginAs(page, "volunteer", { store });
    await expect(page.getByText("Open Kitchen").first()).toBeVisible({ timeout: 20000 });
    await expect(page.getByText("Expired Camp")).toHaveCount(0);
  });

  test("volunteer can open ministries as a separate tab", async ({ page }) => {
    await loginAs(page, "volunteer");
    await expect(
      page.getByText(/Events and opportunities to serve|Eventos y oportunidades de servir|Eventos e oportunidades de servir/i).first()
    ).toBeVisible({ timeout: 20000 });
    await page.getByRole("button", { name: /Ministries|Ministerios|Ministérios/i }).click();
    await expect(
      page.getByPlaceholder(/Search ministries|Buscar ministerios|Buscar ministérios/i)
    ).toBeVisible({ timeout: 20000 });
  });

  test("visitor home banner opens login", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity({ title: "Community Lunch" });
    await stubApi(page, { store });
    await page.goto("/");
    await waitForApp(page);
    await byTestId(page, "welcome-visitor").click();
    await expect(page.getByText("Community Lunch").first()).toBeVisible({ timeout: 20000 });
    await byTestId(page, "home-banner-signup").first().click();
    await expect(page).toHaveURL(/onboarding\/auth\/login/, { timeout: 20000 });
  });

  test("visitor scroll opens the conversion sheet and signup", async ({ page }) => {
    const store = createE2EStore();
    for (let index = 0; index < 6; index += 1) {
      store.seedOpportunity({ title: `Scroll Mission ${index}` });
    }
    await stubApi(page, { store });
    await page.goto("/");
    await waitForApp(page);
    await byTestId(page, "welcome-visitor").click();
    await expect(page.getByText("Scroll Mission 0").first()).toBeVisible({ timeout: 20000 });

    for (let index = 0; index < 6; index += 1) {
      await page.mouse.wheel(0, 900);
      await page.evaluate(() => {
        const list = document.querySelector("[class*='max-w-screen-md']");
        list?.dispatchEvent(new Event("scroll", { bubbles: true }));
      });
    }

    await expect(page.getByText(/Interested in serving/i)).toBeVisible({ timeout: 15000 });
    await byTestId(page, "conversion-signup").click();
    await expect(page).toHaveURL(/onboarding\/auth\/signup/, { timeout: 20000 });
  });
});
