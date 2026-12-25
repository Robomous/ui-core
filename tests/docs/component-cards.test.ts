/**
 * The Components index draws every component as a card scene (examples/catalog/src/components/
 * cards). A component without a scene would render an empty stage, and a scene for a slug the
 * sidebar no longer lists is dead code: both fail here, so a new component page cannot ship
 * without its card.
 */
import { describe, expect, it } from "vitest";

import { SCENES } from "../../examples/catalog/src/components/cards/scenes";
import { GROUPS } from "../../examples/catalog/src/lib/groups";

const slugs = Object.values(GROUPS).flat().sort();

describe("component cards", () => {
  it("draws a scene for every component in the sidebar groups, and no other", () => {
    expect(Object.keys(SCENES).sort()).toEqual(slugs);
  });

  it("gives every scene a drawing", () => {
    for (const [slug, scene] of Object.entries(SCENES)) {
      expect(typeof scene.draw, slug).toBe("function");
    }
  });
});
