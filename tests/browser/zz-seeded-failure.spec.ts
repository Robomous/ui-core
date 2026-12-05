// SEEDED FAILURE for #29: proves a `browser` shard fails. Never merged.
import { expect, test } from "@playwright/test";
test("seeded failure (browser)", () => expect(1).toBe(2));
