/**
 * Motion for a list whose items change places, with no dependency and no
 * classes: a damped spring is simulated once and sampled into a CSS `linear()`
 * easing, and FLIP plays each move with the Web Animations API on `transform`.
 * FLIP reads each item's place in the layout before and after a change and
 * animates the difference back to zero, so the layout is always the real one
 * and only the drawing catches up.
 *
 * It animates `transform` alone, so it composes with the `translate` and
 * `scale` properties a component may use for a lifted or dragged item. An item
 * caught mid-flight starts from where it is drawn now, so a move interrupted by
 * the next one retargets instead of jumping. Under `prefers-reduced-motion:
 * reduce`, and where the Web Animations API is missing (jsdom), nothing
 * animates: every item is simply where the layout puts it.
 */

/** A spring baked into an easing: play it over `duration` with `easing`. */
export interface Spring {
  /** A CSS `linear()` easing that traces the spring from 0 to 1, overshoot included. */
  easing: string;
  /** How long the spring takes to come to rest, in milliseconds. */
  duration: number;
}

/**
 * A spring from rest at 0 to 1, simulated at 120 steps a second and sampled
 * into at most 49 `linear()` stops. Its damping ratio is
 * `damping / (2 * Math.sqrt(stiffness * mass))`: 1 never overshoots, lower
 * overshoots more.
 */
export function spring(stiffness: number, damping: number, mass = 1): Spring {
  const dt = 1 / 120;
  let x = 1;
  let v = 0;
  let t = 0;
  const samples = [0];
  while (t < 2) {
    const a = (-stiffness * x - damping * v) / mass;
    v += a * dt;
    x += v * dt;
    t += dt;
    samples.push(1 - x);
    if (Math.abs(x) < 0.0008 && Math.abs(v) < 0.01) break;
  }
  const step = Math.max(1, Math.ceil(samples.length / 48));
  const points: number[] = [];
  for (let i = 0; i < samples.length; i += step) points.push(samples[i]!);
  points.push(1);
  return {
    easing: `linear(${points.map((p) => Number(p.toFixed(4))).join(", ")})`,
    duration: Math.round(t * 1000),
  };
}

/** Items making room for another: damped enough not to wobble (ratio about 0.83). */
export const REFLOW = spring(420, 34);
/** A dropped item settling into its slot: a small overshoot, the end of a throw (ratio about 0.66). */
export const SETTLE = spring(520, 30);
/** The ease-out of an item leaving: fast, then gentle. */
const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
/** How long a removed item takes to leave, in milliseconds. */
const EXIT_MS = 180;
/** The id FLIP gives its animations, so it cancels only its own. */
const FLIP_ID = "reorder-flip";

