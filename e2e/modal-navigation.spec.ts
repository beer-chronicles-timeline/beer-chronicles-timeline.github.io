import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

async function openFirstModal(page: Page) {
  await page.goto("/");
  await expect(page.locator("[data-timeline-ready=true]")).toBeVisible();
  const opener = page.getByRole("link", { name: /Open event:/ }).first();
  await opener.focus();
  await opener.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  return { dialog, opener, originalUrl: page.url() };
}

test("@journey dialog controls follow the current results and distinguish random discovery", async ({ page }) => {
  const { dialog } = await openFirstModal(page);
  const title = dialog.locator("#timeline-modal-title");
  const initial = await title.innerText();
  const previous = dialog.getByRole("button", { name: /Previous/ });
  const next = dialog.getByRole("button", { name: /Next/ });
  await expect(previous).toBeDisabled();
  await next.click();
  await expect(title).not.toHaveText(initial);
  await expect(dialog.getByRole("button", { name: "Close", exact: true })).toBeFocused();
  await previous.click();
  await expect(title).toHaveText(initial);
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await page.getByRole("button", { name: /Surprise Me/ }).click();
  await expect(dialog.getByText(/Random Discovery/)).toBeVisible();
  await expect(next).toHaveCount(0);
});

test("@journey related-entry navigation preserves keyboard focus", async ({ page, browserName }) => {
  const { dialog, opener, originalUrl } = await openFirstModal(page);
  const title = dialog.locator("#timeline-modal-title");
  const originalTitle = await title.innerText();
  const related = dialog.getByRole("heading", { name: "Continue Exploring", exact: true })
    .locator("..").getByRole("button").first();
  const relatedText = await related.innerText();

  await related.focus();
  await related.press("Enter");
  await expect(title).not.toHaveText(originalTitle);
  await expect(dialog.getByText(/Random Discovery/)).toHaveCount(0);
  await expect(dialog.getByRole("button", { name: /Previous/ })).toBeEnabled();
  expect(relatedText).toContain(await title.innerText());
  await expect(dialog.getByRole("button", { name: "Close", exact: true })).toBeFocused();
  await expect(page).toHaveURL(originalUrl);

  // Safari on macOS uses Option+Tab to include links in keyboard traversal.
  const tabKey = browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab";
  await page.keyboard.press(tabKey);
  await expect.poll(() => dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test("@journey modal tag links leave modified clicks to the browser", async ({ page }) => {
  const { dialog, originalUrl } = await openFirstModal(page);
  const title = await dialog.locator("#timeline-modal-title").innerText();
  const tag = dialog.locator('a[href^="/?tags="]').first();

  for (const modifier of ["ctrlKey", "metaKey", "shiftKey", "altKey"] as const) {
    const intercepted = await tag.evaluate((anchor, key) => {
      let preventedBeforeTarget: boolean | null = null;
      // Observe the capture handler, then prevent the native action ourselves
      // so all modifiers can be checked without platform-specific windows.
      anchor.addEventListener("click", (event) => {
        preventedBeforeTarget = event.defaultPrevented;
        event.preventDefault();
      }, { once: true });
      anchor.dispatchEvent(new MouseEvent("click", {
        bubbles: true, cancelable: true, button: 0, [key]: true,
      }));
      return preventedBeforeTarget;
    }, modifier);

    expect(intercepted, `${modifier} must retain its native link action`).toBe(false);
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("#timeline-modal-title")).toHaveText(title);
    await expect(page).toHaveURL(originalUrl);
  }
});

test("@journey modal tag links open a new tab without changing the current entry", async ({ page, context }) => {
  const { dialog, originalUrl } = await openFirstModal(page);
  const originalTitle = await dialog.locator("#timeline-modal-title").innerText();
  const tag = dialog.locator('a[href^="/?tags="]').first();
  const destination = new URL((await tag.getAttribute("href"))!, originalUrl);
  const [popup] = await Promise.all([
    context.waitForEvent("page", { timeout: 5_000 }),
    // Open a foreground tab so mobile emulation does not depend on background
    // tab initialization. The modified-click and navigation assertions remain.
    tag.click({ modifiers: ["ControlOrMeta", "Shift"] }),
  ]);
  try {
    await expect.poll(() => {
      const url = new URL(popup.url());
      return { origin: url.origin, path: url.pathname, tags: url.searchParams.get("tags") };
    }).toEqual({
      origin: destination.origin, path: destination.pathname, tags: destination.searchParams.get("tags"),
    });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("#timeline-modal-title")).toHaveText(originalTitle);
    await expect(page).toHaveURL(originalUrl);
  } finally {
    await popup.close();
  }
});
