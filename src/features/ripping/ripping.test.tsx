import { clearMocks, mockIPC } from "@tauri-apps/api/mocks";
import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import type { SecureReading } from "@/bindings";
import { Ripper } from "./Ripper";
import "@/index.css";

const DRIVE = "/dev/disk4";
const FOLDER = "/Users/someone/Music";
const DRIVE_NAME = "MARINA BLUE  CD-RW MB-1";
const SETTINGS = 1;

function mockBackend({ saved = {} }: { saved?: Record<string, unknown> }) {
  const stored = new Map(Object.entries(saved));
  const readingsAskedFor: (SecureReading | null)[] = [];

  mockIPC(
    (command, payload) => {
      if (command === "drives") {
        return [DRIVE];
      }
      if (command === "drive_name") {
        return DRIVE_NAME;
      }
      if (command === "plugin:store|load") {
        return SETTINGS;
      }
      if (command === "plugin:store|get") {
        const { key } = payload as { key: string };

        return [stored.get(key) ?? null, stored.has(key)];
      }
      if (command === "plugin:store|set") {
        const { key, value } = payload as { key: string; value: unknown };

        stored.set(key, value);

        return null;
      }
      if (command === "plugin:store|save") {
        return null;
      }
      if (command === "tracks") {
        return [{ number: 1, sectors: 7500 }];
      }
      if (command === "plugin:dialog|open") {
        return FOLDER;
      }
      if (command === "already_there") {
        return [];
      }
      if (command === "rip_track") {
        const { secureReading } = payload as { secureReading: SecureReading | null };

        readingsAskedFor.push(secureReading);

        return { file: `${FOLDER}/01.flac`, checksums: { v1: 0, v2: 0 } };
      }
      if (command === "plugin:notification|is_permission_granted") {
        return true;
      }
      if (command === "plugin:notification|notify") {
        return null;
      }
      throw new Error(`the test did not expect ${command}`);
    },
    { shouldMockEvents: true },
  );

  return { stored, readingsAskedFor };
}

async function ripTheDisc() {
  await page.getByRole("button", { name: "Choose where to save" }).click();
  await expect.element(page.getByText(FOLDER)).toBeVisible();
  await page.getByRole("button", { name: "Start ripping", exact: true }).click();
}

afterEach(async () => {
  await cleanup();
  clearMocks();
});

test("should rip with three matching reads out of ten when nothing has been chosen", async () => {
  // Arrange
  const { readingsAskedFor } = mockBackend({});
  await render(<Ripper />);

  // Act
  await ripTheDisc();

  // Assert
  await expect.poll(() => readingsAskedFor).toEqual([{ agreementsRequired: 3, readsAllowed: 10 }]);
});

test("should rip with the counts that were typed in", async () => {
  // Arrange
  const { readingsAskedFor } = mockBackend({});
  await render(<Ripper />);

  // Act
  await page.getByLabelText("Matching reads needed to save a track").fill("5");
  await page.getByLabelText("Most reads of a track").fill("20");
  await ripTheDisc();

  // Assert
  await expect.poll(() => readingsAskedFor).toEqual([{ agreementsRequired: 5, readsAllowed: 20 }]);
});

test("should save the counts that were typed in", async () => {
  // Arrange
  const { stored } = mockBackend({});
  await render(<Ripper />);

  // Act
  await page.getByLabelText("Matching reads needed to save a track").fill("4");
  await page.getByLabelText("Most reads of a track").fill("16");
  await page.getByLabelText("Matching reads needed to save a track").click();

  // Assert
  await expect.poll(() => stored.get("agreements-required")).toBe(4);
  await expect.poll(() => stored.get("reads-allowed")).toBe(16);
});

test("should rip with the counts saved last time", async () => {
  // Arrange
  const { readingsAskedFor } = mockBackend({
    saved: { "agreements-required": 2, "reads-allowed": 6 },
  });
  await render(<Ripper />);
  await expect.element(page.getByLabelText("Most reads of a track")).toHaveValue(6);

  // Act
  await ripTheDisc();

  // Assert
  await expect.poll(() => readingsAskedFor).toEqual([{ agreementsRequired: 2, readsAllowed: 6 }]);
});

test("should raise the most reads to the matching reads needed when more matches are needed than reads allowed", async () => {
  // Arrange
  mockBackend({});
  await render(<Ripper />);

  // Act
  await page.getByLabelText("Matching reads needed to save a track").fill("12");
  await page.getByLabelText("Most reads of a track").click();

  // Assert
  await expect.element(page.getByLabelText("Most reads of a track")).toHaveValue(12);
});

test("should stop the most reads at the matching reads needed when fewer are typed in", async () => {
  // Arrange
  mockBackend({});
  await render(<Ripper />);

  // Act
  await page.getByLabelText("Most reads of a track").fill("2");
  await page.getByLabelText("Matching reads needed to save a track").click();

  // Assert
  await expect.element(page.getByLabelText("Most reads of a track")).toHaveValue(3);
  await expect.element(page.getByLabelText("Matching reads needed to save a track")).toHaveValue(3);
});

test("should not step the most reads below the matching reads needed", async () => {
  // Arrange
  mockBackend({});
  await render(<Ripper />);
  await page.getByLabelText("Most reads of a track").fill("3");
  await page.getByLabelText("Matching reads needed to save a track").click();
  await expect.element(page.getByLabelText("Most reads of a track")).toHaveValue(3);

  // Act
  await userEvent.keyboard("{Tab}{ArrowDown}");

  // Assert
  await expect.element(page.getByLabelText("Most reads of a track")).toHaveValue(3);
});

