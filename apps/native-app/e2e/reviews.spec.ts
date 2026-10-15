import { test, expect } from "@playwright/test";
import { loginAs } from "./helpers/auth";
import { acceptDialogs, byTestId, openApplications } from "./helpers/app";
import { createE2EStore, ORG_ID } from "./helpers/stub";

test.describe("Reviews", () => {
  test("volunteer submits stars and comment then sees already-submitted state", async ({ page }) => {
    acceptDialogs(page);
    const store = createE2EStore();
    store.seedOpportunity({ title: "Community Lunch" });
    store.seedApplication({ status: "completed" });

    await loginAs(page, "volunteer", { store });
    await openApplications(page);
    await byTestId(page, "applications-tab-history").click();
    await page.getByText("Community Lunch").locator("visible=true").first().click();
    await expect(byTestId(page, "application-evaluate")).toBeVisible({ timeout: 20000 });
    await byTestId(page, "application-evaluate").click();
    await expect(page.getByRole("heading", { name: /Evaluate|Avaliar/i })).toBeVisible({
      timeout: 20000,
    });
    await page.getByRole("button", { name: "5" }).click();
    await page.locator("textarea").first().fill("Great mission");
    const saved = page.waitForResponse((response) => response.url().includes("/reviews"));
    await page.getByText(/Send evaluation|Enviar avaliação|Submit/i).click();
    await saved;
    expect(store.reviews.length).toBeGreaterThan(0);

    await expect(byTestId(page, "application-evaluate")).toBeVisible({ timeout: 20000 });
    await byTestId(page, "application-evaluate").click();
    await expect(page.getByText(/already|já envi|already sent|já avaliou/i).first()).toBeVisible({
      timeout: 20000,
    });
  });

  test("non-completed application is redirected away from evaluate", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity();
    store.seedApplication({ status: "pending" });
    await loginAs(page, "volunteer", { store });
    await openApplications(page);
    await page.getByText("Community Lunch").locator("visible=true").first().click();
    await expect(byTestId(page, "application-cancel")).toBeVisible({ timeout: 20000 });
    await expect(byTestId(page, "application-evaluate")).toHaveCount(0);
  });

  test("other user is redirected away from evaluate", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity();
    const application = store.seedApplication({
      status: "completed",
      userId: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee",
    });
    await loginAs(page, "volunteer", { store });
    await page.goto(`/applications/${application.id}/evaluate`);
    await expect(page.getByRole("heading", { name: /Evaluate|Avaliar/i })).toHaveCount(0);
    await expect(page.getByText(/Send evaluation|Enviar avaliação/i)).toHaveCount(0);
  });

  test("organization can evaluate a completed volunteer", async ({ page }) => {
    acceptDialogs(page);
    const store = createE2EStore();
    store.seedOpportunity({ title: "Community Lunch" });
    store.seedApplication({ status: "completed" });
    await loginAs(page, "organization", { store });
    await openApplications(page);
    await byTestId(page, "applications-tab-history").click();
    await page.getByText("Maria Silva").locator("visible=true").first().click();
    await expect(byTestId(page, "application-evaluate")).toBeVisible({ timeout: 20000 });
    await byTestId(page, "application-evaluate").click();
    await page.getByRole("button", { name: "5" }).click();
    await page.locator("textarea").first().fill("Great volunteer");
    const saved = page.waitForResponse((response) => response.url().includes("/reviews"));
    await page.getByText(/Send evaluation|Enviar avaliação|Submit/i).click();
    await saved;
    expect(store.reviews.length).toBeGreaterThan(0);
  });

  test("public profile shows a seeded review", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity();
    store.seedApplication({ status: "completed" });
    store.seedReview({ comment: "Great mission", rating: 5, reviewee_id: ORG_ID });
    await loginAs(page, "volunteer", { store });
    await page.goto(`/profile/${ORG_ID}`);
    await expect(page.getByText("Great mission").first()).toBeVisible({ timeout: 20000 });
    await expect(page.getByText(/Maria Silva/i).first()).toBeVisible();
  });
});
