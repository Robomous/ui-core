/**
 * The interaction of an empty state the reader fills by hand: Empty's
 * silhouette (`EmptyGhost`) takes a dropped file, one of its slots
 * (`EmptyGhostSlot`) takes a record dragged onto it (`EmptyDragItem`), and a
 * key pressed inside `Empty` does what a button does. It holds the drag state,
 * the keys, the arrival and focus, and no styling. `src/components/empty.tsx`
 * renders it.
 *
 * It is our own code (ADR 0001, section 1, step 6): no Radix, Base UI, cmdk or
 * vaul primitive is a drop target, and UI SDK has no public drop-target block.
 * Its file input (`@ui-sdk/core/file-input`) is a ready component that holds a
 * list of files as its value, which an empty state does not have, and its
 * reorder (`createReorder`) moves items within one list.
 *
 * - **Drag never is the only path.** Native drag and drop is unreliable on
 *   touch and absent from the keyboard, so every drop has a button beside it
 *   and, where it fits, a key (`shortcutFor`). The silhouette is decorative.
 * - **Files.** A drag shows its MIME types but not its file names until the
 *   drop, so any file drag lights the target, and the drop sorts the files by
 *   `accept` (the syntax of `<input accept>`). While a file target is on the
 *   page, a file dropped beside it does nothing, instead of the browser opening
 *   it and leaving the page (`guardFileDrops`).
 * - **Records** travel under their own MIME type (`RECORD_TYPE`), so a slot
 *   ignores text dragged from elsewhere on the page.
 * - **Hovering** is tracked without flicker as the drag crosses the target's
 *   children (`createDragTracker`).
 * - **Arrival.** A slot that fills pops into place once: 180 ms of opacity and
 *   a 4% scale on the strong ease-out. Under reduced motion it appears at once.
 * - **Focus.** A record that leaves the page while focused hands focus to its
 *   next sibling, so the keyboard never falls back to the top of the page.
 */

/** The MIME type a dragged record travels under. Its value is the record's key. */
export const RECORD_TYPE = "application/x-robomous-record";

/** The strong ease-out of every entrance here. */
export const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

type FileLike = { name: string; type: string };

/**
 * Whether a file matches `accept`, written as `<input accept>` is: a
 * comma-separated list of extensions (`.yaml`), MIME types (`text/plain`) and
 * wildcards (`image/*`). An empty `accept` takes every file.
 */
export function acceptsFile(file: FileLike, accept: string | undefined): boolean {
  const tokens = (accept ?? "")
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return tokens.some((token) => {
    if (token.startsWith(".")) return name.endsWith(token);
    if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));
    return type === token;
  });
}

/** What a drag carries, as far as a target can tell before the drop. */
export function dragKind(dataTransfer: DataTransfer | null): "files" | "record" | null {
  const types = Array.from(dataTransfer?.types ?? []);
  if (types.includes("Files")) return "files";
  if (types.includes(RECORD_TYPE)) return "record";
  return null;
}

/** Starts dragging a record: its key under `RECORD_TYPE`, and as text for anywhere else. */
export function startRecordDrag(dataTransfer: DataTransfer, value: string): void {
  dataTransfer.setData(RECORD_TYPE, value);
  dataTransfer.setData("text/plain", value);
  dataTransfer.effectAllowed = "copyMove";
}

/** The files of a drop, sorted by `accept`. */
export function sortFiles(
  files: ArrayLike<File> | null | undefined,
  accept: string | undefined,
): { accepted: File[]; rejected: File[] } {
  const accepted: File[] = [];
  const rejected: File[] = [];
  for (const file of Array.from(files ?? [])) {
    (acceptsFile(file, accept) ? accepted : rejected).push(file);
  }
  return { accepted, rejected };
}

/**
 * Tracks whether a drag is over a target without flickering as it crosses the
 * target's children: `dragenter` on a child comes before `dragleave` on the
 * node it left, so the set of entered nodes empties only when the drag leaves
 * for good. Safari reports no `relatedTarget` on drag events, which rules that
 * approach out.
 */
export function createDragTracker(onChange: (over: boolean) => void) {
  const entered = new Set<EventTarget>();
  return {
    enter(target: EventTarget | null) {
      if (!target) return;
      if (entered.size === 0) onChange(true);
      entered.add(target);
    },
    leave(target: EventTarget | null) {
      if (!target || !entered.delete(target)) return;
      if (entered.size === 0) onChange(false);
    },
    reset() {
      if (entered.size === 0) return;
      entered.clear();
      onChange(false);
    },
  };
}