test("should need at least two matching reads when fewer are typed in", async () => {
  // Arrange
  const { stored } = mockBackend({});
  await render(<Ripper />);

  // Act
  await page.getByLabelText("Matching reads needed to save a track").fill("1");
  await page.getByLabelText("Most reads of a track").click();

  // Assert
  await expect.element(page.getByLabelText("Matching reads needed to save a track")).toHaveValue(2);
  await expect.poll(() => stored.get("agreements-required")).toBe(2);
});

test("should not step the matching reads needed below two", async () => {
  // Arrange
  mockBackend({ saved: { "agreements-required": 2, "reads-allowed": 10 } });
  await render(<Ripper />);
  await expect.element(page.getByLabelText("Matching reads needed to save a track")).toHaveValue(2);
  await page.getByLabelText("Matching reads needed to save a track").click();

  // Act
  await userEvent.keyboard("{ArrowDown}");

  // Assert
  await expect.element(page.getByLabelText("Matching reads needed to save a track")).toHaveValue(2);
});

test("should rip with two matching reads when a single one was saved last time", async () => {
  // Arrange
  const { readingsAskedFor } = mockBackend({
    saved: { "agreements-required": 1, "reads-allowed": 1 },
  });
  await render(<Ripper />);
  await expect.element(page.getByLabelText("Most reads of a track")).toHaveValue(2);

  // Act
  await ripTheDisc();

  // Assert
  await expect.poll(() => readingsAskedFor).toEqual([{ agreementsRequired: 2, readsAllowed: 2 }]);
});

test("should put back the last count when the field is left with something that is not a whole number", async () => {
  // Arrange
  mockBackend({});
  await render(<Ripper />);

  // Act
  await page.getByLabelText("Most reads of a track").fill("");
  await page.getByLabelText("Matching reads needed to save a track").click();

  // Assert
  await expect.element(page.getByLabelText("Most reads of a track")).toHaveValue(10);
});

test("should put both counts back to the defaults when they are reset", async () => {
  // Arrange
  const { stored } = mockBackend({ saved: { "agreements-required": 5, "reads-allowed": 20 } });
  await render(<Ripper />);
  await expect.element(page.getByLabelText("Most reads of a track")).toHaveValue(20);

  // Act
  await page.getByRole("button", { name: "Reset to defaults" }).click();

  // Assert
  await expect.element(page.getByLabelText("Matching reads needed to save a track")).toHaveValue(3);
  await expect.element(page.getByLabelText("Most reads of a track")).toHaveValue(10);
  await expect.poll(() => stored.get("agreements-required")).toBe(3);
  await expect.poll(() => stored.get("reads-allowed")).toBe(10);
});

test("should reset a count that is still being typed in", async () => {
  // Arrange
  const { stored } = mockBackend({});
  await render(<Ripper />);
  await page.getByLabelText("Matching reads needed to save a track").fill("12");

  // Act
  await page.getByRole("button", { name: "Reset to defaults" }).click();

  // Assert
  await expect.element(page.getByLabelText("Matching reads needed to save a track")).toHaveValue(3);
  await expect.element(page.getByLabelText("Most reads of a track")).toHaveValue(10);
  await expect.poll(() => stored.get("agreements-required")).toBe(3);
  await expect.poll(() => stored.get("reads-allowed")).toBe(10);
});

test("should not offer a reset while both counts are the defaults", async () => {
  // Arrange
  mockBackend({});

  // Act
  await render(<Ripper />);

  // Assert
  await expect.element(page.getByRole("button", { name: "Reset to defaults" })).toBeDisabled();
});

test("should rip each track with a single read when secure rip is turned off", async () => {
  // Arrange
  const { readingsAskedFor } = mockBackend({});
  await render(<Ripper />);

  // Act
  await page.getByRole("switch", { name: "Secure rip" }).click();
  await ripTheDisc();

  // Assert
  await expect.poll(() => readingsAskedFor).toEqual([null]);
});

test("should save that secure rip was turned off", async () => {
  // Arrange
  const { stored } = mockBackend({});
  await render(<Ripper />);

  // Act
  await page.getByRole("switch", { name: "Secure rip" }).click();

  // Assert
  await expect.poll(() => stored.get("secure-rip")).toBe(false);
});

test("should rip each track with a single read when secure rip was turned off last time", async () => {
  // Arrange
  const { readingsAskedFor } = mockBackend({ saved: { "secure-rip": false } });
  await render(<Ripper />);
  await expect.element(page.getByRole("switch", { name: "Secure rip" })).not.toBeChecked();

  // Act
  await ripTheDisc();

  // Assert
  await expect.poll(() => readingsAskedFor).toEqual([null]);
});

test("should hide the counts while secure rip is off", async () => {
  // Arrange
  mockBackend({});
  await render(<Ripper />);

  // Act
  await page.getByRole("switch", { name: "Secure rip" }).click();

  // Assert
  await expect.element(page.getByLabelText("Most reads of a track")).not.toBeInTheDocument();
});

test("should not show the explanation of secure rip until it is asked for", async () => {
  // Arrange
  mockBackend({});

  // Act
  await render(<Ripper />);

  // Assert
  await expect.element(page.getByRole("switch", { name: "Secure rip" })).toBeVisible();
  await expect.element(page.getByText(/reads each track several times/)).not.toBeInTheDocument();
});

test("should explain secure rip while the pointer is over its information icon", async () => {
  // Arrange
  mockBackend({});
  await render(<Ripper />);

  // Act
  await page.getByRole("button", { name: "About secure rip" }).hover();

  // Assert
  await expect.element(page.getByText(/reads each track several times/)).toBeVisible();
});
