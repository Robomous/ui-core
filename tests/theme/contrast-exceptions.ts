/**
 * The text pairs held below WCAG 1.4.3's 4.5:1 on the maintainer's decision: the one list of them,
 * shared by the stylesheet tests (`tests/theme/`) and the browser tests (`tests/browser/`).
 * DESIGN.md, *Text contrast*, records the same list in prose.
 *
 * Each entry pins a floor, the measured ratio rounded down, so the pair cannot drift further
 * without failing. Every pair not listed here keeps 4.5:1. Adding an entry needs the maintainer's
 * decision and an issue; removing one, once the pair clears 4.5:1 again, needs neither.
 */

/** WCAG 1.4.3, normal-size text. */
export const TEXT_MINIMUM = 4.5;

export interface ContrastException {
  /** The lowest ratio the pair may read; the measured value rounded down. */
  floor: number;
  /** What was measured, stylesheet and browser, when the exception was recorded. */
  measured: string;
  issue: string;
  reason: string;
}

const SOFT_DESTRUCTIVE =
  "The maintainer chose the soft destructive Button (a tint of `destructive` under `destructive` " +
  "ink) over the solid one, knowing its hover and a count Badge inside it read under 4.5:1. " +
  "Every rest label passes.";

export const CONTRAST_EXCEPTIONS = {
  /** The destructive Button's label on its `/20` hover tint, light, over the page, a card or a popover. */
  "destructive-button-hover-light": {
    floor: 4.35,
    measured: "4.38:1",
    issue: "#298",
    reason: SOFT_DESTRUCTIVE,
  },
  /** The same, over `sidebar`, the darkest page-level surface. */
  "destructive-button-hover-light-sidebar": {
    floor: 4.2,
    measured: "4.21:1",
    issue: "#298",
    reason: SOFT_DESTRUCTIVE,
  },
  /** A count Badge's digits on its `/18` wash inside a destructive Button at rest, light. */
  "count-badge-destructive-button-rest-light": {
    floor: 3.8,
    measured: "3.86:1 (stylesheet), 3.84:1 (browser)",
    issue: "#298",
    reason: SOFT_DESTRUCTIVE,
  },
  /** The same, the Button hovered, light. */
  "count-badge-destructive-button-hover-light": {
    floor: 3.2,
    measured: "3.25:1",
    issue: "#298",
    reason: SOFT_DESTRUCTIVE,
  },
  /** The same, the Button hovered, dark. At rest in dark it reads 4.87:1 and is not listed. */
  "count-badge-destructive-button-hover-dark": {
    floor: 3.85,
    measured: "3.88:1",
    issue: "#298",
    reason: SOFT_DESTRUCTIVE,
  },
} as const satisfies Record<string, ContrastException>;

export type ContrastExceptionId = keyof typeof CONTRAST_EXCEPTIONS;

/** The ratio a pair must reach: its exception's floor, or 4.5:1. */
export function minimumFor(id?: ContrastExceptionId): number {
  return id ? CONTRAST_EXCEPTIONS[id].floor : TEXT_MINIMUM;
}

/** A test title's suffix naming the exception, or nothing. */
export function exceptionNote(id?: ContrastExceptionId): string {
  if (!id) return "";
  return ` (maintainer's exception, ${CONTRAST_EXCEPTIONS[id].issue})`;
}
