/**
 * The docs site's sidebar ("Marca", DocsSidebar.tsx): sections and the groups inside Components
 * fold, the current page is marked once, a fold the reader shut or opened is kept for the tab
 * (sessionStorage) and applied before the first paint, and a shut fold that holds the current page
 * says so. Below md the same rail lives in a drawer behind the bar's menu button.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

/** Opens a page once the bar's islands and the sidebar have hydrated. */
async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(
    page.locator("header.sheet-header astro-island[ssr], [data-sidebar] astro-island[ssr]"),
  ).toHaveCount(0);
}

const rail = (page: Page) =>
  page.locator("[data-sidebar]").getByRole("navigation", { name: "Documentation" });

/** A row in a shut fold: inside an inert region (no focus, no screen reader) shut to no height. */
async function expectShut(row: Locator) {
  const region = row.locator("xpath=ancestor::*[@inert][1]");
  await expect(region).toHaveCount(1);
  await expect.poll(async () => (await region.boundingBox())?.height).toBe(0);
}

/** A row every fold over which is open. */
async function expectShown(row: Locator) {
  await expect(row.locator("xpath=ancestor::*[@inert]")).toHaveCount(0);
  await expect(row).toBeVisible();
}

test.describe("at 1440px", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("the current page is marked, and it is the only one", async ({ page }) => {
    await open(page, "/components/combobox/");
    const current = rail(page).locator('[aria-current="page"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveText("Combobox");
    await expect(current).toHaveAttribute("href", "/components/combobox");
    await expect(current).toBeInViewport();

    await open(page, "/docs/colors/");
    await expect(rail(page).locator('[aria-current="page"]')).toHaveCount(1);
    await expect(rail(page).getByRole("link", { name: "Colors" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  test("sections and groups fold from the keyboard, each naming the region it controls", async ({
    page,
  }) => {
    await open(page, "/components/combobox/");
    const nav = rail(page);

    // The section and the group holding the current page start open, the others shut.
    const components = nav.getByRole("button", { name: "Components", exact: true });
    const forms = nav.getByRole("button", { name: "Forms", exact: true });
    const actions = nav.getByRole("button", { name: "Actions", exact: true });
    const foundations = nav.getByRole("button", { name: "Foundations", exact: true });
    await expect(components).toHaveAttribute("aria-expanded", "true");
    await expect(forms).toHaveAttribute("aria-expanded", "true");
    await expect(actions).toHaveAttribute("aria-expanded", "false");
    await expect(foundations).toHaveAttribute("aria-expanded", "false");

    for (const trigger of [components, forms, actions, foundations]) {
      const controls = await trigger.getAttribute("aria-controls");
      expect(controls).toBeTruthy();
      await expect(page.locator(`[id="${controls}"]`)).toHaveCount(1);
    }

    const button = nav.getByRole("link", { name: "Button", exact: true });
    await expectShut(button);
    await actions.focus();
    await page.keyboard.press("Enter");
    await expect(actions).toHaveAttribute("aria-expanded", "true");
    await expectShown(button);
    // Tab moves into the group just opened.
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).toHaveAttribute("href", /^\/components\//);
    await actions.focus();
    await page.keyboard.press("Space");
    await expect(actions).toHaveAttribute("aria-expanded", "false");
    await expectShut(button);

    await foundations.focus();
    await page.keyboard.press("Space");
    await expect(foundations).toHaveAttribute("aria-expanded", "true");
    await expectShown(nav.getByRole("link", { name: "Colors", exact: true }));
  });

  test("a fold the reader toggled survives a reload, and the island hydrates onto it", async ({
    page,
  }) => {
    const mismatches: string[] = [];
    page.on("console", (message) => {
      if (/hydrat|didn't match/i.test(message.text())) mismatches.push(message.text());
    });
    await open(page, "/components/combobox/");
    const nav = rail(page);
    const actions = nav.getByRole("button", { name: "Actions", exact: true });
    const forms = nav.getByRole("button", { name: "Forms", exact: true });
    // One shut fold opened, and the open one holding the current page shut.
    await actions.click();
    await forms.click();
    await expect(actions).toHaveAttribute("aria-expanded", "true");
    await expect(forms).toHaveAttribute("aria-expanded", "false");

    await page.reload();
    await expect(actions).toHaveAttribute("aria-expanded", "true");
    await expect(forms).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("[data-sidebar] astro-island[ssr]")).toHaveCount(0);
    await expectShown(nav.getByRole("link", { name: "Button", exact: true }));
    await expectShut(nav.getByRole("link", { name: "Combobox", exact: true }));
    // The island took over the stored state: the next toggle starts from it.
    await actions.click();
    await expect(actions).toHaveAttribute("aria-expanded", "false");
    await expectShut(nav.getByRole("link", { name: "Button", exact: true }));
    expect(mismatches).toEqual([]);
  });

  test("the stored folds are set on the server's markup before any script loads", async ({
    page,
  }) => {
    await page.addInitScript(() =>
      sessionStorage.setItem(
        "docs-sidebar:folds",
        JSON.stringify({ "g:actions": true, "g:forms": false, "s:foundations": true }),
      ),
    );
    // No module script runs, so no island hydrates: only the layout's inline script is left.
    await page.route("**/*", (route) =>
      route.request().resourceType() === "script" ? route.abort() : route.continue(),
    );
    await page.goto("/components/combobox/");
    const nav = rail(page);
    await expect(page.locator("[data-sidebar] astro-island[ssr]")).toHaveCount(1);
    await expect(nav.getByRole("button", { name: "Actions", exact: true })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await expectShown(nav.getByRole("link", { name: "Button", exact: true }));
    await expect(nav.getByRole("button", { name: "Forms", exact: true })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await expectShut(nav.getByRole("link", { name: "Combobox", exact: true }));
    await expect(nav.getByRole("button", { name: "Foundations", exact: true })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await expectShown(nav.getByRole("link", { name: "Colors", exact: true }));
  });

  test("a shut fold that holds the current page says so", async ({ page }) => {
    await open(page, "/components/combobox/");
    const nav = rail(page);
    const forms = nav.getByRole("button", { name: "Forms", exact: true });
    const actions = nav.getByRole("button", { name: "Actions", exact: true });
    await forms.click();
    await expect(forms).toHaveAttribute("aria-expanded", "false");
    await expect(forms).toHaveAccessibleDescription("Holds the current page");
    await expect(forms.locator("[data-rail-here]")).toHaveCSS("opacity", "1");
    await expect(actions).not.toHaveAccessibleDescription("Holds the current page");
    await expectShut(nav.locator('[aria-current="page"]'));

    // Shut the section too: its own heading carries the sign now.
    const components = nav.getByRole("button", { name: "Components", exact: true });
    await components.click();
    await expect(components).toHaveAccessibleDescription("Holds the current page");
    await expect(components.locator("[data-rail-here]")).toHaveCSS("opacity", "1");
  });
});

test.describe("at 390px", () => {
  test.use({ viewport: { width: 390, height: 800 } });

  test("the drawer opens on the close button and gives focus back to the menu button", async ({
    page,
  }) => {
    await open(page, "/components/combobox/");
    // While the drawer is open the page behind it is hidden from assistive tech, the bar with it.
    const menu = page.getByRole("button", { name: "Open navigation", includeHidden: true });
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await menu.click();
    const drawer = page.getByRole("dialog", { name: "Navigation" });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole("button", { name: "Close" })).toBeFocused();
    await expect(menu).toHaveAttribute("aria-expanded", "true");

    const current = drawer.locator('[aria-current="page"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveText("Combobox");
    await expect(current).toBeInViewport();

    // The drawer's folds work as the sidebar's do.
    const actions = drawer.getByRole("button", { name: "Actions", exact: true });
    await actions.focus();
    await page.keyboard.press("Enter");
    await expect(actions).toHaveAttribute("aria-expanded", "true");

    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(menu).toBeFocused();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
  });
});
