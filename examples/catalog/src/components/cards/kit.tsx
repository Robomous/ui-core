/*
 * The card kit: every illustration of the Components index is drawn with these, so sixty drawings
 * share one hand, after a specimen reference (square white sheets on a soft grey stage, text as
 * rounded bars, one focal element). Every colour is a palette role, and what is blue in the real
 * component (`selection`) is blue here. Corners are square: cards.css allows a round shape only to
 * a text bar, a switch, a radio and an avatar.
 *
 * A scene draws ONE example of its component and plays its real interaction on hover: one pointer
 * (pointer.ts) walks the scene's targets (`<Press>`, in `step` order), and at each step's moment
 * the primitives of that step change the way their component does, with its own duration and
 * curve (cards.css). A scene may take several beats (press a button → its loader → the toast it
 * promised). A drawing never animates by itself; it only marks what changes:
 * - `flip` on Toggle / Check / Radio / Fill / Tint: that control changes state at its step.
 * - `<Enter kind>`: a surface that appears (a menu, a dialog, a toast, a new screen…).
 * - `<Turn>` / `<Shift>` / `<Grow>` / `<Fold>` / `<Swap>` / `<Leave>`: a chevron that turns, a thing
 *   that slides, text typed or a measure growing, a region that unfolds, an icon that becomes
 *   another, a state that goes.
 * Rendered on the server only: no hooks, no state.
 */
import type { ComponentType, CSSProperties, ReactNode } from "react";

export const cx = (...classes: (string | false | null | undefined)[]) =>
  classes.filter(Boolean).join(" ");

type Children = { children?: ReactNode; className?: string; style?: CSSProperties };

/** Which beat of the scene a change belongs to (0, the first press, by default). */
type Step = { step?: number };
const at = (step?: number, style?: CSSProperties) =>
  (step ? { ...style, "--step": step } : style) as CSSProperties | undefined;

export interface Scene {
  /** The component's basic example, drawn with this kit, about 220 × 130 px. */
  draw: () => ReactNode;
}

// ---------------------------------------------------------------------------------------------
// Surfaces, text as bars, icons

/** A white sheet: a card, a panel, a menu. `float` for a surface above the page (menu, dialog). */
export function Sheet({ children, className, style, float }: Children & { float?: boolean }) {
  return (
    <div
      style={style}
      className={cx(
        "rounded-xl border border-foreground/8 bg-card text-foreground",
        float && "k-float",
        float
          ? "shadow-[0_8px_24px_-8px_oklch(0_0_0/0.18),0_2px_6px_oklch(0_0_0/0.05)] dark:border-foreground/12 dark:shadow-[0_8px_24px_-8px_oklch(0_0_0/0.6)]"
          : "shadow-[0_1px_2px_oklch(0_0_0/0.04),0_2px_8px_-2px_oklch(0_0_0/0.05)] dark:shadow-none",
        className,
      )}
    >
      {children}
    </div>
  );
}

type Tone = "strong" | "quiet" | "faint" | "on-primary" | "selection" | "destructive";

/**
 * A word or a line of text: `text` is its real copy, drawn as a rounded bar `w` Tailwind units
 * (4px) wide, about its length. It shows as words where a person acts on it: inside a target, a
 * button, a field or a fill, or marked `act` (a menu option, a control's label). Titles,
 * descriptions and body copy stay bars (cards.css, "Text").
 */
export function Bar({
  w = 12,
  tone = "quiet",
  text,
  act,
  className,
}: {
  w?: number;
  tone?: Tone;
  text: string;
  act?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      data-tone={tone}
      data-act={act || undefined}
      data-word={text}
      style={{ width: w * 4 }}
      className={cx(
        "k-bar block h-1.5 shrink-0 rounded-full",
        tone === "strong" && "bg-foreground/65",
        tone === "quiet" && "bg-foreground/22",
        tone === "faint" && "bg-foreground/10",
        tone === "on-primary" && "bg-primary-foreground/85",
        tone === "selection" && "bg-selection-ink/70",
        tone === "destructive" && "bg-destructive/70",
        className,
      )}
    />
  );
}

