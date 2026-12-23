/*
 * The reader drives each home cell's state; this file owns it. A cell's state is one `State`
 * (notes.ts), and every change goes through `commit`, which redraws the picture, rewrites the
 * note's values from the state, and sets `data-on` on the cell whenever it is not at rest. The
 * motion is CSS transitions (scenes.css), so a change mid-way retargets; the only timer takes a
 * toast that has left out of the DOM.
 *
 * Each picture holds more than two states: toasts stack (three at most) and dismiss; the whole
 * palette in two axes; card → popover → dialog; valid, invalid, disabled; four tokens' faces;
 * eight Button sizes.
 */

import {
  atRest,
  BAR,
  BLUE,
  NOTES,
  REST,
  SIZES,
  SURFACES,
  TOKENS,
  type CellKey,
  type Size,
  type State,
  type Token,
} from "./notes";
import { SCALES, STEPS } from "./palette";

const PER = STEPS.length;
const PITCH: [number, number] = [8, 7];
const VALID = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface Cell {
  el: HTMLElement;
  key: CellKey;
  s: State;
  /** The picture. */
  j: HTMLElement;
  /** Components: the next toast's id. */
  ids: number;
  /** Materials: listen for a press outside the surface while it is up. */
  raised?: (up: boolean) => void;
}

const all = <T extends HTMLElement = HTMLElement>(el: ParentNode, sel: string) => [
  ...el.querySelectorAll<T>(sel),
];
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const copy = (s: State): State => ({ ...s, toasts: [...s.toasts], mono: [...s.mono] });

/** A visually hidden status line says it again (cleared first, so the same words re-announce). */
function announce(root: ParentNode, text: string) {
  const status = root.querySelector<HTMLElement>("[data-home-status]");
  if (!status) return;
  status.textContent = "";
  requestAnimationFrame(() => (status.textContent = text));
}

// ── Commit: the state, the picture, the note ────────────────────────────────────────────────

function commit(cell: Cell, next: State) {
  cell.s = next;
  VIEWS[cell.key](cell);
  note(cell);
  cell.el.toggleAttribute("data-on", !atRest(cell.key, next));
}

/** The note's values from the state. */
function note(cell: Cell) {
  const spec = NOTES[cell.key];
  for (const el of all(cell.el, "[data-home-val]")) {
    const k = el.dataset.homeVal!;
    const text = k === "name" ? spec.name(cell.s) : spec.rows[Number(k)]!.value(cell.s);
    if (el.textContent !== text) el.textContent = text;
  }
  // A swatch: the next step comes in on the layer not showing, as the shown one goes, in the same
  // frame as its text (a crossfade in place, scenes.css).
  const row = spec.rows.find((r) => r.swatch);
  for (const box of all(cell.el, "[data-home-note-swatch]")) {
    const want = row!.swatch!(cell.s);
    const [a, b] = all(box, ".home-note-chip");
    const shown = a!.hasAttribute("data-shown") ? a! : b!;
    if (shown.classList.contains(want)) continue;
    const next = shown === a ? b! : a!;
    for (const c of [...next.classList]) if (c.startsWith("bg-")) next.classList.remove(c);
    next.classList.add(want);
    shown.removeAttribute("data-shown");
    next.setAttribute("data-shown", "");
  }
}

// ── Views: what a state draws in the picture ─────────────────────────────────────────────────

