import { test, expect } from "@playwright/test";
import { loginAs } from "./helpers/auth";
import { fillLocation, pickFirstSkill, waitForApp } from "./helpers/app";

test.describe("Opportunity creation", () => {
  test("organization can create and publish a mission", async ({ page }) => {
    await loginAs(page, "organization");
    await waitForApp(page);

    await page.getByRole("button", { name: /Create Opportunity|Criar oportunidade/i }).click();
    await expect(
      page.getByText(/Basic Information|Información básica|Informações básicas/i)
    ).toBeVisible({ timeout: 20000 });

    const title = `E2E mission ${Date.now()}`;
    await page.locator("input").first().fill(title);
    await pickFirstSkill(page);
    await page.locator('[data-testid="opportunity-next"]').nth(0).click({ force: true });

    await expect(page.getByText(/2 of 3|2 de 3/i)).toBeVisible({ timeout: 15000 });
    await fillLocation(page);
    const locationNext = page.locator('[data-testid="opportunity-next"]').nth(1);
    await locationNext.evaluate((node) => (node as HTMLElement).click());

    await expect(page.getByText(/3 of 3|3 de 3/i)).toBeVisible({ timeout: 15000 });
    await page.getByPlaceholder(/food preparation|We need volunteers/i).fill("E2E created mission to serve nearby.");
    const published = page.waitForResponse(
      (response) => response.url().includes("/opportunities") && response.request().method() === "POST"
    );
    await page.getByTestId("opportunity-publish").evaluate((node) => (node as HTMLElement).click());
    await published;

    await expect(page).not.toHaveURL(/opportunity\/creation/, { timeout: 20000 });
  });
});
