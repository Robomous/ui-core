/**
 * Where focus lands when a Dialog, a Sheet or a DestructiveActionModal that was
 * opened from state (no `DialogTrigger`) closes, by every route a reader has:
 * Escape, the corner X, a Cancel, a click outside, and a confirm that sets
 * `open` to `false`. #64 fixed it for Escape only; #140 holds the rest.
 *
 * Radix returns focus to a trigger and nothing else, so `useReturnFocus` hands
 * it back to the opener. jsdom proves the wiring (tests/components/dialog.test.tsx);
 * only a browser has the focus trap, the portal and the exit animation that the
 * hand-back races against.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { focusIsWithin, openDemo } from "./fixture";

type Close = (page: Page, surface: Locator) => Promise<void>;

const escape: Close = async (page) => {
  await page.keyboard.press("Escape");
};

/** The overlay covers the page: a corner of it is outside every surface. */
const clickOutside: Close = async (page) => {
  await page.locator('[data-slot="dialog-overlay"], [data-slot="sheet-overlay"]').click({
    position: { x: 5, y: 5 },
  });
};

async function expectFocusReturns(page: Page, opener: Locator, surface: Locator, close: Close) {
  await opener.click();
  await expect(surface).toBeVisible();
  await expect.poll(() => focusIsWithin(page, '[role="dialog"], [role="alertdialog"]')).toBe(true);

  await close(page, surface);
  await expect(surface).toBeHidden();
  await expect(opener).toBeFocused();
}

test.describe("Dialog opened from state", () => {
  const DEMO = "dialog/from-state";
  const closers: Record<string, Close> = {
    Escape: escape,
    "the close button": async (_page, surface) => {
      await surface.getByRole("button", { name: "Close", exact: true }).click();
    },
    "Cancel (DialogClose)": async (_page, surface) => {
      await surface.getByRole("button", { name: "Keep editing" }).click();
    },
    "a click outside": clickOutside,
    "a confirm that sets open to false": async (_page, surface) => {
      await surface.getByRole("button", { name: "Discard", exact: true }).click();
    },
  };

  for (const [name, close] of Object.entries(closers)) {
    test(`${name} returns focus to the button that set open`, async ({ page }) => {
      await openDemo(page, DEMO);
      await expectFocusReturns(
        page,
        page.getByRole("button", { name: "Discard changes" }),
        page.getByRole("dialog", { name: "Discard changes?" }),
        close,
      );
    });
  }

  test("it holds on every round, closing a different way each time", async ({ page }) => {
    await openDemo(page, DEMO);
    const opener = page.getByRole("button", { name: "Discard changes" });
    const surface = page.getByRole("dialog", { name: "Discard changes?" });
    for (const close of Object.values(closers)) {
      await expectFocusReturns(page, opener, surface, close);
    }
  });

  test("a keyboard opener gets focus back too", async ({ page }) => {
    await openDemo(page, DEMO);
    const opener = page.getByRole("button", { name: "Discard changes" });
    await opener.focus();
    await page.keyboard.press("Enter");
    const surface = page.getByRole("dialog", { name: "Discard changes?" });
    await expect(surface).toBeVisible();
    await surface.getByRole("button", { name: "Keep editing" }).focus();
    await page.keyboard.press("Enter");
    await expect(surface).toBeHidden();
    await expect(opener).toBeFocused();
  });
});

test.describe("Sheet opened from state", () => {
  const closers: Record<string, Close> = {
    Escape: escape,
    "the close button": async (_page, surface) => {
      // The corner X is the one that draws an icon; the footer's Close is text only.
      await surface.locator('[data-slot="sheet-close"]:has(svg)').click();
    },
    "Close (SheetClose)": async (_page, surface) => {
      await surface
        .getByRole("button", { name: "Close", exact: true })
        .filter({ hasNot: surface.page().locator("svg") })
        .click();
    },
    "a click outside": clickOutside,
  };

  for (const [name, close] of Object.entries(closers)) {
    test(`${name} returns focus to the row that opened it`, async ({ page }) => {
      await openDemo(page, "sheet/overview");
      await expectFocusReturns(
        page,
        page.getByRole("button", { name: /^Sam Rivera/ }),
        page.getByRole("dialog", { name: /Sam Rivera/ }),
        close,
      );
    });
  }

  test("a different row each time gets focus back, not the first one", async ({ page }) => {
    await openDemo(page, "sheet/overview");
    for (const row of [/^Jordan Lee/, /^Alex Morgan/, /^Sam Rivera/]) {
      await expectFocusReturns(
        page,
        page.getByRole("button", { name: row }),
        page.getByRole("dialog"),
        escape,
      );
    }
  });
});

