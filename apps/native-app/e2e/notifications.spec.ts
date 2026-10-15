import { test, expect } from "@playwright/test";
import { loginAs } from "./helpers/auth";
import { byTestId } from "./helpers/app";
import { createE2EStore } from "./helpers/stub";

test.describe("Notifications", () => {
  test("header opens the notifications screen", async ({ page }) => {
    const store = createE2EStore();
    store.seedOpportunity();
    store.seedApplication({ status: "pending" });
    store.seedNotification({ read_at: null });
    await loginAs(page, "volunteer", { store });
    await byTestId(page, "notifications-open").locator("visible=true").first().click();
    await expect(page).toHaveURL(/notifications/, { timeout: 20000 });
    await expect(byTestId(page, "notification-row").first()).toBeVisible();
  });

  test("seeded unread rows open, mark all, and row navigates to the application", async ({
    page,
  }) => {
    const store = createE2EStore();
    store.seedOpportunity({ title: "Community Lunch" });
    const application = store.seedApplication({ status: "pending" });
    store.seedNotification({
      type: "application_approved",
      application_id: application.id,
      read_at: null,
    });
    store.seedNotification({
      type: "application_received",
      application_id: application.id,
      read_at: null,
    });

    await loginAs(page, "volunteer", { store });
    await page.goto("/notifications");
    await expect(byTestId(page, "notification-row").first()).toBeVisible({ timeout: 20000 });
    const unreadBg = await byTestId(page, "notification-row")
      .first()
      .evaluate((node) => getComputedStyle(node).backgroundColor);
    expect(unreadBg).toMatch(/239,\s*246,\s*255|rgb\(239/);
    await expect(byTestId(page, "notifications-mark-all")).toBeVisible();
    await byTestId(page, "notifications-mark-all").click();
    await expect(byTestId(page, "notifications-mark-all")).toHaveCount(0);

    store.notifications[0].read_at = null;
    await page.reload();
    await expect(byTestId(page, "notification-row").first()).toBeVisible();
    await byTestId(page, "notification-row").first().click();
    await expect(page).toHaveURL(new RegExp(`/applications/${application.id}`), { timeout: 20000 });
  });

  test("tapping a row without an application marks that notification read", async ({ page }) => {
    const store = createE2EStore();
    store.seedNotification({ type: "application_approved", read_at: null });
    store.seedNotification({
      type: "application_received",
      application_id: null,
      read_at: null,
    });
    await loginAs(page, "volunteer", { store });
    await page.goto("/notifications");
    await expect(byTestId(page, "notification-row").first()).toBeVisible({ timeout: 20000 });
    const markedRead = page.waitForResponse(
      (response) =>
        response.url().includes("/notifications") && response.request().method() === "PATCH"
    );
    await byTestId(page, "notification-row").first().click();
    await markedRead;
    expect(store.notifications.some((row) => row.read_at)).toBeTruthy();
    expect(store.notifications.filter((row) => !row.read_at)).toHaveLength(1);
    await expect(byTestId(page, "notifications-mark-all")).toBeVisible();
  });

  test("empty state shows when there are no notifications", async ({ page }) => {
    await loginAs(page, "volunteer");
    await page.goto("/notifications");
    await expect(byTestId(page, "notification-row")).toHaveCount(0);
    await expect(page.getByText(/No notifications|Nenhuma notifica|nothing here|ainda/i).first()).toBeVisible({
      timeout: 20000,
    });
  });
});
