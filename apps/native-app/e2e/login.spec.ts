import { test, expect } from "@playwright/test";
import { byTestId, openMyProfile, waitForApp } from "./helpers/app";
import { users } from "./helpers/env";
import { loginAs, stubApi } from "./helpers/auth";
import { createE2EStore } from "./helpers/stub";

const fillEmailAndSendCode = async (page: import("@playwright/test").Page, email: string) => {
  await page.goto("/");
  await waitForApp(page);
  await byTestId(page, "welcome-email").click();
  await expect(page.getByText(/Log In|Iniciar sesión|Entrar/i).first()).toBeVisible();
  await byTestId(page, "login-email").click();

  const emailInput = page.getByPlaceholder("example@email.com");
  await emailInput.click();
  await emailInput.fill(email);
  await emailInput.blur();
  await byTestId(page, "send-otp").click();
  await expect(byTestId(page, "verify-otp")).toBeVisible();
};

test.describe("Login", () => {
  test("shows welcome and can continue as visitor", async ({ page }) => {
    await stubApi(page);
    await page.goto("/");
    await waitForApp(page);
    await expect(
      page.getByText(/Welcome to Go&Gospel|Bienvenido a Go&Gospel|Bem-vindo ao Go&Gospel/i)
    ).toBeVisible({ timeout: 30000 });

    await byTestId(page, "welcome-visitor").click();
    await expect(page).not.toHaveURL(/onboarding\/welcome/);
  });

  test("welcome email path opens the OTP form", async ({ page }) => {
    await stubApi(page);
    await page.goto("/");
    await waitForApp(page);
    await byTestId(page, "welcome-email").click();

    await expect(page.getByText(/Log In|Iniciar sesión|Entrar/i).first()).toBeVisible();
    await byTestId(page, "login-email").click();

    await expect(page.getByPlaceholder("example@email.com")).toBeVisible();
    await expect(byTestId(page, "send-otp")).toBeVisible();
  });

  test("sending a code moves to the verification step", async ({ page }) => {
    await stubApi(page);
    await fillEmailAndSendCode(page, users.volunteer.email);
    await expect(page.getByText(/Code sent to|Código enviado|enviado/i)).toBeVisible();
  });

  test("verifying OTP 000000 as a seeded volunteer reaches home", async ({ page }) => {
    await stubApi(page);
    await fillEmailAndSendCode(page, users.volunteer.email);
    await byTestId(page, "otp-code").fill("000000");
    await byTestId(page, "verify-otp").click();
    await expect(page.getByText(/Events|Eventos|Explore|Explorar|Applications|Candidaturas|Hello,/i).first()).toBeVisible({
      timeout: 30000,
    });
    await expect(page).not.toHaveURL(/onboarding\/auth/);
  });

  test("verifying OTP 000000 as a new email reaches profile type", async ({ page }) => {
    await stubApi(page);
    await fillEmailAndSendCode(page, `e2e.new.${Date.now()}@example.com`);
    await byTestId(page, "otp-code").fill("000000");
    await byTestId(page, "verify-otp").click();
    await expect(
      page.getByText(/How do you want to participate|Como você quer participar|Cómo quieres participar/i)
    ).toBeVisible({ timeout: 30000 });
  });

  test("invalid OTP stays on the code step", async ({ page }) => {
    await stubApi(page);
    await fillEmailAndSendCode(page, users.volunteer.email);
    await byTestId(page, "otp-code").fill("111111");
    await byTestId(page, "verify-otp").click();
    await expect(page.getByText(/invalid|expired|Token|erro|error/i).first()).toBeVisible();
    await expect(byTestId(page, "verify-otp")).toBeVisible();
  });

  test("Google button is visible and can be pressed", async ({ page }) => {
    await stubApi(page);
    await page.goto("/onboarding/auth/login");
    await waitForApp(page);
    await expect(page.getByText("Sign in with Google")).toBeVisible();
    await page.getByText("Sign in with Google").click();
    await expect(page.getByText("Sign in with Google")).toBeVisible();
    await expect(page).toHaveURL(/onboarding\/auth\/login/);
  });

  test("signup form submits and moves to profile type", async ({ page }) => {
    await stubApi(page);
    await page.goto("/onboarding/auth/signup");
    await waitForApp(page);

    const inputs = page.locator("input:not([type=hidden])");
    await inputs.nth(0).fill(`e2e.signup.${Date.now()}@example.com`);
    await inputs.nth(1).fill("Password123");
    await inputs.nth(2).fill("Password123");
    await page.getByText(/^Continue$|^Continuar$|^Next$/i).click();

    await expect(
      page.getByText(/How do you want to participate|Como você quer participar|Cómo quieres participar/i)
    ).toBeVisible({ timeout: 30000 });
  });

  test("reset password submits from the direct URL", async ({ page }) => {
    page.on("dialog", (dialog) => dialog.accept());
    await stubApi(page);
    await page.goto("/onboarding/auth/reset-password");
    await waitForApp(page);

    await page.locator("input:not([type=hidden])").first().fill(users.volunteer.email);
    await page.getByText(/^Continue$|^Continuar$|^Next$/i).click();
    await expect(page).toHaveURL(/onboarding\/auth\/login/, { timeout: 20000 });
  });

  test("logout from my-profile returns to welcome", async ({ page }) => {
    await loginAs(page, "volunteer");
    await openMyProfile(page);
    await byTestId(page, "profile-logout").locator("visible=true").click();
    await expect(
      page.getByText(/Welcome to Go&Gospel|Bienvenido a Go&Gospel|Bem-vindo ao Go&Gospel|continue as visitor|continuar como/i).first()
    ).toBeVisible({ timeout: 20000 });
  });

  test("visitor hitting applications sees auth-gate then lands there after OTP", async ({ page }) => {
    const store = createE2EStore();
    await stubApi(page, { store });
    await page.goto("/applications");
    await waitForApp(page);
    await expect(byTestId(page, "auth-gate-login")).toBeVisible({ timeout: 20000 });
    await byTestId(page, "auth-gate-login").click();
    await byTestId(page, "login-email").click();

    const emailInput = page.getByPlaceholder("example@email.com");
    await emailInput.fill(users.volunteer.email);
    await emailInput.blur();
    await byTestId(page, "send-otp").click();
    await byTestId(page, "otp-code").fill("000000");
    await byTestId(page, "verify-otp").click();

    await expect(page).toHaveURL(/applications/, { timeout: 30000 });
  });

  test("visitor hitting creation sees auth-gate then is signed in after OTP", async ({ page }) => {
    const store = createE2EStore();
    await stubApi(page, { store });
    await page.goto("/opportunity/creation");
    await waitForApp(page);
    await expect(byTestId(page, "auth-gate-login")).toBeVisible({ timeout: 20000 });
    await byTestId(page, "auth-gate-login").click();
    await byTestId(page, "login-email").click();

    const emailInput = page.getByPlaceholder("example@email.com");
    await emailInput.fill(users.volunteer.email);
    await emailInput.blur();
    await byTestId(page, "send-otp").click();
    await byTestId(page, "otp-code").fill("000000");
    await byTestId(page, "verify-otp").click();

    await expect(page.getByText(/Events|Eventos|Explore|Explorar|Applications|Candidaturas|Hello,/i).first()).toBeVisible({
      timeout: 30000,
    });
    await expect(page).not.toHaveURL(/onboarding\/auth|onboarding\/welcome/);
  });

  test("visitor auth-gate signup opens the register form", async ({ page }) => {
    await stubApi(page);
    await page.goto("/applications");
    await waitForApp(page);
    await expect(byTestId(page, "auth-gate-signup")).toBeVisible({ timeout: 20000 });
    await byTestId(page, "auth-gate-signup").click();
    await expect(page).toHaveURL(/onboarding\/auth\/signup/, { timeout: 20000 });
    await expect(page.getByText(/^Password$|^Senha$/i).first()).toBeVisible();
    await expect(page.getByText(/Confirm Password|Confirmar/i).first()).toBeVisible();
  });

  test("session already present skips welcome", async ({ page }) => {
    await loginAs(page, "volunteer");
    await page.goto("/onboarding/welcome");
    await expect(page).not.toHaveURL(/onboarding\/welcome/, { timeout: 20000 });
    await expect(page.getByText(/Events|Eventos|Explore|Explorar|Hello,/i).first()).toBeVisible();
  });

  test("resend code shows the success banner again", async ({ page }) => {
    await stubApi(page);
    await fillEmailAndSendCode(page, users.volunteer.email);
    await expect(page.getByText(/Code sent successfully|Código enviado com sucesso/i)).toBeVisible({
      timeout: 15000,
    });
    await byTestId(page, "otp-resend").click();
    await expect(page.getByText(/Code sent successfully|Código enviado com sucesso/i)).toBeVisible({
      timeout: 15000,
    });
    await expect(byTestId(page, "verify-otp")).toBeVisible();
  });

  test("change email returns to the email step", async ({ page }) => {
    await stubApi(page);
    await fillEmailAndSendCode(page, users.volunteer.email);
    await byTestId(page, "otp-change-email").click();
    await expect(byTestId(page, "send-otp")).toBeVisible({ timeout: 15000 });
    await expect(byTestId(page, "verify-otp")).toHaveCount(0);
  });

  test("signup validation keeps invalid or mismatched fields on the form", async ({ page }) => {
    await stubApi(page);
    await page.goto("/onboarding/auth/signup");
    await waitForApp(page);

    const inputs = page.locator("input:not([type=hidden])");
    await inputs.nth(0).fill("not-an-email");
    await inputs.nth(1).fill("Password123");
    await inputs.nth(2).fill("Password123");
    await byTestId(page, "signup-submit").click();
    await expect(page).toHaveURL(/onboarding\/auth\/signup/);
    await expect(
      page.getByText(/How do you want to participate|Como você quer participar/i)
    ).toHaveCount(0);

    await inputs.nth(0).fill(`e2e.signup.${Date.now()}@example.com`);
    await inputs.nth(1).fill("Password123");
    await inputs.nth(2).fill("Different456");
    await byTestId(page, "signup-submit").click();
    await expect(page.getByText(/Passwords don't match|não coincidem|no coinciden/i)).toBeVisible({
      timeout: 15000,
    });
    await expect(page).toHaveURL(/onboarding\/auth\/signup/);
  });

  test("welcome shows Terms and Privacy Policy", async ({ page }) => {
    await stubApi(page);
    await page.goto("/");
    await waitForApp(page);
    await expect(page.getByText(/^Terms$|^Termos$/i)).toBeVisible({ timeout: 20000 });
    await expect(page.getByText(/Privacy Policy|Política de Privacidade/i)).toBeVisible();
  });
});
