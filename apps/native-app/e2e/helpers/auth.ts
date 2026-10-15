import { expect, Page } from "@playwright/test";
import { storageKey } from "./env";
import { createE2EStore, createSession, E2EStore, installApiStub, StubRole } from "./stub";

export type SeedRole = "volunteer" | "organization";
export type { E2EStore };
export { createE2EStore };

type BrowserSession = ReturnType<typeof createSession>;

type LoginOptions = {
  store?: E2EStore;
};

export const persistSession = async (page: Page, session: BrowserSession) => {
  const key = storageKey();
  await page.addInitScript(
    ({ key, value }) => {
      window.localStorage.setItem(key, JSON.stringify(value));
    },
    { key, value: session }
  );
};

const openWithSession = async (page: Page, session: BrowserSession) => {
  await persistSession(page, session);
  await page.goto("/");
  await page.evaluate(
    ({ key, value }) => {
      window.localStorage.setItem(key, JSON.stringify(value));
    },
    { key: storageKey(), value: session }
  );
  await page.reload();
  await page.waitForLoadState("domcontentloaded");
};

export const loginAs = async (page: Page, role: SeedRole, options: LoginOptions = {}) => {
  const store = options.store ?? createE2EStore();
  const session = await installApiStub(page, role, { store });
  await openWithSession(page, session);
  if (role === "organization") {
    await expect(page.getByRole("button", { name: /Candidates|Candidatos/i })).toBeVisible({
      timeout: 30000,
    });
  } else {
    await expect(page.getByRole("button", { name: /Applications|Candidaturas/i })).toBeVisible({
      timeout: 30000,
    });
  }
};

export const clearSession = async (page: Page) => {
  await page.evaluate((key) => window.localStorage.removeItem(key), storageKey());
};

export const stubApi = async (page: Page, options: LoginOptions = {}) => {
  const store = options.store ?? createE2EStore();
  await installApiStub(page, "new" satisfies StubRole, { store });
  return store;
};

export const loginAsNewUser = async (page: Page, options: LoginOptions = {}) => {
  const store = options.store ?? createE2EStore();
  const session = await installApiStub(page, "new" satisfies StubRole, { store });
  await openWithSession(page, session);
  await expect(
    page.getByText(/How do you want to participate|Como você quer participar|Cómo quieres participar/i)
  ).toBeVisible({ timeout: 30000 });
  return session;
};
