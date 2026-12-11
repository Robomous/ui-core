/**
 * The seam of a SplitButton in a real browser. It is a pseudo-element on the menu trigger, which
 * jsdom does not lay out: it must leave room above and below, in every variant and size, in both
 * themes, and an outline button must not also draw its shared border at full height.
 */
import { expect, test } from "@playwright/test";

import { openDemo } from "./fixture";

const VARIANTS = ["default", "secondary", "outline"] as const;
const SIZES = ["sm", "default", "lg"] as const;

for (const scheme of ["light", "dark"] as const) {
  test.describe(scheme, () => {
    test.use({ colorScheme: scheme, reducedMotion: "reduce" });

    for (const size of SIZES) {
      for (const variant of VARIANTS) {
        test(`${variant} ${size}: the seam is inset from the top and the bottom`, async ({
          page,
        }) => {
          await openDemo(page, "split-button/default");
          const trigger = page.getByRole("button", {
            name: `More ${variant} options, ${size}`,
          });
          const seam = await trigger.evaluate((el) => {
            const style = window.getComputedStyle(el, "::before");
            const own = window.getComputedStyle(el);
            const primary = el.previousElementSibling as HTMLElement;
            return {
              height: parseFloat(style.height),
              top: parseFloat(style.top),
              bottom: parseFloat(style.bottom),
              width: parseFloat(style.width),
              visible: style.backgroundColor !== "rgba(0, 0, 0, 0)",
              box: el.getBoundingClientRect().height,
              triggerBorderLeft: own.borderLeftWidth,
              primaryBorderRight: window.getComputedStyle(primary).borderRightWidth,
            };
          });

          expect(seam.width).toBe(1);
          expect(seam.visible, "the seam is drawn").toBe(true);
          expect(seam.top, "space above the seam").toBeGreaterThanOrEqual(2);
          expect(seam.bottom, "space below the seam").toBeGreaterThanOrEqual(2);
          expect(seam.height).toBeLessThan(seam.box - 4);
          // One seam only: neither half keeps a full-height border where they meet (a filled
          // button's transparent one would show the page behind it as a gap).
          expect(seam.triggerBorderLeft).toBe("0px");
          expect(seam.primaryBorderRight).toBe("0px");
        });
      }
    }
  });
}
