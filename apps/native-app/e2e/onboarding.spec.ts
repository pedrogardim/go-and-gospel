import { test, expect } from "@playwright/test";
import { loginAs, loginAsNewUser } from "./helpers/auth";
import { acceptDialogs, byTestId, fillLocation, pickFirstSkill, visibleTestId, waitForApp } from "./helpers/app";

test.describe("Onboarding", () => {
  test("profile type screen offers volunteer and organization", async ({ page }) => {
    await page.goto("/onboarding/profile-type");
    await waitForApp(page);
    await expect(
      page.getByText(/How do you want to participate|Como você quer participar|Cómo quieres participar/i)
    ).toBeVisible({ timeout: 20000 });
    await expect(byTestId(page, "profile-type-volunteer")).toBeVisible();
    await expect(byTestId(page, "profile-type-organization")).toBeVisible();

    await byTestId(page, "profile-type-volunteer").click();
    await expect(page.getByText(/What can you do|O que você pode|Qué puedes/i)).toBeVisible();
  });

  test("new user picks volunteer, skills, and finishes", async ({ page }) => {
    await loginAsNewUser(page);
    await waitForApp(page);

    await expect(
      page.getByText(/How do you want to participate|Como você quer participar|Cómo quieres participar/i)
    ).toBeVisible({ timeout: 30000 });

    await byTestId(page, "profile-type-volunteer").click();
    await pickFirstSkill(page);
    await fillLocation(page);
    await visibleTestId(page, "onboarding-continue").click({ force: true });
    await expect(visibleTestId(page, "onboarding-skip")).toBeVisible({ timeout: 15000 });
    await visibleTestId(page, "onboarding-skip").click({ force: true });

    await expect(page).not.toHaveURL(/onboarding/, { timeout: 20000 });
  });

  test("new user finishes organization onboarding", async ({ page }) => {
    acceptDialogs(page);
    await loginAsNewUser(page);
    await byTestId(page, "profile-type-organization").click();
    await expect(page.getByText(/Tell us about your organization|sobre sua organização|tu organización/i)).toBeVisible({
      timeout: 20000,
    });

    await page.locator("input:not([type=hidden])").first().fill("Igreja E2E");
    await page.getByText(/^Igreja$/i).click();
    await fillLocation(page);
    await visibleTestId(page, "onboarding-continue").click({ force: true });
    await expect(visibleTestId(page, "onboarding-skip")).toBeVisible({ timeout: 15000 });
    await visibleTestId(page, "onboarding-skip").click({ force: true });
    await expect(page).not.toHaveURL(/onboarding/, { timeout: 20000 });
  });

  test("volunteer continue stays on step without skill or location", async ({ page }) => {
    await loginAsNewUser(page);
    await byTestId(page, "profile-type-volunteer").click();
    await expect(visibleTestId(page, "onboarding-continue")).toBeVisible({ timeout: 15000 });
    await visibleTestId(page, "onboarding-continue").click({ force: true });
    await expect(page.getByText(/What can you do|O que você pode|Qué puedes/i)).toBeVisible();
    await expect(page.getByText(/1 of 2|1 de 2/i)).toBeVisible();
  });

  test("permissions finish completes onboarding when geolocation is granted", async ({ page }) => {
    acceptDialogs(page);
    await loginAsNewUser(page);
    await byTestId(page, "profile-type-volunteer").click();
    await pickFirstSkill(page);
    await fillLocation(page);
    await visibleTestId(page, "onboarding-continue").click({ force: true });
    await expect(visibleTestId(page, "onboarding-finish")).toBeVisible({ timeout: 15000 });
    await expect(
      page.getByText(/Real-Time Alerts|Notifications|Notifica/i).first()
    ).toBeVisible();
    await visibleTestId(page, "onboarding-finish").click({ force: true });
    await expect(page).not.toHaveURL(/onboarding/, { timeout: 20000 });
  });

  test("seeded volunteer never sees profile-type", async ({ page }) => {
    await loginAs(page, "volunteer");
    await expect(page).not.toHaveURL(/profile-type/);
    await expect(
      page.getByText(/How do you want to participate|Como você quer participar/i)
    ).toHaveCount(0);
  });
});