/** A real glyph where the glyph is the component's identity (B I U, ✓, ⌘ K, initials). */
export function Glyph({ children, className }: Children) {
  return (
    <span className={cx("text-[11px] leading-none font-medium text-foreground/75", className)}>
      {children}
    </span>
  );
}

export function Icon({
  as: Drawn,
  className,
}: {
  as: ComponentType<{ className?: string; strokeWidth?: number }>;
  className?: string;
}) {
  return (
    <Drawn className={cx("size-3.5 shrink-0 text-foreground/70", className)} strokeWidth={1.75} />
  );
}

export function Row({ children, className, style }: Children) {
  return (
    <div style={style} className={cx("flex items-center gap-2", className)}>
      {children}
    </div>
  );
}

export function Stack({ children, className, style }: Children) {
  return (
    <div style={style} className={cx("flex flex-col gap-2", className)}>
      {children}
    </div>
  );
}

export function Rule({ className, vertical }: { className?: string; vertical?: boolean }) {
  return (
    <span
      aria-hidden
      className={cx(
        "block shrink-0 bg-foreground/10",
        vertical ? "w-px self-stretch" : "h-px w-full",
        className,
      )}
    />
  );
}

// ---------------------------------------------------------------------------------------------
// Controls

type BtnKind = "primary" | "outline" | "secondary" | "ghost" | "destructive";