const VIEWS: Record<CellKey, (cell: Cell) => void> = {
  components(cell) {
    stack(cell);
  },
  colours(cell) {
    const index = cell.s.step;
    const col = Math.floor(index / PER);
    const row = index % PER;
    for (const ring of all(cell.el, ".home-ring-move"))
      ring.style.translate = `${(col - BLUE) * PITCH[0]}px ${(row - BAR) * PITCH[1]}px`;
    for (const radio of all(cell.el, "[data-home-step]")) {
      const hit = radio.dataset.homeStep === `${SCALES[col]![0]}:${row}`;
      radio.setAttribute("aria-checked", String(hit));
      radio.tabIndex = hit ? 0 : -1;
    }
  },
  materials(cell) {
    const s = cell.s.surface;
    cell.el.dataset.surface = String(s);
    cell.raised?.(s > 0);
    for (const b of all(cell.j, '[data-home-act="lift"]'))
      b.setAttribute(
        "aria-label",
        s === 2
          ? "Dialog. Set down to card"
          : `${SURFACES[s]}. Raise to ${SURFACES[s + 1]!.toLowerCase()}`,
      );
  },
  states(cell) {
    for (const input of all<HTMLInputElement>(cell.el, "[data-home-field]")) {
      input.setAttribute("aria-invalid", String(cell.s.invalid));
      input.setAttribute("aria-describedby", `${input.id}-${cell.s.invalid ? "msg" : "rule"}`);
      input.disabled = cell.s.disabled;
    }
    for (const t of all(cell.j, '[data-home-act="disable"]')) {
      t.setAttribute("aria-pressed", String(cell.s.disabled));
      t.dataset.state = cell.s.disabled ? "on" : "off";
    }
  },
  typeface(cell) {
    const mono = cell.s.mono;
    for (const b of all(cell.j, "[data-home-token]"))
      b.setAttribute("aria-pressed", String(mono.includes(b.dataset.homeToken as Token)));
  },
  icons(cell) {
    const size = cell.s.size;
    for (const b of all(cell.j, "[data-home-size]")) {
      const hit = b.dataset.homeSize === size;
      b.setAttribute("aria-checked", String(hit));
      b.tabIndex = hit ? 0 : -1;
    }
    for (const c of all(cell.el, "[data-home-px]"))
      c.toggleAttribute("data-picked", Number(c.dataset.homePx) === SIZES[size]);
  },
};

/** Components: the stack follows the state, front first; what left it goes, then is removed. */
function stack(cell: Cell) {
  const list = cell.j.querySelector<HTMLElement>("[data-home-stack]")!;
  const tpl = cell.j.querySelector<HTMLTemplateElement>("[data-home-toast-tpl]")!;
  const ids = cell.s.toasts.map((t) => t.id);
  for (const li of all(list, "li")) {
    if (li.dataset.t?.startsWith("out")) continue;
    if (!ids.includes(Number(li.dataset.id))) leave(li, "back");
  }
  cell.s.toasts.forEach((toast, pos) => {
    let li = list.querySelector<HTMLElement>(`li[data-id="${toast.id}"]:not([data-t^="out"])`);
    if (!li) {
      li = tpl.content.firstElementChild!.cloneNode(true) as HTMLElement;
      li.dataset.id = String(toast.id);
      li.querySelector("[data-home-title]")!.textContent = toast.title;
      list.append(li);
      void li.offsetWidth; // the entering one starts under its place
    }
    li.removeAttribute("data-t");
    li.dataset.pos = String(pos);
    li.style.zIndex = String(10 - pos);
    // As sonner draws a collapsed stack: only the front toast's content shows, or takes focus.
    li.inert = pos > 0;
    if (pos > 0) li.setAttribute("aria-hidden", "true");
    else li.removeAttribute("aria-hidden");
  });
}

function leave(li: HTMLElement, how: "back" | "down") {
  li.dataset.t = `out-${how}`;
  li.inert = true;
  li.setAttribute("aria-hidden", "true");
  li.style.zIndex = "0";
  window.setTimeout(() => li.remove(), 400);
}

// ── Gestures ──────────────────────────────────────────────────────────────────────────────────

type Off = (() => void)[];
function listen<K extends keyof HTMLElementEventMap>(
  off: Off,
  target: EventTarget,
  type: K,
  fn: (event: HTMLElementEventMap[K]) => void,
) {
  target.addEventListener(type, fn as EventListener);
  off.push(() => target.removeEventListener(type, fn as EventListener));
}