/** Whether the reader asked for less motion. False where it can't be asked. */
export function prefersReducedMotion(view: Window | null | undefined): boolean {
  return Boolean(view?.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

const canAnimate = (el: Element) => typeof (el as HTMLElement).animate === "function";

/** An item's place in its offset parent's layout, which no transform changes. */
export interface Place {
  x: number;
  y: number;
  width: number;
  height: number;
}

const placeOf = (el: HTMLElement): Place => ({
  x: el.offsetLeft,
  y: el.offsetTop,
  width: el.offsetWidth,
  height: el.offsetHeight,
});

/** How far a running animation draws the element from its place, from its computed `transform`. */
function drawnOffset(el: HTMLElement): { x: number; y: number } {
  const value = el.ownerDocument.defaultView?.getComputedStyle(el).transform;
  if (!value || value === "none" || typeof DOMMatrixReadOnly === "undefined") return { x: 0, y: 0 };
  const matrix = new DOMMatrixReadOnly(value);
  return { x: matrix.m41, y: matrix.m42 };
}

/** The centre of an element as drawn, in viewport pixels. */
export interface Point {
  x: number;
  y: number;
}

export interface FlipOptions {
  /** The items to animate, in the list now. */
  items: () => Iterable<HTMLElement>;
  /** Items to leave where they are drawn, like the one a pointer is carrying. */
  skip?: (el: HTMLElement) => boolean;
}

/**
 * FLIP over a list's items. Call `snapshot()` while the layout is the one the
 * reader sees, and `play()` once the DOM has its new order: each item animates
 * from where it was drawn to its new place, and the new layout becomes the
 * snapshot. `play({ settle })` lands one item from where a pointer left it,
 * with the bouncier spring.
 */
export function createFlip(root: HTMLElement, { items, skip }: FlipOptions) {
  let last = new Map<HTMLElement, Place>();

  const measure = () => {
    const places = new Map<HTMLElement, Place>();
    for (const el of items()) if (el.isConnected && root.contains(el)) places.set(el, placeOf(el));
    return places;
  };

  return {
    /** Remembers where every item is now. */
    snapshot() {
      last = measure();
    },
    /** Where an item was at the last snapshot, even after it left the page. */
    lastPlace: (el: HTMLElement) => last.get(el),
    /** The items of the last snapshot, in the order the page had them. */
    lastItems: () => [...last.keys()],
    /** Animates every item from where it was drawn to where it is now. */
    play({ settle }: { settle?: { el: HTMLElement; from: Point } } = {}) {
      const next = measure();
      const reduce = prefersReducedMotion(root.ownerDocument.defaultView);
      // Read everything first, then write, so the browser lays the list out once.
      const moves: { el: HTMLElement; dx: number; dy: number; landing: boolean }[] = [];
      for (const [el, now] of next) {
        if (skip?.(el) || !canAnimate(el)) continue;
        const drawn = drawnOffset(el);
        if (settle?.el === el) {
          // Its centre, where the layout puts it now, against where it was let go.
          const rect = el.getBoundingClientRect();
          moves.push({
            el,
            dx: settle.from.x - (rect.left + rect.width / 2 - drawn.x),
            dy: settle.from.y - (rect.top + rect.height / 2 - drawn.y),
            landing: true,
          });
          continue;
        }
        const before = last.get(el);
        if (!before) continue;
        moves.push({
          el,
          dx: before.x + drawn.x - now.x,
          dy: before.y + drawn.y - now.y,
          landing: false,
        });
      }
      for (const { el, dx, dy, landing } of moves) {
        for (const animation of el.getAnimations())
          if (animation.id === FLIP_ID) animation.cancel();
        if (reduce || (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5)) continue;
        const { duration, easing } = landing ? SETTLE : REFLOW;
        const animation = el.animate(
          [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
          { duration, easing },
        );
        animation.id = FLIP_ID;
      }
      last = next;
    },
  };
}

/**
 * The exit of an item that left the list: an inert copy, drawn where the item
 * was, fades and slides out above the items closing the gap, so the list never
 * waits for it and nothing jumps. `place` is the item's last place in `host`'s
 * layout, as `createFlip` remembered it. Nothing happens under reduced motion.
 */
export function exitCopy(item: HTMLElement, place: Place, host: HTMLElement) {
  if (!canAnimate(host) || prefersReducedMotion(host.ownerDocument.defaultView)) return;
  const copy = item.cloneNode(true) as HTMLElement;
  for (const el of [copy, ...copy.querySelectorAll<HTMLElement>("[id], [data-slot], [role]")]) {
    el.removeAttribute("id");
    el.removeAttribute("data-slot");
    el.removeAttribute("role");
  }
  copy.setAttribute("aria-hidden", "true");
  copy.inert = true;
  copy.dataset.exiting = "";
  Object.assign(copy.style, {
    position: "absolute",
    left: `${place.x}px`,
    top: `${place.y}px`,
    width: `${place.width}px`,
    height: `${place.height}px`,
    margin: "0",
    pointerEvents: "none",
  });
  host.append(copy);
  const remove = () => copy.remove();
  copy
    .animate(
      [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: "translateX(16px) scale(0.97)" },
      ],
      { duration: EXIT_MS, easing: EASE_OUT, fill: "forwards" },
    )
    .finished.then(remove, remove);
}
