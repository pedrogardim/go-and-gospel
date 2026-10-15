import { test, expect } from "@playwright/test";
import { loginAs, stubApi } from "./helpers/auth";
import { acceptDialogs, byTestId, openApplications, waitForApp } from "./helpers/app";
import { createE2EStore, VOLUNTEER_ID } from "./helpers/stub";

const openFirstApplication = async (
  page: import("@playwright/test").Page,
  label: string,
  tab: "pending" | "approved" | "history" = "pending"
) => {
  await openApplications(page);
  if (tab !== "pending") {
    await byTestId(page, `applications-tab-${tab}`).click();
  }
  await expect(page.getByText(label).locator("visible=true").first()).toBeVisible({ timeout: 20000 });
  await page.getByText(label).locator("visible=true").first().click();
};

test.describe("Applications", () => {
  test("volunteer applies, org approves, chat sends, org completes, volunteer evaluates", async ({
    page,
  }) => {
    acceptDialogs(page);
    const store = createE2EStore();
    const opportunity = store.seedOpportunity({ title: "Community Lunch" });

    await loginAs(page, "volunteer", { store });
    await page.goto(`/opportunity/${opportunity.id}`);
    await expect(byTestId(page, "apply-opportunity")).toBeVisible({ timeout: 20000 });
    await byTestId(page, "apply-opportunity").click();
    await expect(byTestId(page, "apply-submit")).toBeVisible({ timeout: 15000 });
    await page.getByPlaceholder(/apresente|optional|opcional/i).fill("I can help on Saturday.");
    const applied = page.waitForResponse(
      (response) => response.url().includes("/applications") && response.request().method() === "POST"
    );
    await byTestId(page, "apply-submit").click();
    await applied;
    expect(store.applications.length).toBeGreaterThan(0);

    await loginAs(page, "organization", { store });
    await openFirstApplication(page, "Maria Silva");
    await expect(byTestId(page, "application-approve")).toBeVisible({ timeout: 20000 });
    const approved = page.waitForResponse(
      (response) => response.url().includes("/applications") && response.request().method() === "PATCH"
    );
    await byTestId(page, "application-approve").click();
    await approved;

    await loginAs(page, "volunteer", { store });
    await openFirstApplication(page, "Community Lunch", "approved");
    await byTestId(page, "application-chat-tab").click();
    const composer = page.locator("textarea, [contenteditable='true']").last();
    await expect(composer).toBeVisible({ timeout: 20000 });
    await composer.fill("Hello from volunteer");
    await page.getByText(/^Send$|^Enviar$/i).click();
    await expect(page.getByText("Hello from volunteer").first()).toBeVisible({ timeout: 15000 });

    await loginAs(page, "organization", { store });
    await openFirstApplication(page, "Maria Silva", "approved");
    await expect(byTestId(page, "application-complete")).toBeVisible({ timeout: 20000 });
    const completed = page.waitForResponse(
      (response) => response.url().includes("/applications") && response.request().method() === "PATCH"
    );
    await byTestId(page, "application-complete").click();
    await completed;

    await loginAs(page, "volunteer", { store });
    await openFirstApplication(page, "Community Lunch", "history");
    await expect(byTestId(page, "application-evaluate")).toBeVisible({ timeout: 20000 });
    await byTestId(page, "application-evaluate").click();
    await page.getByRole("button", { name: "5" }).click();
    await page.locator("textarea").first().fill("Wonderful mission");
    const reviewed = page.waitForResponse((response) => response.url().includes("/reviews"));
    await page.getByText(/Send evaluation|Enviar avaliação|Submit/i).click();
    await reviewed;
    expect(store.reviews.length).toBeGreaterThan(0);
  });

  test("tabs show pending approved history and empty states", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity();
    store.seedApplication({ status: "pending" });
    store.seedApplication({ status: "approved" });
    store.seedApplication({ status: "completed" });
    store.seedApplication({ status: "canceled" });

    await loginAs(page, "volunteer", { store });
    await openApplications(page);
    await expect(page.getByText("Community Lunch").locator("visible=true").first()).toBeVisible({
      timeout: 20000,
    });

    await byTestId(page, "applications-tab-approved").click();
    await expect(page.getByText("Community Lunch").locator("visible=true").first()).toBeVisible();

    await byTestId(page, "applications-tab-history").click();
    await expect(page.getByText("Community Lunch").locator("visible=true").first()).toBeVisible();

    await byTestId(page, "applications-tab-pending").click();
    await expect(page.getByText("Community Lunch").locator("visible=true").first()).toBeVisible();
  });

  test("volunteer can cancel a pending application", async ({ page }) => {
    acceptDialogs(page);
    const store = createE2EStore();
    store.seedOpportunity();
    store.seedApplication({ status: "pending" });
    await loginAs(page, "volunteer", { store });
    await openFirstApplication(page, "Community Lunch");
    await expect(byTestId(page, "application-cancel")).toBeVisible({ timeout: 20000 });
    const canceled = page.waitForResponse(
      (response) => response.url().includes("/applications") && response.request().method() === "PATCH"
    );
    await byTestId(page, "application-cancel").click();
    await canceled;
    expect(store.applications[0].status).toBe("canceled");
  });

  test("organization can deny a pending application", async ({ page }) => {
    acceptDialogs(page);
    const store = createE2EStore();
    store.seedOpportunity();
    store.seedApplication({ status: "pending" });
    await loginAs(page, "organization", { store });
    await openFirstApplication(page, "Maria Silva");
    await expect(byTestId(page, "application-deny")).toBeVisible({ timeout: 20000 });
    const denied = page.waitForResponse(
      (response) => response.url().includes("/applications") && response.request().method() === "PATCH"
    );
    await byTestId(page, "application-deny").click();
    await denied;
    expect(store.applications[0].status).toBe("denied");
  });

  test("duplicate apply returns an already-sent error", async ({ page }) => {
    const store = createE2EStore();
    const opportunity = store.seedOpportunity({ title: "Community Lunch" });
    store.seedApplication({ status: "canceled", opportunityId: opportunity.id });
    await loginAs(page, "volunteer", { store });
    await page.goto(`/opportunity/${opportunity.id}`);
    await expect(byTestId(page, "apply-opportunity")).toBeVisible({ timeout: 20000 });
    await byTestId(page, "apply-opportunity").click();
    await expect(byTestId(page, "apply-submit")).toBeVisible({ timeout: 15000 });
    await byTestId(page, "apply-submit").click();
    await expect(
      page.getByText(/already sent an application|já enviou|ya enviaste/i).first()
    ).toBeVisible({ timeout: 15000 });
  });

  test("volunteer empty applications shows empty copy", async ({ page }) => {
    await loginAs(page, "volunteer");
    await openApplications(page);
    await expect(
      page.getByText(/No conversations yet|No applications yet|When you apply|Nenhuma/i).first()
    ).toBeVisible({ timeout: 20000 });
  });

  test("seeded chat message loads over REST while realtime is stubbed", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity({ title: "Community Lunch" });
    store.seedApplication({ status: "approved" });
    store.seedMessage({ content: "Seeded over REST" });
    await loginAs(page, "volunteer", { store });
    await openFirstApplication(page, "Community Lunch", "approved");
    await byTestId(page, "application-chat-tab").click();
    await expect(page.getByText("Seeded over REST").locator("visible=true").first()).toBeVisible({
      timeout: 20000,
    });
  });

  test("volunteer search filters applications by title", async ({ page }) => {
    const store = createE2EStore();
    const lunch = store.seedOpportunity({ title: "Community Lunch" });
    const night = store.seedOpportunity({ title: "Night Shelter" });
    store.seedApplication({ status: "pending", opportunityId: lunch.id });
    store.seedApplication({ status: "pending", opportunityId: night.id });
    await loginAs(page, "volunteer", { store });
    await openApplications(page);
    await expect(page.getByText("Community Lunch").locator("visible=true").first()).toBeVisible({
      timeout: 20000,
    });
    await page.getByPlaceholder(/Search|Buscar|Pesquisar/i).fill("Night");
    await expect(page.getByText("Night Shelter").locator("visible=true").first()).toBeVisible();
    await expect(page.getByText("Community Lunch").locator("visible=true")).toHaveCount(0);
  });

  test("organization applications can be scoped to one opportunity", async ({ page }) => {
    const store = createE2EStore();
    const lunch = store.seedOpportunity({ title: "Community Lunch" });
    const night = store.seedOpportunity({ title: "Night Shelter" });
    store.seedApplication({ status: "pending", opportunityId: lunch.id });
    store.seedApplication({ status: "pending", opportunityId: night.id });
    await loginAs(page, "organization", { store });
    await expect(page.getByText("Community Lunch").first()).toBeVisible({ timeout: 20000 });
    await page.getByText(/1 Applicants|View Applicants|Candidatos/i).first().click();
    await expect(page.getByTestId("applications-tab-pending").locator("visible=true")).toBeVisible({
      timeout: 20000,
    });
    await expect(page.getByText("Maria Silva").locator("visible=true").first()).toBeVisible();
    await expect(page.getByText("Night Shelter").locator("visible=true")).toHaveCount(0);
  });

  test("organization can deny and approve from the list", async ({ page }) => {
    acceptDialogs(page);
    const store = createE2EStore();
    const lunch = store.seedOpportunity({ title: "Community Lunch" });
    const night = store.seedOpportunity({ title: "Night Shelter" });
    store.seedApplication({ status: "pending", opportunityId: lunch.id });
    store.seedApplication({ status: "pending", opportunityId: night.id });
    await loginAs(page, "organization", { store });
    await openApplications(page);
    await expect(page.getByText("Maria Silva").locator("visible=true").first()).toBeVisible({
      timeout: 20000,
    });

    const denied = page.waitForResponse(
      (response) => response.url().includes("/applications") && response.request().method() === "PATCH"
    );
    await byTestId(page, "application-list-deny").first().click();
    await denied;
    expect(store.applications.some((row) => row.status === "denied")).toBe(true);

    await expect(byTestId(page, "application-list-approve").first()).toBeVisible({ timeout: 15000 });
    const approved = page.waitForResponse(
      (response) => response.url().includes("/applications") && response.request().method() === "PATCH"
    );
    await byTestId(page, "application-list-approve").first().click();
    await approved;
    expect(store.applications.some((row) => row.status === "approved")).toBe(true);

    await byTestId(page, "applications-tab-approved").click();
    await expect(page.getByText("Maria Silva").locator("visible=true").first()).toBeVisible({
      timeout: 15000,
    });
  });

  test("list chat opens the application chat tab", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity({ title: "Community Lunch" });
    store.seedApplication({ status: "approved" });
    store.seedMessage({ content: "Seeded over REST" });
    await loginAs(page, "volunteer", { store });
    await openApplications(page);
    await byTestId(page, "applications-tab-approved").click();
    await expect(byTestId(page, "application-list-chat")).toBeVisible({ timeout: 20000 });
    await byTestId(page, "application-list-chat").click();
    await expect(page).toHaveURL(/tab=chat/, { timeout: 20000 });
    await expect(page.locator("textarea, [contenteditable='true']").last()).toBeVisible({
      timeout: 20000,
    });
  });

  test("organization list avatar opens the volunteer profile", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity({ title: "Community Lunch" });
    store.seedApplication({ status: "pending" });
    await loginAs(page, "organization", { store });
    await openApplications(page);
    await expect(byTestId(page, "application-list-profile")).toBeVisible({ timeout: 20000 });
    await byTestId(page, "application-list-profile").evaluate((node) => (node as HTMLElement).click());
    await expect(page).toHaveURL(new RegExp(`/profile/${VOLUNTEER_ID}`), { timeout: 20000 });
    await expect(page.getByText("Maria Silva").locator("visible=true").first()).toBeVisible();
  });

  test("organization Conversar on a volunteer profile scopes applications by target", async ({
    page,
  }) => {
    const store = createE2EStore();
    await loginAs(page, "organization", { store });
    await page.goto(`/profile/${VOLUNTEER_ID}`);
    await expect(page.getByText("Maria Silva").first()).toBeVisible({ timeout: 20000 });
    await page.getByText(/Conversar|Chat|Message/i).first().click();
    await expect(page).toHaveURL(/applications\?target=/, { timeout: 20000 });
    await expect(page.getByTestId("applications-tab-pending").locator("visible=true")).toBeVisible({
      timeout: 20000,
    });
  });

  test("visitor on applications sees auth-gate", async ({ page }) => {
    await stubApi(page);
    await page.goto("/applications");
    await waitForApp(page);
    await expect(byTestId(page, "auth-gate-login")).toBeVisible({ timeout: 20000 });
  });
});