/** Arrow keys over a 2-D set of radios (`cols` wide): the next index, or undefined. */
function arrow(index: number, key: string, cols: number, rows: number, byColumn: boolean) {
  // byColumn: the index runs down a column first (the palette); else along a row (the sizes).
  const col = byColumn ? Math.floor(index / rows) : index % cols;
  const row = byColumn ? index % rows : Math.floor(index / cols);
  const at = (c: number, r: number) => (byColumn ? c * rows + r : r * cols + c);
  switch (key) {
    case "ArrowLeft":
      return at(Math.max(0, col - 1), row);
    case "ArrowRight":
      return at(Math.min(cols - 1, col + 1), row);
    case "ArrowUp":
      return at(col, Math.max(0, row - 1));
    case "ArrowDown":
      return at(col, Math.min(rows - 1, row + 1));
    case "Home":
      return byColumn ? at(col, 0) : at(0, row);
    case "End":
      return byColumn ? at(col, rows - 1) : at(cols - 1, row);
  }
  return undefined;
}

/**
 * The palette step whose swatch centre is nearest a point (any scale of drawing). The palette's
 * pointer area reaches past its frame (scenes.css), so a press near the grid, or between two
 * swatches, still lands on the nearest step.
 */
function stepAt(frame: HTMLElement, x: number, y: number) {
  const r = frame.getBoundingClientRect();
  const k = r.width / frame.offsetWidth;
  // A swatch is one px narrower than its pitch; its centre is half of that in from its edge.
  const nearest = (d: number, pitch: number, n: number) =>
    clamp(Math.round((d / k - 4 - (pitch - 1) / 2) / pitch), 0, n - 1);
  return nearest(x - r.left, PITCH[0], SCALES.length) * PER + nearest(y - r.top, PITCH[1], PER);
}

