/*
 * Each cell's one architectural note, docked under the picture (CellNote.astro): the part's name
 * over a hairline, then `key  value` rows. A note says how the part is built, never how it looks
 * or moves, and has to stay true to src/.
 *
 * Every cell's state is one `State` (drive.ts owns it), and every value in a note is a function of
 * it, so the note always shows the current state. The server renders REST; drive.ts rewrites a
 * value whenever the state changes it.
 */

import { SCALES, STEPS } from "./palette";

export type CellKey = "components" | "colours" | "materials" | "states" | "typeface" | "icons";

/** Every Button size that draws an icon (src/components/button.tsx), and the icon's px. */
export const SIZES = {
  xs: 10,
  sm: 12,
  default: 14,
  lg: 16,
  "icon-xs": 10,
  "icon-sm": 12,
  icon: 14,
  "icon-lg": 16,
} as const;
export type Size = keyof typeof SIZES;

/** Typeface: the release line's four tokens, each set in its own face. */
export const TOKENS = ["version", "hash", "path", "size"] as const;
export type Token = (typeof TOKENS)[number];

/** The material presets the middle surface steps through (docs/materials, MaterialRows). */
export const SURFACES = ["Card", "Popover", "Dialog"] as const;

/** A toast in the stack: its title, and an id the drawing keys its element on. */
export interface Toast {
  id: number;
  title: string;
}

/** One cell's state; each cell reads only its own fields. */
export interface State {
  /** Components: the toasts shown, front first (up to 3, sonner's visibleToasts). */
  toasts: Toast[];
  /** Colours: the step picked, scale × 11 + step. */
  step: number;
  /** Materials: the middle surface's preset, an index into SURFACES. */
  surface: 0 | 1 | 2;
  /** States: the field's aria-invalid and disabled. */
  invalid: boolean;
  disabled: boolean;
  /** Typeface: the tokens set in Geist Mono. */
  mono: Token[];
  /** Icons: the Button size picked. */
  size: Size;
}

const PER = STEPS.length;
export const BLUE = 11;
export const BAR = 5;
export const REST_STEP = BLUE * PER + BAR;
/** The palette class of a step, as palette.ts writes it out (Tailwind emits only what it reads). */
export const fill = (index: number) => SCALES[Math.floor(index / PER)]![(index % PER) + 1]!;
export const stepName = (index: number) =>
  `${SCALES[Math.floor(index / PER)]![0]}-${STEPS[index % PER]}`;

export const REST: State = {
  toasts: [{ id: 0, title: "Draft saved" }],
  step: REST_STEP,
  surface: 0,
  invalid: false,
  disabled: false,
  mono: [],
  size: "sm",
};

/** Whether a cell's state is its rest (`data-on` on the cell otherwise). */
export function atRest(key: CellKey, s: State) {
  switch (key) {
    case "components":
      return s.toasts.length === 1 && s.toasts[0]!.id === 0;
    case "colours":
      return s.step === REST_STEP;
    case "materials":
      return s.surface === 0;
    case "states":
      return !s.invalid && !s.disabled;
    case "typeface":
      return s.mono.length === 0;
    case "icons":
      return s.size === "sm";
  }
}

/** A value of the note: a fact about the state. */
type Value = (s: State) => string;

export interface Row {
  key: string;
  value: Value;
  /** A swatch after the value, filled with this palette class (Colours: the step picked). */
  swatch?: Value;
}

/** The name, then rows of `key  value`, every row a fact. */
export interface Note {
  name: Value;
  rows: Row[];
}

const fixed =
  (text: string): Value =>
  () =>
    text;
const list = (tokens: string[]) => (tokens.length ? tokens.join(", ") : "none");

/** Per cell, its note. */
export const NOTES: Record<CellKey, Note> = {
  // 01 Components: the toast, sonner's (ui-core re-exports `toast`). At rest an earlier toast;
  // Save raises "Changes saved", stacked, three at most.
  components: {
    name: fixed("Toast"),
    rows: [
      { key: "built on", value: fixed("sonner") },
      {
        key: "raised by",
        value: (s) => (s.toasts[0] ? `toast("${s.toasts[0].title}")` : "none"),
      },
      { key: "shown", value: (s) => `${s.toasts.length} of 3` },
    ],
  },
  // 02 Colours: the step the ring stands on; at rest blue-500.
  colours: {
    name: (s) => stepName(s.step),
    rows: [
      { key: "class", value: (s) => `bg-${stepName(s.step)}`, swatch: (s) => fill(s.step) },
      { key: "palette", value: fixed("18 scales × 11 steps") },
    ],
  },
  // 03 Materials: the middle surface. Card is bg-card, no shadow; PopoverContent bg-popover,
  // shadow-md; DialogContent bg-popover and its own three-layer shadow (dialog.tsx).
  materials: {
    name: (s) => SURFACES[s.surface],
    rows: [
      { key: "fill", value: (s) => (s.surface ? "bg-popover" : "bg-card") },
      {
        key: "shadow",
        value: (s) => ["none", "md", "hairline + long soft"][s.surface]!,
      },
    ],
  },
  // 04 States: the Input's attributes, which the call site writes (AGENTS: Field is anatomy).
  states: {
    name: fixed("Input"),
    rows: [
      { key: "aria-invalid", value: (s) => String(s.invalid) },
      { key: "disabled", value: (s) => String(s.disabled) },
      { key: "set by", value: fixed("the call site") },
    ],
  },
  // 05 Typeface: Inter until the caller writes `font-mono` on a run.
  typeface: {
    // The prose keys stay Inter, so once any token is mono both faces are on screen.
    name: (s) => (s.mono.length ? "Inter + Geist Mono" : "Inter"),
    rows: [
      { key: "font-mono", value: (s) => list(s.mono) },
      {
        key: "font-sans",
        value: (s) => ["prose", ...TOKENS.filter((t) => !s.mono.includes(t))].join(", "),
      },
    ],
  },
  // 06 Icons: imported by name; the Button sizes the glyph, the icon has no size class.
  icons: {
    name: fixed("PlusIcon"),
    rows: [
      { key: "from", value: fixed("@robomous/ui-core/icons") },
      { key: "size", value: (s) => `${SIZES[s.size]}px, from Button ${s.size}` },
    ],
  },
};
