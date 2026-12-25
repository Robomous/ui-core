/**
 * The docs site's chrome ("Cota"): the bar holds the wordmark, the one link to the home, and the
 * controls (search, GitHub, the theme menu); the page's place is said once, over its title, as a
 * Breadcrumb landmark whose last segment, the page itself, is named for assistive tech only. A
 * component's group links to its section on the Components index, so every group's anchor must
 * exist there.
 */
import { expect, test, type Page } from "@playwright/test";

/** One component page from every sidebar group, with the group it sits under. */
const GROUP_PAGES = [
  { path: "/components/button/", group: "Actions" },
  { path: "/components/combobox/", group: "Forms" },
  { path: "/components/tabs/", group: "Navigation" },
  { path: "/components/alert/", group: "Feedback" },
  { path: "/components/dialog/", group: "Overlays" },
  { path: "/components/card/", group: "Data display" },
  { path: "/components/sidebar/", group: "Layout & shell" },
];

/** Opens a page once the bar's islands (the navigation sheet and the controls) have hydrated; the
 * page's demos hydrate when visible and are left to do so. */
async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator("header.sheet-header astro-island[ssr]")).toHaveCount(0);
}

// The page's own trail, in its header: a page may also show the Breadcrumb component in a demo.
const crumbs = (page: Page) =>
  page.locator(".sheet-page-header").getByRole("navigation", { name: "Breadcrumb" });

for (const width of [1440, 390]) {
  test.describe(`at ${width}px`, () => {
    test.use({ viewport: { width, height: 900 } });

    test("the bar has one way home, the wordmark, and no trail", async ({ page }) => {
      await open(page, "/components/combobox/");
      const bar = page.getByRole("banner");
      await expect(bar.locator('a[href="/"]')).toHaveCount(1);
      await expect(bar.getByRole("link", { name: "ui-core", exact: true })).toHaveAttribute(
        "href",
        "/",
      );
      await expect(bar.getByRole("link", { name: "Home" })).toHaveCount(0);
      await expect(bar.getByRole("navigation", { name: "Breadcrumb" })).toHaveCount(0);
      await expect(bar.getByRole("button", { name: "Search docs" })).toBeVisible();
      await expect(bar.getByRole("button", { name: "Theme" })).toBeVisible();
      await expect(bar.getByRole("link", { name: "GitHub repository" })).toBeVisible();
    });

    test("a component's place sits over its title: Components, its group, then the page", async ({
      page,
    }) => {
      await open(page, "/components/combobox/");
      const trail = crumbs(page);
      await expect(trail).toBeVisible();
      await expect(trail.getByRole("link", { name: "Components", exact: true })).toHaveAttribute(
        "href",
        "/components",
      );
      await expect(trail.getByRole("link", { name: "Forms", exact: true })).toHaveAttribute(
        "href",
        "/components#forms",
      );
      await expect(trail.locator('[aria-current="page"]')).toHaveText("Combobox");
      await expect(page.getByRole("heading", { level: 1, name: "Combobox" })).toBeVisible();
    });
  });
}

test("a prose page's section heads its trail without linking, and the index has none", async ({
  page,
}) => {
  await open(page, "/docs/colors/");
  const trail = crumbs(page);
  await expect(trail).toContainText("Foundations");
  await expect(trail.getByRole("link")).toHaveCount(0);
  await expect(trail.locator('[aria-current="page"]')).toHaveText("Colors");

  await open(page, "/components/");
  await expect(crumbs(page)).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1, name: "Components" })).toBeVisible();
});

test("every group a component's trail links to is a section of the Components index", async ({
  page,
}) => {
  const targets: { group: string; href: string }[] = [];
  for (const { path, group } of GROUP_PAGES) {
    await page.goto(path);
    const link = crumbs(page).getByRole("link", { name: group, exact: true });
    const href = await link.getAttribute("href");
    expect(href, `${path}: the ${group} crumb`).toMatch(/^\/components#[a-z-]+$/);
    targets.push({ group, href: href! });
  }
  await page.goto("/components/");
  for (const { group, href } of targets) {
    const section = page.locator(href.slice("/components".length));
    await expect(section, `${href} on /components`).toHaveCount(1);
    await expect(section.getByRole("heading", { level: 2 })).toContainText(group);
  }
});

test("the theme menu offers System, Light and Dark, and Dark darkens the page", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await open(page, "/components/combobox/");
  await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
  await page.getByRole("banner").getByRole("button", { name: "Theme" }).click();
  const menu = page.getByRole("menu");
  await expect(menu.getByRole("menuitemradio")).toHaveText(["System", "Light", "Dark"]);
  await expect(menu.getByRole("menuitemradio", { name: "System" })).toBeChecked();
  await menu.getByRole("menuitemradio", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
});

test("search opens the palette from its button and from Cmd/Ctrl+K", async ({ page }) => {
  await open(page, "/components/combobox/");
  await page.getByRole("banner").getByRole("button", { name: "Search docs" }).click();
  const palette = page.getByRole("dialog", { name: "Search documentation" });
  await expect(palette).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(palette).toBeHidden();
  await page.keyboard.press("ControlOrMeta+k");
  await expect(palette).toBeVisible();
});

test("below md the navigation opens from the bar in a sheet", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await open(page, "/components/combobox/");
  await page.getByRole("banner").getByRole("button", { name: "Open navigation" }).click();
  const sheet = page.getByRole("dialog", { name: "Navigation" });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole("link", { name: "Combobox" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});
