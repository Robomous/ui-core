// @vitest-environment node
// SEEDED FAILURE for #29: proves the `package` job fails. Never merged.
import { expect, it } from "vitest";
it("seeded failure (package)", () => expect(1).toBe(2));
