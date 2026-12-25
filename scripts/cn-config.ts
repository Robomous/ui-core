/**
 * What `cn` knows beyond Tailwind's defaults: the four role radii of `src/theme/styles.css`
 * (#290). `pnpm cn:tables` compiles it into `src/lib/cn-tables.ts`, the tables `src/lib/utils.ts`
 * merges with, and `tests/theme/cn.test.ts` holds the two to each other and to the stylesheet.
 *
 * Out of the box `cn` knows only Tailwind's t-shirt steps, so `cn("rounded-control",
 * "rounded-full")` keeps both and the stylesheet's order, not the caller, picks one. Compiled
 * tables rather than `createCn` from `cn/config` at runtime: those carry the whole compiler into
 * every consumer's bundle, about 42 KB more than the 27 KB `cn` costs now.
 *
 * `cn` is pinned to an exact version in package.json because the tables are in its private,
 * versioned format, read by its `cn/engine`: a range would let a consumer's install pair our tables
 * with an engine that reads another format. Upgrade it on purpose: bump the pin, run
 * `pnpm cn:tables`, and let `tests/theme/cn.test.ts` confirm the merges.
 */
export const RADIUS_ROLES = ["mark", "control", "surface", "overlay"];

export default { extend: { theme: { radius: RADIUS_ROLES } } };
