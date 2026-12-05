import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";

const storageKey = "beer-chronicles-theme";

test("theme switch supports keyboard use, navigation, reload and other tabs @journey", async ({ page, context }) => {
  // An explicit switch preserves the current light default even on a dark OS.
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const root = page.locator("html");
  const toggle = page.getByRole("button", { name: "Dark mode", exact: true });
  await expect(root).toHaveAttribute("data-theme", "light");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(toggle).toBeEnabled();
  await page.screenshot({ path: test.info().outputPath("light-home.png"), animations: "disabled" });

  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(toggle).toHaveAttribute("title", "Switch to light mode");
  await expect(page.locator("main")).toHaveCSS("background-color", "rgb(28, 25, 23)");
  expect(await page.evaluate((key) => localStorage.getItem(key), storageKey)).toBe("dark");
  await page.screenshot({ path: test.info().outputPath("dark-home.png"), animations: "disabled" });

  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await page.getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Storylines", exact: true }).click();
  await expect(page).toHaveURL(/\/storylines$/);
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");

  const otherTab = await context.newPage();
  await otherTab.goto("/about");
  const otherToggle = otherTab.getByRole("button", { name: "Dark mode", exact: true });
  await expect(otherToggle).toHaveAttribute("aria-pressed", "true");
  await otherToggle.focus();
  await otherTab.keyboard.press("Space");
  await expect(otherToggle).toHaveAttribute("aria-pressed", "false");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await otherTab.close();
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");

  // The separately rendered mobile header must share the same preference.
  await page.setViewportSize({ width: 320, height: 800 });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  expect(await toggle.boundingBox()).toMatchObject({ width: 44, height: 44 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath("dark-mobile.png"), animations: "disabled" });
});

test("saved dark mode applies before hydration @journey", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && /hydration|didn't match/i.test(message.text())) errors.push(message.text());
  });
  await page.addInitScript((key) => localStorage.setItem(key, "dark"), storageKey);
  let releaseScripts = () => {};
  const pending = new Promise<void>((resolve) => { releaseScripts = resolve; });
  await page.route("**/*.js*", async (route) => {
    if (route.request().resourceType() === "script") await pending;
    await route.continue();
  });
  try {
    await page.goto("/about", { waitUntil: "commit" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator("main")).toHaveCSS("background-color", "rgb(28, 25, 23)");
    const toggle = page.getByRole("button", { name: "Dark mode", exact: true });
    await expect(toggle).toBeDisabled();
    releaseScripts();
    await expect(toggle).toBeEnabled();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    expect(errors).toEqual([]);
  } finally {
    releaseScripts();
  }
});

test("theme switching remains usable when storage is blocked @journey", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    for (const method of ["getItem", "setItem"]) {
      Object.defineProperty(Storage.prototype, method, {
        configurable: true,
        value: () => { throw new DOMException("Storage blocked", "SecurityError"); },
      });
    }
  });
  await page.goto("/about");
  const toggle = page.getByRole("button", { name: "Dark mode", exact: true });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  expect(errors).toEqual([]);
});

test("Beer Map follows the theme while keeping the selected place @journey", async ({ page }) => {
  await page.addInitScript((key) => localStorage.setItem(key, "dark"), storageKey);
  const requestedStyles: string[] = [];
  await page.route("https://tiles.openfreemap.org/styles/*", async (route) => {
    const style = new URL(route.request().url()).pathname.split("/").at(-1)!;
    requestedStyles.push(style);
    await route.fulfill({ json: {
      version: 8,
      sources: { fixture: {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
        attribution: '<a href="https://example.invalid/map">Map attribution fixture</a>',
      } },
      layers: [
        { id: "background", type: "background", paint: {
          "background-color": style === "dark" ? "#171514" : "#f5f5f4",
        } },
        { id: "fixture", type: "circle", source: "fixture" },
      ],
    } });
  });
  await page.goto("/map");
  const supportsWebGL = await page.evaluate(() => {
    try { return Boolean(document.createElement("canvas").getContext("webgl2")); }
    catch { return false; }
  });
  test.skip(!supportsWebGL, "Map theme rendering needs WebGL.");
  await expect.poll(() => requestedStyles).toEqual(["dark"]);
  await page.getByLabel("Find a reviewed place").fill("Zatec");
  await page.getByRole("button", { name: "Show place", exact: true }).click();
  const selected = page.getByRole("complementary", { name: "Selected map entry" });
  await expect(selected).toContainText("Žatec");
  const attribution = page.getByRole("link", { name: "Map attribution fixture" });
  await expect(attribution).toBeVisible();
  await expect(attribution).toHaveCSS("color", "rgb(238, 233, 228)");
  await page.getByRole("button", { name: "Dark mode", exact: true }).click();
  await expect.poll(() => requestedStyles).toEqual(["dark", "positron"]);
  await expect(selected).toContainText("Žatec");
  await expect(page.locator(".maplibregl-marker").first()).toBeVisible();
});

test("@a11y-scan dark pages and the event dialog retain accessible contrast", async ({ page }) => {
  test.setTimeout(60_000);
  await page.addInitScript((key) => localStorage.setItem(key, "dark"), storageKey);
  const paths = ["/", "/storylines", "/histogram", "/map", "/bjcp-coverage", "/submit"];
  for (const path of paths) {
    await page.goto(path);
    await expect(page.getByRole("button", { name: "Dark mode", exact: true })).toHaveAttribute("aria-pressed", "true");
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const violations = results.violations.filter(({ impact }) => impact === "critical" || impact === "serious");
    expect(violations, `${path}: ${JSON.stringify(violations.map(({ id, nodes }) => ({ id, nodes })))}`).toEqual([]);
  }

  await page.goto("/");
  await page.getByRole("link", { name: /Open event:/ }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveCSS("background-color", "rgba(0, 0, 0, 0.5)");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(results.violations.filter(({ impact }) => impact === "critical" || impact === "serious")).toEqual([]);
  await page.screenshot({ path: test.info().outputPath("dark-event-dialog.png"), animations: "disabled" });
});