test.describe("DestructiveActionModal opened from state", () => {
  const closers: Record<string, Close> = {
    Escape: escape,
    Cancel: async (_page, surface) => {
      await surface.getByRole("button", { name: "Cancel" }).click();
    },
    "a click outside": clickOutside,
  };

  // One modal serves every row of a list: the row that was chosen gets focus back.
  for (const [name, close] of Object.entries(closers)) {
    test(`from a row: ${name} returns focus to that row's Revoke button`, async ({ page }) => {
      await openDemo(page, "destructive-action-modal/from-row");
      await expectFocusReturns(
        page,
        page.getByRole("button", { name: "Revoke" }).nth(1),
        page.getByRole("alertdialog", { name: "Revoke API Key" }),
        close,
      );
    });
  }

  /**
   * Revoking removes the row, and the opener with it: left alone, focus fell to
   * `<body>` (#145). The demo's `fallbackFocus` names the row that took its
   * place, the row above when it was the last, and Restore keys once none is left.
   */
  async function revoke(page: Page, key: string) {
    const surface = page.getByRole("alertdialog", { name: "Revoke API Key" });
    await page.getByRole("button", { name: `Revoke ${key}` }).click();
    await expect(surface).toBeVisible();
    await expect.poll(() => focusIsWithin(page, '[role="alertdialog"]')).toBe(true);
    await surface.getByRole("textbox").fill(key);
    await surface.getByRole("button", { name: "Revoke API Key" }).click();
    await expect(surface).toBeHidden();
    await expect(page.getByRole("button", { name: `Revoke ${key}` })).toHaveCount(0);
  }

  test("from a row: a confirm that removes the row focuses the row that took its place", async ({
    page,
  }) => {
    await openDemo(page, "destructive-action-modal/from-row");
    await revoke(page, "staging");
    await expect(page.getByRole("button", { name: "Revoke development" })).toBeFocused();
  });

  test("from a row: removing the last row focuses the row above it", async ({ page }) => {
    await openDemo(page, "destructive-action-modal/from-row");
    await revoke(page, "development");
    await expect(page.getByRole("button", { name: "Revoke staging" })).toBeFocused();
  });

  test("from a row: removing every row focuses Restore keys, never the body", async ({ page }) => {
    await openDemo(page, "destructive-action-modal/from-row");
    await revoke(page, "production");
    await expect(page.getByRole("button", { name: "Revoke staging" })).toBeFocused();
    await revoke(page, "staging");
    await expect(page.getByRole("button", { name: "Revoke development" })).toBeFocused();
    await revoke(page, "development");
    await expect(page.getByRole("button", { name: "Restore keys" })).toBeFocused();
  });

  const BUTTON = "destructive-action-modal/from-button";
  const buttonClosers: Record<string, Close> = {
    ...closers,
    "a confirm that sets open to false": async (_page, surface) => {
      await surface.getByRole("textbox").fill("my-server");
      await surface.getByRole("button", { name: "Restart Server" }).click();
    },
  };

  for (const [name, close] of Object.entries(buttonClosers)) {
    test(`from a button: ${name} returns focus to it`, async ({ page }) => {
      await openDemo(page, BUTTON);
      await expectFocusReturns(
        page,
        page.getByRole("button", { name: "Restart", exact: true }),
        page.getByRole("alertdialog", { name: "Restart Server" }),
        close,
      );
    });
  }

  test("it holds on every round, and the gate is empty each time", async ({ page }) => {
    await openDemo(page, BUTTON);
    const opener = page.getByRole("button", { name: "Restart", exact: true });
    const surface = page.getByRole("alertdialog", { name: "Restart Server" });
    for (const close of Object.values(buttonClosers)) {
      await expectFocusReturns(page, opener, surface, close);
    }
    await opener.click();
    await expect(surface.getByRole("textbox")).toHaveValue("");
  });
});

/**
 * A menu item cannot hold a trigger and unmounts the moment it is chosen. The
 * menu's own trigger is still on the page, and that is where focus goes: left
 * to Radix, it fell to `<body>`.
 */
test.describe("Dialog opened from a menu item", () => {
  const closers: Record<string, Close> = {
    Escape: escape,
    "the close button": async (_page, surface) => {
      await surface.getByRole("button", { name: "Close", exact: true }).click();
    },
    "Cancel (DialogClose)": async (_page, surface) => {
      await surface.getByRole("button", { name: "Cancel" }).click();
    },
    "a click outside": clickOutside,
    "a confirm that sets open to false": async (_page, surface) => {
      await surface.getByRole("button", { name: "Archive", exact: true }).click();
    },
  };

  for (const [name, close] of Object.entries(closers)) {
    test(`${name} returns focus to the button that opened the menu`, async ({ page }) => {
      await openDemo(page, "dialog/from-menu");
      const trigger = page.getByRole("button", { name: "More actions" });
      const surface = page.getByRole("dialog", { name: "Archive project?" });
      await trigger.click();
      await page.getByRole("menuitem", { name: "Archive…" }).click();
      await expect(surface).toBeVisible();
      await expect.poll(() => focusIsWithin(page, '[role="dialog"]')).toBe(true);

      await close(page, surface);
      await expect(surface).toBeHidden();
      await expect(trigger).toBeFocused();
    });
  }
});
