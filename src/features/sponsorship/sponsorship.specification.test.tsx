import { clearMocks, mockIPC } from "@tauri-apps/api/mocks";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import App from "@/App";

const VERSION = "0.0.0-TEST";

const SETTINGS = 1;

function mockBackend() {
  const openedUrls: unknown[] = [];

  mockIPC(
    (command, payload) => {
      if (command === "plugin:opener|open_url") {
        openedUrls.push((payload as { url: unknown }).url);
        return null;
      }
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

  return openedUrls;
}

afterEach(async () => {
  await cleanup();
  clearMocks();
});

test("should open GitHub Sponsors in the browser", async () => {
  // Arrange
  const openedUrls = mockBackend();
  await render(<App />);

  // Act
  await page.getByRole("button", { name: "Support development" }).click();
  await page.getByRole("menuitem", { name: "GitHub Sponsors" }).click();

  // Assert
  await expect.poll(() => openedUrls).toEqual(["https://github.com/sponsors/yuyuyuyuyu-dev"]);
});

test("should open Buy Me a Coffee in the browser", async () => {
  // Arrange
  const openedUrls = mockBackend();
  await render(<App />);

  // Act
  await page.getByRole("button", { name: "Support development" }).click();
  await page.getByRole("menuitem", { name: "Buy Me a Coffee" }).click();

  // Assert
  await expect.poll(() => openedUrls).toEqual(["https://buymeacoffee.com/yuyuyuyuyu_dev"]);
});