/** A button. Primary is the charcoal `primary`, lit from inside as the real one. */
export function Btn({
  children,
  kind = "outline",
  className,
  square,
}: Children & { kind?: BtnKind; square?: boolean }) {
  return (
    <span
      className={cx(
        "k-btn inline-flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg",
        square ? "w-7" : "px-3",
        kind === "primary" &&
          "bg-primary text-primary-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.16),inset_0_-1px_0_oklch(0_0_0/0.24),0_1px_2px_oklch(0_0_0/0.12)] [&_svg]:text-primary-foreground",
        kind === "outline" &&
          "border border-foreground/10 bg-card shadow-[0_1px_2px_oklch(0_0_0/0.05)]",
        kind === "secondary" && "bg-muted",
        kind === "destructive" &&
          "bg-destructive text-destructive-foreground [&_svg]:text-destructive-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** A text field. `focus` draws the field focus halo (the soft grey ring of the real one). */
export function Field({ children, className, focus }: Children & { focus?: boolean }) {
  return (
    <span
      className={cx(
        "k-field inline-flex h-7 shrink-0 items-center gap-2 rounded-lg border bg-card px-2.5",
        focus ? "border-foreground/30 ring-3 ring-foreground/8" : "border-foreground/12",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** A text caret, the 1px bar a focused field shows. */
export function Caret({ className }: { className?: string }) {
  return <span aria-hidden className={cx("block h-3 w-px shrink-0 bg-foreground/80", className)} />;
}

/** A switch. `on` is its state at rest; `flip` changes it on the press (thumb 180ms, 150ms back). */
export function Toggle({ on, flip, step }: { on?: boolean; flip?: boolean } & Step) {
  return (
    <span
      aria-hidden
      className="k-toggle"
      style={at(step)}
      data-on={on || undefined}
      data-flip={flip || undefined}
    >
      <span className="k-toggle-thumb" />
    </span>
  );
}

/** A checkbox: `selection` when checked, its tick revealed from the start (150ms, cut on uncheck). */
export function Check({ on, flip, step }: { on?: boolean; flip?: boolean } & Step) {
  return (
    <span
      aria-hidden
      className="k-check"
      style={at(step)}
      data-on={on || undefined}
      data-flip={flip || undefined}
    >
      <svg viewBox="0 0 12 12" className="k-check-tick">
        <path
          d="M3 6.2 5 8.2 9 4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

/** A radio: its dot scales in from 0.6 with its opacity (150ms), cut on the way out. */
export function Radio({ on, flip, step }: { on?: boolean; flip?: boolean } & Step) {
  return (
    <span
      aria-hidden
      className="k-radio"
      style={at(step)}
      data-on={on || undefined}
      data-flip={flip || undefined}
    >
      <span className="k-radio-dot" />
    </span>
  );
}

/**
 * A highlight that comes on with the press: a menu row highlighted, a tab or a pressed toggle
 * filled, a row selected. `tone` is what it fills with; `flip` makes it change on the press, `on`
 * is its state at rest; `ink` makes the bars inside follow it (strong when on: a tab, a toggle).
 * Colour changes take the component's 150ms colour transition.
 */
export function Fill({
  children,
  className,
  on,
  flip,
  step,
  ink,
  tone = "muted",
}: Children &
  Step & {
    on?: boolean;
    flip?: boolean;
    ink?: boolean;
    tone?: "muted" | "selection" | "card";
  }) {
  return (
    <span
      className={cx("k-fill", className)}
      style={at(step)}
      data-ink={ink || undefined}
      data-tone={tone}
      data-on={on || undefined}
      data-flip={flip || undefined}
    >
      {children}
    </span>
  );
}

/** An icon whose colour changes on the press (a pressed toggle's icon turns `selection` and
 *  fills, 150ms). `on` is its state at rest. */
export function Tint({
  children,
  on,
  flip,
  step,
}: Children & Step & { on?: boolean; flip?: boolean }) {
  return (
    <span
      className="k-tint inline-flex"
      style={at(step)}
      data-on={on || undefined}
      data-flip={flip || undefined}
    >
      {children}
    </span>
  );
}

/** A person's initials. Round: a circle is an avatar's identity. */
export function Avatar({ children, className }: Children) {
  return (
    <span
      className={cx(
        "k-round grid size-8 shrink-0 place-items-center rounded-full bg-muted text-[10px] font-medium text-foreground/70",
        className,
      )}
    >
      {children}
    </span>
  );
}

// ---------------------------------------------------------------------------------------------
// What moves, and when: every primitive below takes `step` (the beat it belongs to)

/** How a surface arrives and leaves, after its component (cards.css holds the values). */
export type EnterKind =
  | "menu" // DropdownMenu, ContextMenu, Popover: 100ms ease, fade + zoom 0.95 + 8px; no exit
  | "select" // Select: 150ms strong ease-out; no exit
  | "combobox" // Combobox list: 100ms ease; exits in 100ms
  | "hovercard" // HoverCard: 100ms ease; exits in 100ms
  | "tooltip" // Tooltip: 150ms ease each way
  | "dialog" // Dialog, DestructiveActionModal panel: 200ms in, 150ms out
  | "sheet" // Sheet panel: fade + 40px from its edge, 200ms ease-in-out each way
  | "drawer" // Drawer panel: from the bottom edge, 500ms on vaul's curve
  | "toast" // Toast: rises from translateY(100%), 400ms
  | "chip" // FilterBar chip: scale 0.94 → 1, 160ms in, 140ms out
  | "bubble" // Slider value bubble: 120ms each way
  | "fade" // a plain 150ms cross-fade
  | "screen" // a new screen after a navigation: fade + 6px up, 240ms strong ease-out
  | "scrim-dialog" // the dimmed page behind a dialog: 200ms in, 150ms out
  | "scrim-sheet" // behind a sheet: 100ms
  | "scrim-drawer"; // behind a drawer: 500ms

/** A surface that appears at its step. `origin` is where it grows from (Tailwind origin class). */
export function Enter({
  children,
  kind,
  className,
  origin,
  step,
}: Children & Step & { kind: EnterKind; origin?: string }) {
  return (
    <div className={cx("k-enter", origin, className)} style={at(step)} data-kind={kind}>
      {children}
    </div>
  );
}

/** Something that turns: a chevron opening (`deg`, 180 by default), 200ms; `instant` for a
 *  chevron the component swaps on the frame (Accordion). */
export function Turn({
  children,
  deg = 180,
  className,
  instant,
  step,
}: Children & Step & { deg?: number; instant?: boolean }) {
  return (
    <span
      data-instant={instant || undefined}
      className={cx("k-turn inline-flex", className)}
      style={at(step, { "--turn": `${deg}deg` } as CSSProperties)}
    >
      {children}
    </span>
  );
}

/**
 * Something that slides: a highlight, a sortable row, a pane edge, a progress fill. `x`/`y` in px.
 * `ms` is the component's own duration (200 by default; Command's highlight 140, Progress 160,
 * SortableList's reflow 420); `lift` raises it as a dragged row (scale 1.02 and a shadow, 200ms).
 */
export function Shift({
  children,
  x = 0,
  y = 0,
  ms = 200,
  lift,
  step,
  className,
}: Children & Step & { x?: number; y?: number; ms?: number; lift?: boolean }) {
  return (
    <span
      data-lift={lift || undefined}
      className={cx("k-shift block", className)}
      style={at(step, {
        "--shift-x": `${x}px`,
        "--shift-y": `${y}px`,
        "--shift-ms": `${ms}ms`,
      } as CSSProperties)}
    >
      {children}
    </span>
  );
}

/** A bar that grows, `from` → `to` (Tailwind units): typing, a progress step. */
export function Grow({
  from = 0,
  to,
  tone = "strong",
  typing,
  text,
  step,
}: Step & {
  from?: number;
  to: number;
  tone?: Tone;
  typing?: boolean;
  /** The words typed or measured. */
  text: string;
}) {
  return (
    <span
      className="k-grow block overflow-hidden"
      data-typing={typing || undefined}
      style={at(step, {
        "--grow-from": `${from * 4}px`,
        "--grow-to": `${to * 4}px`,
      } as CSSProperties)}
    >
      <Bar w={to} tone={tone} text={text} />
    </span>
  );
}

/** A region that unfolds, from no height to its own (grid 0fr → 1fr). `kind` picks the
 *  component's numbers: a field message (default), a collapsible or an accordion panel. */
export function Fold({
  children,
  className,
  kind,
  step,
}: Children & Step & { kind?: "field" | "collapsible" | "accordion" }) {
  return (
    <div className={cx("k-fold grid", className)} style={at(step)} data-kind={kind}>
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

/** An icon that becomes another (Copy → Check), as CodeBlock and Snippet swap it. */
export function Swap({ from, to, step }: Step & { from: ReactNode; to: ReactNode }) {
  return (
    <span className="k-swap" style={at(step)}>
      {from}
      {to}
    </span>
  );
}

/** Something that leaves at its step (the state the action replaces: a label a loader takes
 *  over, the screen a navigation leaves). */
export function Leave({ children, className, step }: Children & Step) {
  return (
    <div className={cx("k-leave", className)} style={at(step)}>
      {children}
    </div>
  );
}

/**
 * A target of the cursor. The page script draws ONE pointer per card and walks it through the
 * targets in step order along a curve, arriving at each step's moment:
 * - `action`: "click" (default: the pointer dips from its tip and a ring spreads), "hover" (it
 *   arrives and rests: a tooltip, a hover card, a row), "drag" (it presses, then moves by `drag`
 *   px holding the press: a slider thumb, a sortable row, a resize grip).
 * - `scale`: the press its component plays: "button" (0.97, 90ms in, 170ms out), "control" (a
 *   checkbox, radio or switch visual: 0.92, 120ms), "soft" (a toast button, a sidebar item, a
 *   grip: 0.96) or "icon" (NumberStepper's icon: 0.85, 100ms); none for a menu trigger, a dialog
 *   trigger (aria-haspopup), a link, a tab, a field.
 * - `aim`: where on the target the tip lands (Tailwind position classes for a point; the centre by
 *   default). `text`: the I-beam, for a field. `hover`: a primary Button's hover as it arrives
 *   (the fill mixes 88% with the page, 150ms).
 */
export function Press({
  children,
  className,
  step,
  action = "click",
  drag,
  aim,
  scale,
  text,
  hover,
}: Children &
  Step & {
    action?: "click" | "hover" | "drag";
    drag?: { x?: number; y?: number };
    aim?: string;
    scale?: "button" | "control" | "soft" | "icon";
    text?: boolean;
    hover?: boolean;
  }) {
  return (
    <span
      className={cx("k-press relative inline-flex", className)}
      style={at(step)}
      data-step={step ?? 0}
      data-action={action}
      data-drag={drag ? `${drag.x ?? 0},${drag.y ?? 0}` : undefined}
      data-text={text || undefined}
      data-scale={scale}
      data-hover={hover || undefined}
    >
      {children}
      <span
        aria-hidden
        data-aim
        className={cx("pointer-events-none absolute size-0", aim ?? "top-1/2 left-1/2")}
      />
    </span>
  );
}
