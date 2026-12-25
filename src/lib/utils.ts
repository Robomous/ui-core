import type { CnFunction } from "cn";
import { createCn } from "cn/engine";

import tables from "./cn-tables";

/**
 * The class merger every part uses, and the one the package exports: `cn` (clsx and
 * tailwind-merge in one), taught the four role radii of `styles.css` (#290), so a `className`
 * that sets a corner (`rounded-full`, `rounded-none`) replaces the part's `rounded-control` as it
 * replaces any other utility. The tables are compiled from `scripts/cn-config.ts` by
 * `pnpm cn:tables`; never edit them by hand.
 */
const cn: CnFunction = createCn(tables);

export { cn };
