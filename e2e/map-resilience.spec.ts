import { expect, test } from "./fixtures";
import { version } from "maplibre-gl/package.json";
import { buildMapLocations } from "../src/lib/mapLocations";
import { buildMapPlaceGroups } from "../src/lib/mapPlaceGroups";
import { decodeTimelineData } from "../src/lib/timelineTransport";

test.beforeEach(({ browserName }) => {
  // Firefox can spend about a second per trace snapshot on the full place
  // index in CI. Keep the snapshots and the usual per-assertion timeout.
  if (browserName === "firefox") test.setTimeout(60_000);
});

test.describe("Static place index", () => {
  test.use({ javaScriptEnabled: false });

  test("@journey all mapped entries are linked and older entries open without JavaScript", async ({ page, request }) => {
    const { events } = decodeTimelineData(await (await request.get("/timeline-index.json")).json());
    const groups = buildMapPlaceGroups(buildMapLocations(events));
    await page.goto("/map");
    const index = page.getByRole("region", { name: "Browse reviewed places" });
    const links = await index.locator("ul > li").evaluateAll(items =>
      items.map(item => Array.from(item.querySelectorAll("a"), link => link.getAttribute("href")))
    );
    expect(links).toEqual(groups.map(group => group.locations.map(entry => entry.eventHref)));

    await index.locator(":scope > details > summary").press("Enter");
    const place = index.locator("li > details").first();
    await place.locator("summary").press("Enter");
    const older = place.getByRole("link").last();
    await expect(older).toBeVisible();
    const destination = await older.getAttribute("href");
    await page.setViewportSize({ width: 320, height: 740 });
    expect(await index.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
    await older.press("Enter");
    await expect(page).toHaveURL(destination!);
  });
});

test("@journey map modules are exported and the place index survives unavailable WebGL", async ({ page, request }) => {
  for (const file of ["maplibre-gl.mjs", "maplibre-gl-worker.mjs", "maplibre-gl-shared.mjs"]) {
    const response = await request.get(`/maplibre/${version}/${file}`);
    expect(response.ok()).toBe(true);
    expect(await response.text()).toContain("MapLibre GL JS");
  }
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type, ...args) {
      if (String(type).includes("webgl")) return null;
      return original.apply(this, [type, ...args]);
    } as typeof original;
  });
  await page.goto("/map");
  await expect(page.getByRole("status").filter({ hasText: "Interactive map unavailable" })).toBeVisible();
  const index = page.getByRole("region", { name: "Browse reviewed places" });
  await expect(index).toBeVisible();
  await index.locator(":scope > details > summary").click();
  await expect(index.getByRole("link").first()).toHaveAttribute("href", /^\/events\//);
  expect(errors).toEqual([]);
});

test("@journey map search works while the engine module is delayed", async ({ page }) => {
  let release!: () => void;
  const pending = new Promise<void>((resolve) => { release = resolve; });
  await page.route(`**/maplibre/${version}/maplibre-gl.mjs`, async (route) => {
    await pending;
    await route.continue();
  });
  await page.goto("/map", { waitUntil: "domcontentloaded" });
  try {
    await expect(page.getByRole("status").filter({ hasText: "Loading interactive map" })).toBeVisible();
    await page.getByLabel("Find a reviewed place").fill("Zatec");
    await page.getByRole("button", { name: "Show place", exact: true }).click();
    await expect(page.getByRole("complementary", { name: "Selected map entry" })).toContainText("Žatec");
  } finally {
    release();
  }
  await expect(page.getByRole("status").filter({ hasText: "Loading interactive map" })).toHaveCount(0);
  await expect(page.getByRole("complementary", { name: "Selected map entry" })).toContainText("Žatec");
});

test("@journey a failed map engine leaves search and the place index usable", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route(`**/maplibre/${version}/maplibre-gl.mjs`, (route) => route.abort());
  await page.goto("/map");
  await expect(page.getByRole("status").filter({ hasText: "Interactive map unavailable" })).toBeVisible();
  await page.getByLabel("Find a reviewed place").fill("Zatec");
  await page.getByRole("button", { name: "Show place", exact: true }).click();
  await expect(page.getByRole("complementary", { name: "Selected map entry" })).toContainText("Žatec");
  const index = page.getByRole("region", { name: "Browse reviewed places" });
  await index.locator(":scope > details > summary").click();
  await expect(index.getByRole("link").first()).toHaveAttribute("href", /^\/events\//);
  expect(errors).toEqual([]);
});