const claimed = new WeakSet<object>();

/**
 * Marks a drop as handled by the innermost target (a slot), so a target around
 * it (the silhouette) lets it be. Pass the native event.
 */
export function claim(event: Event): void {
  claimed.add(event);
}

/** Whether a target inside already handled the drop. */
export function isClaimed(event: Event): boolean {
  return claimed.has(event);
}

let guards = 0;
// A target that took the drag already prevented its default, and a native file input takes a
// drop by its default; anywhere else, the drop is refused, and the cursor says so ("none")
// rather than promising a copy.
const isFileInput = (target: EventTarget | null) =>
  typeof HTMLInputElement !== "undefined" &&
  target instanceof HTMLInputElement &&
  target.type === "file";
const refuse = (event: DragEvent) => {
  if (event.defaultPrevented || dragKind(event.dataTransfer) !== "files") return;
  if (isFileInput(event.target)) return;
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = "none";
};

/**
 * While any file target is mounted, a file dropped anywhere else on the page
 * does nothing, instead of the browser opening it and leaving the page.
 * Reference-counted: returns a release.
 */
export function guardFileDrops(): () => void {
  if (typeof window === "undefined") return () => {};
  if (guards++ === 0) {
    window.addEventListener("dragover", refuse);
    window.addEventListener("drop", refuse);
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--guards === 0) {
      window.removeEventListener("dragover", refuse);
      window.removeEventListener("drop", refuse);
    }
  };
}

/** Keys that run an action, by `KeyboardEvent.key`. A letter matches either case. */
export type Shortcuts<E> = Partial<Record<string, (event: E) => void>>;

type KeyLike = {
  key: string;
  target: EventTarget | null;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  repeat: boolean;
  defaultPrevented: boolean;
};

/** Whether the reader is typing into the element, where a letter or Backspace is text. */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (typeof HTMLElement === "undefined" || !(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) return true;
  if (!(target instanceof HTMLInputElement)) return false;
  // Buttons, boxes and ranges take no text, so a key pressed on them is free.
  return !/^(button|checkbox|color|file|hidden|image|radio|range|reset|submit)$/.test(target.type);
}

/**
 * The action a key runs, or `undefined` when it runs none: the key is not
 * mapped, a modifier is held (so ⌘N and Ctrl+Backspace keep their meaning), the
 * key repeats, the reader is typing, or another handler already took it.
 */
export function shortcutFor<E extends KeyLike>(
  event: E,
  shortcuts: Shortcuts<E> | undefined,
): ((event: E) => void) | undefined {
  if (!shortcuts || event.defaultPrevented || event.repeat) return undefined;
  if (event.altKey || event.ctrlKey || event.metaKey) return undefined;
  if (isTypingTarget(event.target)) return undefined;
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  for (const [name, run] of Object.entries(shortcuts)) {
    if (!run) continue;
    if ((name.length === 1 ? name.toLowerCase() : name) === key) return run;
  }
  return undefined;
}

/** Whether the reader asked the system for less motion. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Plays a filled slot's arrival: it pops into place from 96% and transparent,
 * in 180 ms on the strong ease-out. Transform and opacity only, so it
 * composites without layout. Under reduced motion, and where the Web Animations
 * API is missing, the slot appears at once and this returns `null`.
 */
export function arrive(el: HTMLElement): Animation | null {
  if (prefersReducedMotion() || typeof el.animate !== "function") return null;
  return el.animate(
    [
      { opacity: 0, transform: "scale(0.96)" },
      { opacity: 1, transform: "none" },
    ],
    {
      duration: 180,
      easing: EASE_OUT,
    },
  );
}

/**
 * Where focus goes when `from` leaves the page while focused: the next element
 * matching `selector` inside `scope`, else the previous one, else the first
 * focusable element in `scope`. Call it before `from` is removed.
 */
export function focusAfterRemoval(from: HTMLElement, scope: Element | null, selector: string) {
  if (!scope || from.ownerDocument.activeElement !== from) return;
  const peers = Array.from(scope.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => el !== from && !el.hasAttribute("disabled"),
  );
  const after = peers.find(
    (el) => from.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING,
  );
  const target =
    after ??
    peers.at(-1) ??
    Array.from(
      scope.querySelectorAll<HTMLElement>(
        "button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex='-1'])",
      ),
    ).find((el) => el !== from && !from.contains(el));
  target?.focus();
}