function bind(cell: Cell, off: Off) {
  const { el, j } = cell;
  const set = (patch: Partial<State>) => commit(cell, { ...copy(cell.s), ...patch });

  // 01 Components ------------------------------------------------------------------------------
  for (const save of all(j, '[data-home-act="save"]'))
    listen(off, save, "click", () => {
      const toasts = [{ id: cell.ids++, title: "Changes saved" }, ...cell.s.toasts].slice(0, 3);
      set({ toasts });
      announce(j, "Changes saved");
    });
  const list = j.querySelector<HTMLElement>("[data-home-stack]");
  if (list)
    listen(off, list, "click", (e) => {
      const li = (e.target as HTMLElement).closest<HTMLElement>("[data-home-close]")?.closest("li");
      if (!li) return;
      const hadFocus = li.contains(document.activeElement);
      const id = Number(li.dataset.id);
      leave(li, "down");
      set({ toasts: cell.s.toasts.filter((t) => t.id !== id) });
      if (!hadFocus) return;
      const front = list.querySelector<HTMLElement>('li[data-pos="0"]:not([data-t^="out"])');
      (front?.querySelector<HTMLElement>("[data-home-close]") ??
        j.querySelector<HTMLElement>('[data-home-act="save"]'))!.focus();
    });

  // 02 Colours ---------------------------------------------------------------------------------
  const palette = j.querySelector<HTMLElement>("[data-home-palette]");
  if (palette) {
    const radios = all(palette, "[data-home-step]");
    const engage = (yes: boolean) => el.toggleAttribute("data-engaged", yes);
    listen(off, palette, "pointerenter", (e) => e.pointerType === "mouse" && engage(true));
    listen(off, palette, "pointerleave", (e) => {
      if (e.pointerType === "mouse" && !palette.contains(document.activeElement)) engage(false);
    });
    listen(off, palette, "focusin", () => engage(true));
    listen(off, palette, "focusout", (e) => {
      if (!palette.contains(e.relatedTarget as Node | null) && !palette.matches(":hover"))
        engage(false);
    });
    const pick = (index: number) => {
      set({ step: index });
      radios[index]?.focus({ preventScroll: true });
    };
    listen(off, palette, "click", (e) => {
      const radio = (e.target as HTMLElement).closest<HTMLElement>("[data-home-step]");
      pick(e.detail === 0 && radio ? radios.indexOf(radio) : stepAt(palette, e.clientX, e.clientY));
    });
    listen(off, palette, "keydown", (e) => {
      const next = arrow(cell.s.step, e.key, SCALES.length, PER, true);
      if (next === undefined) return;
      e.preventDefault();
      pick(next);
    });
  }

  // 03 Materials -------------------------------------------------------------------------------
  for (const lift of all(j, '[data-home-act="lift"]'))
    listen(off, lift, "click", () => {
      const surface = ((cell.s.surface + 1) % 3) as State["surface"];
      set({ surface });
      announce(j, SURFACES[surface]);
    });
  if (cell.key === "materials") {
    const down = () => {
      set({ surface: 0 });
      announce(j, SURFACES[0]);
    };
    // Esc sets it down while focus is in the cell; a press anywhere but the surface does too, and
    // is listened for only while the surface is up.
    listen(off, el, "keydown", (e) => {
      if (e.key === "Escape" && cell.s.surface) down();
    });
    const outside = (e: PointerEvent) => {
      if (!all(el, '[data-home-act="lift"]').some((b) => b.contains(e.target as Node))) down();
    };
    cell.raised = (up) => {
      if (up) document.addEventListener("pointerdown", outside);
      else document.removeEventListener("pointerdown", outside);
    };
    off.push(() => document.removeEventListener("pointerdown", outside));
  }

  // 04 States ----------------------------------------------------------------------------------
  for (const field of all<HTMLInputElement>(el, "[data-home-field]")) {
    const check = () => !VALID.test(field.value.trim());
    listen(off, field, "blur", () => set({ invalid: check() }));
    // Once invalid, the field re-checks as the reader types.
    listen(off, field, "input", () => {
      if (cell.s.invalid && !check()) set({ invalid: false });
    });
  }
  for (const t of all(j, '[data-home-act="disable"]'))
    listen(off, t, "click", () => set({ disabled: !cell.s.disabled }));

  // 05 Typeface --------------------------------------------------------------------------------
  for (const token of all(j, "[data-home-token]"))
    listen(off, token, "click", () => {
      const t = token.dataset.homeToken as Token;
      const mono = cell.s.mono.includes(t)
        ? cell.s.mono.filter((m) => m !== t)
        : TOKENS.filter((m) => m === t || cell.s.mono.includes(m));
      set({ mono });
    });

  // 06 Icons -----------------------------------------------------------------------------------
  const sizes = j.querySelector<HTMLElement>("[data-home-sizes]");
  if (sizes) {
    const radios = all(sizes, "[data-home-size]");
    const pick = (b: HTMLElement) => {
      set({ size: b.dataset.homeSize as Size });
      b.focus({ preventScroll: true });
    };
    for (const b of radios) listen(off, b, "click", () => pick(b));
    listen(off, sizes, "keydown", (e) => {
      const index = radios.findIndex((b) => b.dataset.homeSize === cell.s.size);
      const next = arrow(index, e.key, 4, 2, false);
      if (next === undefined) return;
      e.preventDefault();
      pick(radios[next]!);
    });
  }
}

// ── All cells ─────────────────────────────────────────────────────────────────────────────────

export function startCells() {
  const off: Off = [];
  for (const el of document.querySelectorAll<HTMLElement>("[data-home-cell]")) {
    const cell: Cell = {
      el,
      key: el.dataset.homeCell as CellKey,
      s: copy(REST),
      j: el.querySelector<HTMLElement>(".home-pic")!,
      ids: 1,
    };
    bind(cell, off);
  }
  return () => off.forEach((fn) => fn());
}
