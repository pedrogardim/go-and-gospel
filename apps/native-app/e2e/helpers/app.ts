import { Page, expect } from "@playwright/test";

export const byTestId = (page: Page, id: string) => page.getByTestId(id);

export const visibleTestId = (page: Page, id: string) =>
  page.locator(`[data-testid="${id}"]`).locator("visible=true").first();

export const waitForApp = async (page: Page) => {
  await page.waitForLoadState("domcontentloaded");
  await expect(page.locator("body")).not.toBeEmpty();
};

export const fillLocation = async (page: Page, query = "Sao Paulo") => {
  const input = page.getByPlaceholder(
    /city or address|select a location|sua cidade|ubicación|organization address|Type your/i
  );
  await input.click({ force: true });
  await input.fill(query);
  const suggestion = page.getByText("São Paulo, Brazil").last();
  await expect(suggestion).toBeVisible({ timeout: 15000 });
  await suggestion.evaluate((node) => {
    const target = node.closest("[tabindex], [role='button']") || node;
    target.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
  });
  await expect(input).toHaveValue("São Paulo, Brazil", { timeout: 10000 });
};

export const pickFirstSkill = async (page: Page) => {
  const skill = page
    .getByText(/^Evangelismo$|^Ensino$|^Música$|^Tecnologia$|^Music$|^Evangelism$|^Teaching$/i)
    .first();
  await expect(skill).toBeVisible({ timeout: 15000 });
  await skill.evaluate((node) => {
    const target = (node.closest("[tabindex], [role='button']") ||
      node.parentElement ||
      node) as HTMLElement;
    target.click();
  });
};

export const acceptDialogs = (page: Page) => {
  page.on("dialog", (dialog) => dialog.accept());
};

export const openEditProfile = async (page: Page) => {
  await page.getByRole("button", { name: /^Profile$/i }).nth(1).click();
  await expect(page.getByText(/Edit Profile|Editar perfil|Editar Profile/i)).toBeVisible({
    timeout: 20000,
  });
};

export const openMyProfile = async (page: Page) => {
  await page.getByRole("button", { name: /^Profile$/i }).first().click();
  await expect(byTestId(page, "profile-edit").locator("visible=true")).toBeVisible({ timeout: 20000 });
};

export const openApplications = async (page: Page) => {
  await page.getByRole("button", { name: /Applications|Candidaturas|Candidates|Candidatos/i }).click();
  await expect(page.getByTestId("applications-tab-pending")).toBeVisible({ timeout: 20000 });
};

export const clickStepper = async (page: Page, testId: string, index = 0) => {
  await page
    .locator(`[data-testid="${testId}"]`)
    .nth(index)
    .evaluate((node) => (node as HTMLElement).click());
};
