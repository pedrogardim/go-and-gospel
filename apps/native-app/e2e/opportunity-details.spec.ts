import { test, expect } from "@playwright/test";
import { clearSession, loginAs, stubApi } from "./helpers/auth";
import {
  acceptDialogs,
  byTestId,
  clickStepper,
  fillLocation,
  pickFirstSkill,
  waitForApp,
} from "./helpers/app";
import { createE2EStore } from "./helpers/stub";

test.describe("Opportunity details", () => {
  test("volunteer, organization and visitor can open a mission", async ({ page }) => {
    const store = createE2EStore();
    const opportunity = store.seedOpportunity({ title: "Community Lunch" });

    await loginAs(page, "volunteer", { store });
    await page.goto(`/opportunity/${opportunity.id}`);
    await expect(page.getByText("Community Lunch").first()).toBeVisible({ timeout: 20000 });
    await expect(byTestId(page, "apply-opportunity")).toBeVisible();

    await loginAs(page, "organization", { store });
    await page.goto(`/opportunity/${opportunity.id}`);
    await expect(page.getByText("Community Lunch").first()).toBeVisible({ timeout: 20000 });
    await expect(byTestId(page, "opportunity-edit")).toBeVisible();
    await expect(byTestId(page, "opportunity-share")).toBeVisible();
    await byTestId(page, "opportunity-share").click();
    await expect(page.getByText("Community Lunch").first()).toBeVisible();

    await stubApi(page, { store });
    await clearSession(page);
    await page.goto(`/opportunity/${opportunity.id}`);
    await waitForApp(page);
    await expect(page.getByText("Community Lunch").first()).toBeVisible({ timeout: 20000 });
  });

  test("organization edits the title and saves", async ({ page }) => {
    const store = createE2EStore();
    const opportunity = store.seedOpportunity({ title: "Community Lunch", vacancies: 5 });
    await loginAs(page, "organization", { store });
    await page.goto(`/opportunity/edit/${opportunity.id}`);
    await expect(page.getByText(/Edit|Editar/i).first()).toBeVisible({ timeout: 20000 });

    const titleInput = page.locator("input:not([type=file]):not([type=hidden])").first();
    await expect(titleInput).toHaveValue(/Community Lunch/, { timeout: 20000 });
    await titleInput.fill("Updated Lunch");
    const saved = page.waitForResponse(
      (response) =>
        response.url().includes("/opportunities") && response.request().method() === "PATCH"
    );
    await byTestId(page, "opportunity-save").click();
    await saved;
    expect(store.opportunities[0].title).toBe("Updated Lunch");
  });

  test("creation validation keeps empty title on step 1 and back works from step 2", async ({
    page,
  }) => {
    await loginAs(page, "organization");
    await page.getByRole("button", { name: /Create Opportunity|Criar oportunidade/i }).click();
    await expect(
      page.getByText(/Basic Information|Información básica|Informações básicas/i)
    ).toBeVisible({ timeout: 20000 });

    await clickStepper(page, "opportunity-next", 0);
    await expect(page.getByText(/1 of 3|1 de 3/i)).toBeVisible();

    await page.getByPlaceholder(/Help at Community Lunch|título|title/i).fill("Validated mission");
    await pickFirstSkill(page);
    await clickStepper(page, "opportunity-next", 0);
    await expect(page.getByText(/2 of 3|2 de 3/i)).toBeVisible({ timeout: 15000 });

    await page.getByTestId("back").locator("visible=true").first().evaluate((node) => (node as HTMLElement).click());
    await expect(page.getByText(/1 of 3|1 de 3/i)).toBeVisible({ timeout: 15000 });
  });

  test("organization can save a mission as draft", async ({ page }) => {
    const store = createE2EStore();
    const opportunity = store.seedOpportunity({ title: "Community Lunch", vacancies: 5, active: true });
    await loginAs(page, "organization", { store });
    await page.goto(`/opportunity/edit/${opportunity.id}`);
    await expect(page.getByText(/Edit|Editar/i).first()).toBeVisible({ timeout: 20000 });
    await expect(page.locator("input:not([type=file]):not([type=hidden])").first()).toHaveValue(
      /Community Lunch/,
      { timeout: 20000 }
    );
    const saved = page.waitForResponse(
      (response) =>
        response.url().includes("/opportunities") && response.request().method() === "PATCH"
    );
    await byTestId(page, "opportunity-draft").evaluate((node) => (node as HTMLElement).click());
    await saved;
    expect(store.opportunities[0].active).toBe(false);
  });

  test("organization can delete a mission", async ({ page }) => {
    acceptDialogs(page);
    const store = createE2EStore();
    const opportunity = store.seedOpportunity({ title: "Community Lunch", vacancies: 5 });
    await loginAs(page, "organization", { store });
    await page.goto(`/opportunity/edit/${opportunity.id}`);
    await expect(page.getByText(/Edit|Editar/i).first()).toBeVisible({ timeout: 20000 });
    const saved = page.waitForResponse(
      (response) =>
        response.url().includes("/opportunities") && response.request().method() === "PATCH"
    );
    await page.getByText(/^Delete$|^Excluir$|^Apagar$/i).click();
    await saved;
    expect(store.opportunities[0].active).toBe(false);
  });

  test("volunteer sees an approved mission and org sees it on their home list", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity({ title: "Community Lunch" });
    store.seedApplication({ status: "approved" });

    await loginAs(page, "volunteer", { store });
    await expect(page.getByText("Community Lunch").first()).toBeVisible({ timeout: 20000 });
    await expect(page.getByText(/Approved|Aprovado|You're Approved/i).first()).toBeVisible();

    await loginAs(page, "organization", { store });
    await expect(page.getByText("Community Lunch").first()).toBeVisible({ timeout: 20000 });
  });

  test("volunteer can open the organization profile from details", async ({ page }) => {
    const store = createE2EStore();
    const opportunity = store.seedOpportunity({ title: "Community Lunch" });
    await loginAs(page, "volunteer", { store });
    await page.goto(`/opportunity/${opportunity.id}`);
    await expect(page.getByText("Community Lunch").first()).toBeVisible({ timeout: 20000 });
    await byTestId(page, "opportunity-org-profile").evaluate((node) => (node as HTMLElement).click());
    await expect(page).toHaveURL(new RegExp(`/profile/${store.opportunities[0].org_user_id}`), {
      timeout: 20000,
    });
    await expect(page.getByText("Igreja Esperança").locator("visible=true").first()).toBeVisible({
      timeout: 20000,
    });
  });

  test("organization sees applicants and can open one", async ({ page }) => {
    const store = createE2EStore();
    const opportunity = store.seedOpportunity({ title: "Community Lunch" });
    const application = store.seedApplication({ status: "pending" });
    await loginAs(page, "organization", { store });
    await page.goto(`/opportunity/${opportunity.id}`);
    await expect(page.getByText(/Recent Applicants|Applicants|Candidatos/i).first()).toBeVisible({
      timeout: 20000,
    });
    await page.getByText("Maria Silva").first().click();
    await expect(page).toHaveURL(new RegExp(`/applications/${application.id}`), { timeout: 20000 });
  });

  test("organization can see all applicants from details", async ({ page }) => {
    const store = createE2EStore();
    const lunch = store.seedOpportunity({ title: "Community Lunch" });
    const night = store.seedOpportunity({ title: "Night Shelter" });
    for (let index = 0; index < 6; index += 1) {
      store.seedApplication({
        status: "pending",
        opportunityId: lunch.id,
        userId: `volunteer-${index}`,
        id: `app-${index}`,
      });
    }
    store.seedApplication({ status: "pending", opportunityId: night.id, userId: "other-volunteer" });
    await loginAs(page, "organization", { store });
    await page.goto(`/opportunity/${lunch.id}`);
    await expect(byTestId(page, "opportunity-applicants-see-all")).toBeVisible({ timeout: 20000 });
    await byTestId(page, "opportunity-applicants-see-all").click();
    await expect(page.getByTestId("applications-tab-pending").locator("visible=true")).toBeVisible({
      timeout: 20000,
    });
    await expect(page.getByText("Night Shelter").locator("visible=true")).toHaveCount(0);
  });

  test("organization can change the mission period", async ({ page }) => {
    const store = createE2EStore();
    const opportunity = store.seedOpportunity({
      title: "Community Lunch",
      vacancies: 5,
      period: "morning",
    });
    await loginAs(page, "organization", { store });
    await page.goto(`/opportunity/edit/${opportunity.id}`);
    await expect(page.getByText(/Edit|Editar/i).first()).toBeVisible({ timeout: 20000 });
    await expect(page.locator("input:not([type=file]):not([type=hidden])").first()).toHaveValue(
      /Community Lunch/,
      { timeout: 20000 }
    );
    await byTestId(page, "opportunity-period-evening").evaluate((node) =>
      (node as HTMLElement).click()
    );
    const saved = page.waitForResponse(
      (response) =>
        response.url().includes("/opportunities") && response.request().method() === "PATCH"
    );
    await byTestId(page, "opportunity-save").click();
    await saved;
    expect(store.opportunities[0].period).toBe("evening");
  });

  test("creation stays on step 3 when description is empty", async ({ page }) => {
    await loginAs(page, "organization");
    await page.getByRole("button", { name: /Create Opportunity|Criar oportunidade/i }).click();
    await expect(
      page.getByText(/Basic Information|Información básica|Informações básicas/i)
    ).toBeVisible({ timeout: 20000 });

    await page.getByPlaceholder(/Help at Community Lunch|título|title/i).fill("Empty description");
    await pickFirstSkill(page);
    await clickStepper(page, "opportunity-next", 0);
    await expect(page.getByText(/2 of 3|2 de 3/i)).toBeVisible({ timeout: 15000 });
    await fillLocation(page);
    await clickStepper(page, "opportunity-next", 1);
    await expect(page.getByText(/3 of 3|3 de 3/i)).toBeVisible({ timeout: 15000 });

    await page.getByTestId("opportunity-publish").evaluate((node) => (node as HTMLElement).click());
    await expect(page.getByText(/3 of 3|3 de 3/i)).toBeVisible();
    await expect(page).toHaveURL(/opportunity\/creation/);
  });

  test("volunteer empty applications can open the opportunities list", async ({ page }) => {
    await loginAs(page, "volunteer");
    await page.getByRole("button", { name: /Applications|Candidaturas/i }).click();
    await expect(page.getByText(/View opportunities|Ver oportunidades/i)).toBeVisible({
      timeout: 20000,
    });
    await page.getByText(/View opportunities|Ver oportunidades/i).click();
    await expect(byTestId(page, "opportunities-tab-applied")).toBeVisible({ timeout: 20000 });
    await byTestId(page, "opportunities-tab-applied").click();
    await expect(page.getByText(/No applications yet|Find opportunities|Nenhuma/i).first()).toBeVisible({
      timeout: 20000,
    });
  });

  test("published mission appears on organization home", async ({ page }) => {
    const store = createE2EStore();
    await loginAs(page, "organization", { store });
    await page.getByRole("button", { name: /Create Opportunity|Criar oportunidade/i }).click();

    const title = `Persist mission ${Date.now()}`;
    await page.locator("input").first().fill(title);
    await pickFirstSkill(page);
    await clickStepper(page, "opportunity-next", 0);
    await fillLocation(page);
    await clickStepper(page, "opportunity-next", 1);
    await page.getByPlaceholder(/food preparation|We need volunteers/i).fill("Persisted from E2E.");
    const published = page.waitForResponse(
      (response) => response.url().includes("/opportunities") && response.request().method() === "POST"
    );
    await page.getByTestId("opportunity-publish").evaluate((node) => (node as HTMLElement).click());
    await published;

    await page.goto("/");
    await expect(page.getByText(title).first()).toBeVisible({ timeout: 20000 });
  });
});
