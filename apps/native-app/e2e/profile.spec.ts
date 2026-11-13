import { test, expect } from "@playwright/test";
import { loginAs, stubApi } from "./helpers/auth";
import { acceptDialogs, byTestId, fillLocation, openEditProfile, openMyProfile, waitForApp } from "./helpers/app";
import { createE2EStore, ORG_ID, VOLUNTEER_ID } from "./helpers/stub";

test.describe("Edit profile", () => {
  test("volunteer can update their name", async ({ page }) => {
    await loginAs(page, "volunteer");
    await waitForApp(page);
    await openEditProfile(page);

    const name = `E2E Volunteer ${Date.now()}`;
    const nameInput = page.locator("input:not([type=file])").first();
    await expect(nameInput).toHaveValue(/Maria Silva|\S+/, { timeout: 20000 });
    await nameInput.fill(name);
    await expect(nameInput).toHaveValue(name);
    const saved = page.waitForResponse(
      (response) =>
        response.url().includes("profiles_volunteers") && response.request().method() === "PATCH"
    );
    await byTestId(page, "save-profile").click();
    await saved;

    await page.goto("/profile/edit");
    await expect(page.locator("input:not([type=file])").first()).toHaveValue(name, {
      timeout: 20000,
    });
  });

  test("volunteer can change bio and a skill", async ({ page }) => {
    await loginAs(page, "volunteer");
    await openEditProfile(page);
    await expect(page.locator("input:not([type=file])").first()).toHaveValue(/Maria Silva/, {
      timeout: 20000,
    });
    await page.locator("textarea").first().fill("Updated volunteer bio");
    await page.getByText(/^Ensino$/i).first().evaluate((node) => {
      const target = (node.closest("[tabindex], [role='button']") ||
        node.parentElement ||
        node) as HTMLElement;
      target.click();
    });
    const saved = page.waitForResponse(
      (response) =>
        response.url().includes("profiles_volunteers") && response.request().method() === "PATCH"
    );
    await byTestId(page, "save-profile").click();
    await saved;
  });

  test("organization can edit name and location", async ({ page }) => {
    await loginAs(page, "organization");
    await openEditProfile(page);
    const nameInput = page.locator("input:not([type=file])").first();
    await expect(nameInput).toHaveValue(/Igreja Esperança|\S+/, { timeout: 20000 });
    await nameInput.fill("Igreja Atualizada");
    await fillLocation(page);
    const saved = page.waitForResponse(
      (response) =>
        response.url().includes("profiles_organizations") && response.request().method() === "PATCH"
    );
    await byTestId(page, "save-profile").click();
    await saved;
  });

  test("public profile loads", async ({ page }) => {
    await loginAs(page, "volunteer");
    await page.goto(`/profile/${ORG_ID}`);
    await expect(page.getByText("Igreja Esperança").first()).toBeVisible({ timeout: 20000 });
  });

  test("stats section is visible on my profile", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity();
    store.seedApplication({ status: "approved" });
    await loginAs(page, "volunteer", { store });
    await openMyProfile(page);
    await expect(page.getByText(/Your Activity|Stats|Estatísticas|Applications Sent/i).first()).toBeVisible({
      timeout: 20000,
    });
  });

  test("help modal opens", async ({ page }) => {
    await loginAs(page, "volunteer");
    await openMyProfile(page);
    await expect(byTestId(page, "profile-help").locator("visible=true")).toBeVisible({
      timeout: 20000,
    });
    await byTestId(page, "profile-help").locator("visible=true").click();
    await expect(page.getByText(/Ajuda|Help/i).first()).toBeVisible({ timeout: 15000 });
  });

  test("volunteer public profile loads", async ({ page }) => {
    await loginAs(page, "organization");
    await page.goto(`/profile/${VOLUNTEER_ID}`);
    await expect(page.getByText("Maria Silva").first()).toBeVisible({ timeout: 20000 });
  });

  test("volunteer can pick a profile photo and the stub stores the upload", async ({ page }) => {
    await loginAs(page, "volunteer");
    await openEditProfile(page);
    await expect(byTestId(page, "profile-photo")).toBeVisible({ timeout: 20000 });
    await byTestId(page, "profile-photo").click();
    await page.getByText(/From Gallery|Da galeria|Desde la galería/i).click();

    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
      "base64"
    );
    const uploaded = page.waitForResponse(
      (response) => response.url().includes("/storage/v1/") && response.request().method() !== "OPTIONS"
    );
    await page.locator('input[type="file"]').first().setInputFiles({
      name: "e2e-photo.png",
      mimeType: "image/png",
      buffer: png,
    });
    await uploaded;
  });

  test("unverified organization can submit a verification code", async ({ page }) => {
    acceptDialogs(page);
    const store = createE2EStore();
    store.profilesOrganizations[0].is_verified = false;
    await loginAs(page, "organization", { store });
    await openMyProfile(page);
    await expect(byTestId(page, "profile-verify").locator("visible=true")).toBeVisible({
      timeout: 20000,
    });
    await byTestId(page, "profile-verify").locator("visible=true").click();
    await expect(page.getByText(/Verification Code|Código/i).first()).toBeVisible({ timeout: 15000 });
    await page.locator("input:not([type=hidden])").last().fill("000000");
    const verified = page.waitForResponse((response) => response.url().includes("verify_user_with_code"));
    await page.getByText(/^Send$|^Enviar$/i).click();
    await verified;
    expect(store.profilesOrganizations[0].is_verified).toBe(true);
  });

  test("visitor tapping Conversar on a public profile sees auth-gate", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity({ title: "Community Lunch" });
    await stubApi(page, { store });
    await page.goto("/");
    await waitForApp(page);
    await byTestId(page, "welcome-visitor").click();
    await page.goto(`/profile/${ORG_ID}`);
    await expect(page.getByText("Igreja Esperança").first()).toBeVisible({ timeout: 20000 });
    await page.getByText(/Conversar|Chat|Message/i).first().click();
    await expect(byTestId(page, "auth-gate-login")).toBeVisible({ timeout: 15000 });
  });

  test("volunteer Conversar on an org profile opens the shared chat", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity({ title: "Community Lunch" });
    const application = store.seedApplication({ status: "approved" });
    await loginAs(page, "volunteer", { store });
    await page.goto(`/profile/${ORG_ID}`);
    await expect(page.getByText("Igreja Esperança").first()).toBeVisible({ timeout: 20000 });
    await page.getByText(/Conversar|Chat|Message/i).first().click();
    await expect(page).toHaveURL(new RegExp(`/applications/${application.id}`), { timeout: 20000 });
  });

  test("help nearby missions goes to explore", async ({ page }) => {
    await loginAs(page, "volunteer");
    await openMyProfile(page);
    await byTestId(page, "profile-help").locator("visible=true").click();
    await expect(page.getByText(/Ver oportunidades perto/i)).toBeVisible({ timeout: 15000 });
    await page.getByText(/Ver oportunidades perto/i).click();
    await expect(page.getByRole("button", { name: /Events|Eventos|Explore|Explorar/i })).toBeVisible({
      timeout: 20000,
    });
  });

  test("help support opens WhatsApp or shows the missing-number dialog", async ({ page }) => {
    await page.addInitScript(() => {
      (window as unknown as { __e2eOpened: string[] }).__e2eOpened = [];
      window.open = (url?: string | URL) => {
        (window as unknown as { __e2eOpened: string[] }).__e2eOpened.push(String(url));
        return null;
      };
    });
    const dialogs: string[] = [];
    page.on("dialog", (dialog) => {
      dialogs.push(dialog.message());
      dialog.accept();
    });

    await loginAs(page, "volunteer");
    await openMyProfile(page);
    await byTestId(page, "profile-help").locator("visible=true").click();
    await page.getByText(/Falar com suporte/i).click();
    const opened = await page.evaluate(
      () => (window as unknown as { __e2eOpened?: string[] }).__e2eOpened || []
    );
    expect(opened[0] || dialogs[0]).toBeTruthy();
  });

  test("unknown public profile shows placeholder copy", async ({ page }) => {
    await loginAs(page, "volunteer");
    await page.goto("/profile/not-a-real-user");
    await expect(
      page.getByText(/User|Profile Not Found|doesn't exist|não está disponível/i).first()
    ).toBeVisible({ timeout: 20000 });
  });

  test("organization public profile shows missions and view all", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity({ title: "Mission One" });
    store.seedOpportunity({ title: "Mission Two" });
    store.seedOpportunity({ title: "Mission Three" });
    store.seedOpportunity({ title: "Mission Four" });
    await loginAs(page, "volunteer", { store });
    await page.goto(`/profile/${ORG_ID}`);
    await expect(page.getByText("Mission One").first()).toBeVisible({ timeout: 20000 });
    await expect(byTestId(page, "profile-view-all-opportunities")).toBeVisible();
    await page.getByText("Mission One").first().click();
    await expect(page).toHaveURL(/\/opportunity\//, { timeout: 20000 });
    await page.goBack();
    await expect(byTestId(page, "profile-view-all-opportunities")).toBeVisible({ timeout: 20000 });
    await byTestId(page, "profile-view-all-opportunities").click();
    await expect(page.getByRole("button", { name: /Events|Eventos|Explore|Explorar/i })).toBeVisible({
      timeout: 20000,
    });
  });

  test("organization help can create an opportunity and open verify", async ({ page }) => {
    const store = createE2EStore();
    store.profilesOrganizations[0].is_verified = false;
    await loginAs(page, "organization", { store });
    await openMyProfile(page);
    await byTestId(page, "profile-help").locator("visible=true").click();
    await expect(page.getByText(/Criar oportunidade/i)).toBeVisible({ timeout: 15000 });
    await page.getByText(/Criar oportunidade/i).click();
    await expect(
      page.getByText(/Basic Information|Información básica|Informações básicas/i)
    ).toBeVisible({ timeout: 20000 });

    await byTestId(page, "back").locator("visible=true").first().evaluate((node) =>
      (node as HTMLElement).click()
    );
    await openMyProfile(page);
    await byTestId(page, "profile-help").locator("visible=true").click();
    await page.getByText(/Verificar conta/i).click();
    await expect(byTestId(page, "profile-verify").locator("visible=true")).toBeVisible({
      timeout: 20000,
    });
  });
});