test("@journey the map renderer initializes after the native module loads", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const engineResponse = page.waitForResponse((response) =>
    new URL(response.url()).pathname === `/maplibre/${version}/maplibre-gl.mjs`
  );
  await page.goto("/map");
  expect((await engineResponse).ok()).toBe(true);
  const supportsWebGL = await page.evaluate(() => {
    try { return Boolean(document.createElement("canvas").getContext("webgl2")); }
    catch { return false; }
  });
  if (supportsWebGL) {
    await expect(page.locator(".maplibregl-canvas")).toBeVisible();
    await expect(page.locator(".maplibregl-marker").first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Zoom in", exact: true })).toBeEnabled();
  } else {
    await expect(page.getByRole("status").filter({ hasText: "Interactive map unavailable" })).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("@journey leaving during module loading allows a clean return to the map", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  let release!: () => void;
  const pending = new Promise<void>((resolve) => { release = resolve; });
  await page.route(`**/maplibre/${version}/maplibre-gl.mjs`, async (route) => {
    await pending;
    await route.continue();
  });
  await page.goto("/map", { waitUntil: "domcontentloaded" });
  try {
    await expect(page.getByLabel("Find a reviewed place")).toBeEnabled();
    await page.locator("footer").getByRole("link", { name: "About", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: "About Beer Chronicles" })).toBeVisible();
  } finally {
    release();
  }
  await page.locator("footer").getByRole("link", { name: "Beer Map", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Beer Map" })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "Loading interactive map" })).toHaveCount(0);
  await page.getByLabel("Find a reviewed place").fill("Zatec");
  await page.getByRole("button", { name: "Show place", exact: true }).click();
  await expect(page.getByRole("complementary", { name: "Selected map entry" })).toContainText("Žatec");
  expect(errors).toEqual([]);
});

test("@journey direct place search keeps filters and recovers from no matches", async ({ page }) => {
  await page.goto("/map");
  const period = page.getByRole("combobox", { name: /^Period/ });
  const category = page.getByRole("combobox", { name: /^Category/ });
  const input = page.getByLabel("Find a reviewed place");
  const panel = page.getByRole("complementary", { name: "Selected map entry" });
  await period.selectOption("1800-1945");
  await category.selectOption("Events");
  await input.fill("Trier");
  const submit = page.getByRole("button", { name: "Show place", exact: true });
  await submit.press("Enter");
  await expect(period).toHaveValue("1800-1945");
  await expect(category).toHaveValue("Events");
  await expect(panel).toContainText("Trier, Germany");
  await expect(panel).toContainText("No entries match the current filters");
  await expect(page.locator("#place-search-status")).toContainText("No entries match");

  await period.selectOption("all");
  await expect(panel.getByRole("link").first()).toBeVisible();
  await expect(page.locator("#place-search-status")).not.toContainText("No entries match");
});

test("@journey choosing a listed place preserves period and category", async ({ page }) => {
  await page.goto("/map");
  const period = page.getByRole("combobox", { name: /^Period/ });
  const category = page.getByRole("combobox", { name: /^Category/ });
  const input = page.getByLabel("Find a reviewed place");
  const panel = page.getByRole("complementary", { name: "Selected map entry" });
  await period.selectOption("before-1800");
  await category.selectOption("Events");
  await input.fill("Germany");
  await page.getByRole("button", { name: "Show place", exact: true }).click();
  await page.getByRole("list", { name: "Matching reviewed places" })
    .getByRole("button", { name: "Munich, Germany", exact: true }).click();
  await expect(panel).toContainText("Munich, Germany");
  await expect(period).toHaveValue("before-1800");
  await expect(category).toHaveValue("Events");
});

test("@journey country search lists places and offers the national marker separately", async ({ page }) => {
  await page.goto("/map");
  const input = page.getByLabel("Find a reviewed place");
  await input.fill("U.K.");
  await input.press("Enter");
  const results = page.getByRole("list", { name: "Matching reviewed places" });
  await expect(results).toContainText("United Kingdom");
  await expect(results).toContainText("Country-level entries only");
  await expect(results).not.toContainText("Ukraine");
  await input.fill("München");
  await input.press("Enter");
  await expect(page.getByRole("complementary", { name: "Selected map entry" })).toContainText("Munich");
});

test("@journey overlapping markers at maximum zoom offer a keyboard-accessible place chooser", async ({ page }) => {
  // Deterministic projection with coincident markers, including on devices without WebGL.
  await page.route(`**/maplibre/${version}/maplibre-gl.mjs`, route => route.fulfill({
    contentType: "text/javascript",
    body: `
      export function setWorkerUrl() {}
      export class NavigationControl {}
      export class AttributionControl {}
      export class Map {
        constructor({container, maxZoom}) { this.container = container; this.zoom = maxZoom; }
        addControl() {} on() {} off() {} remove() {} easeTo() {}
        getZoom() { return this.zoom; }
        project() { return {x: 0, y: 0}; }
      }
      export class Marker {
        constructor({element}) { this.button = element; }
        setLngLat() { return this; }
        addTo(map) { map.container.append(this.button); return this; }
        remove() { this.button.remove(); }
      }
    `,
  }));
  await page.goto("/map");
  const cluster = page.getByRole("button", { name: /^Choose from .* nearby places/ });
  await cluster.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Choose a nearby place" });
  const first = dialog.getByRole("button").first();
  await expect(first).toBeFocused();
  await first.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(cluster).toBeFocused();
  await cluster.press("Enter");
  await expect(first).toBeFocused();
  const place = await first.innerText();
  await first.press("Enter");
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("complementary", { name: "Selected map entry" })).toContainText(place);
});
