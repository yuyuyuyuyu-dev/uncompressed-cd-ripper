import { clearMocks, mockIPC } from "@tauri-apps/api/mocks";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import App from "@/App";

const VERSION = "0.0.0-TEST";

const SETTINGS = 1;

const SUPPORT_SENTENCE = "If this app helps you, you can support the developer.";

const SUPPORT_MENU = "Support development";

function mockBackend() {
  mockIPC(
    (command) => {
      if (command === "plugin:app|version") {
        return VERSION;
      }
      if (command === "plugin:updater|check") {
        return null;
      }
      if (command === "drives") {
        return [];
      }
      if (command === "plugin:store|load") {
        return SETTINGS;
      }
      if (command === "plugin:store|get") {
        return [null, false];
      }
      throw new Error(`the test did not expect ${command}`);
    },
    { shouldMockEvents: true },
  );
}

afterEach(async () => {
  await cleanup();
  clearMocks();
});

test("should place the licenses button beside the support menu in the footer", async () => {
  // Arrange
  mockBackend();

  // Act
  await render(<App />);

  // Assert
  const footer = page.getByRole("contentinfo");
  await expect.element(footer.getByRole("button", { name: "Licenses" })).toBeVisible();
  await expect.element(footer.getByRole("button", { name: SUPPORT_MENU })).toBeVisible();
});

test("should list the links under the support sentence in the menu", async () => {
  // Arrange
  mockBackend();
  await render(<App />);

  // Act
  await page.getByRole("button", { name: SUPPORT_MENU }).click();

  // Assert
  const support = page.getByRole("group", { name: SUPPORT_SENTENCE });
  await expect.element(support.getByRole("menuitem", { name: "GitHub Sponsors" })).toBeVisible();
  await expect.element(support.getByRole("menuitem", { name: "Ko-fi" })).toBeVisible();
});

test("should keep the support menu on the licenses screen", async () => {
  // Arrange
  mockBackend();
  await render(<App />);
  await page.getByRole("button", { name: "Licenses" }).click();

  // Act
  await page.getByRole("button", { name: SUPPORT_MENU }).click();

  // Assert
  const support = page.getByRole("group", { name: SUPPORT_SENTENCE });
  await expect.element(support.getByRole("menuitem", { name: "GitHub Sponsors" })).toBeVisible();
  await expect.element(support.getByRole("menuitem", { name: "Ko-fi" })).toBeVisible();
});

test("should tell what each way to support is good for in the menu", async () => {
  // Arrange
  mockBackend();
  await render(<App />);

  // Act
  await page.getByRole("button", { name: SUPPORT_MENU }).click();

  // Assert
  await expect
    .element(page.getByRole("menuitem", { name: "Ko-fi" }))
    .toHaveAccessibleDescription("Easy support, no account needed");
  await expect
    .element(page.getByRole("menuitem", { name: "GitHub Sponsors" }))
    .toHaveAccessibleDescription("Get your icon on the developer's GitHub profile");
});
