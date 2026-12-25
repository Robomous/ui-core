/*
 * Build-time helpers that turn a scene's pointer program into CSS keyframes, so a scene is one CSS
 * timeline driven by `data-play` on its cell.
 *
 * The pointer moves on a gentle arc bowed 14% of the distance, on a minimum-jerk profile
 * (10t³ − 15t⁴ + 6t⁵), 520ms; a click dips the glyph from its tip to 0.8 (90ms in, 170ms out, the
 * strong ease-out) and spreads a 450ms ring from the tip at the press; a drag holds the dip (no
 * ring) and moves in a straight ease-in-out.
 *
 * Base styles are the END state (the pointer at its last point); the keyframes, applied only
 * under `[data-play]`, start from the first point and fill `both`.
 */

export type Pt = [number, number];

export const TRAVEL = 520;
export const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
export const EASE_IN_OUT = "cubic-bezier(0.77, 0, 0.175, 1)";

export interface Move {
  /** When the move starts, ms. */
  at: number;
  to: Pt;
  /** Default TRAVEL; a drag is shorter. */
  dur?: number;
  /** A drag: straight, eased in-out, with the glyph held down (see `Click.hold`). */
  drag?: boolean;
}
export interface Click {
  /** The press: the state changes and the ring starts here. The dip starts 90ms earlier. */
  at: number;
  /** A drag holds the dip this long before releasing. */
  hold?: number;
}
export interface Program {
  id: string;
  from: Pt;
  moves: Move[];
  clicks: Click[];
  /** The glyph over time: [ms, true = I-beam]. Starts as the first entry, or the arrow. */
  glyph?: [number, boolean][];
  total: number;
  /** The pointer fades in over its first 140ms (it arrives from off the drawing). */
  fadeIn?: boolean;
  /** When its work is done the pointer fades out (200ms) from this moment: at rest it is gone. */
  fadeOutAt?: number;
  /** False: a click is the dip alone, no ring spreads from the tip. */
  rings?: boolean;
}

const minJerk = (t: number) => t * t * t * (10 + t * (-15 + 6 * t));
const pct = (t: number, total: number) => `${Math.min(100, (t / total) * 100).toFixed(3)}%`;
const px = (n: number) => `${Math.round(n * 10) / 10}px`;

/** Where the pointer is at time t (for placing rings). */
export function track(p: Program) {
  // [time, x, y, easing-to-next?]
  const frames: [number, number, number, string?][] = [[0, ...p.from]];
  let here = p.from;
  for (const move of p.moves) {
    const dur = move.dur ?? TRAVEL;
    frames.push([move.at, ...here]);
    if (move.drag) {
      frames[frames.length - 1]![3] = EASE_IN_OUT;
      frames.push([move.at + dur, ...move.to]);
    } else {
      const [ax, ay] = here;
      const [bx, by] = move.to;
      const length = Math.hypot(bx - ax, by - ay) || 1;
      const cx = (ax + bx) / 2 + ((by - ay) / length) * length * 0.14;
      const cy = (ay + by) / 2 - ((bx - ax) / length) * length * 0.14;
      const samples = 12;
      for (let i = 1; i <= samples; i++) {
        const t = minJerk(i / samples);
        const u = 1 - t;
        frames.push([
          move.at + (dur * i) / samples,
          u * u * ax + 2 * u * t * cx + t * t * bx,
          u * u * ay + 2 * u * t * cy + t * t * by,
        ]);
      }
    }
    here = move.to;
  }
  frames.push([p.total, ...here]);
  const at = (time: number): Pt => {
    const prev = frames.findLast(([t]) => t <= time) ?? frames[0]!;
    return [prev[1], prev[2]];
  };
  return { frames, end: here, at };
}

/** The keyframes and play rules of one pointer, wrapped for reduced motion. */
export function pointerCss(p: Program, scope = "[data-play]") {
  const { frames } = track(p);
  const sel = `${scope} [data-ptr="${p.id}"]`;
  const name = `home-${p.id}`;
  const out: string[] = [];

  out.push(
    `@keyframes ${name}-move {${frames
      .map(
        ([t, x, y, ease]) =>
          `${pct(t, p.total)}{transform:translate(${px(x)},${px(y)});animation-timing-function:${ease ?? "linear"}}`,
      )
      .join("")}}`,
  );

  // The dip: scale from the tip, 0.8 at the press, back in 170ms after any hold.
  const dips: string[] = [`0%{scale:1}`];
  for (const click of p.clicks) {
    const hold = click.hold ?? 0;
    dips.push(`${pct(click.at - 90, p.total)}{scale:1;animation-timing-function:${EASE_OUT}}`);
    dips.push(`${pct(click.at, p.total)}{scale:0.8}`);
    dips.push(`${pct(click.at + hold, p.total)}{scale:0.8;animation-timing-function:${EASE_OUT}}`);
    dips.push(`${pct(click.at + hold + 170, p.total)}{scale:1}`);
  }
  dips.push(`100%{scale:1}`);
  out.push(`@keyframes ${name}-dip {${dips.join("")}}`);

  // The glyph: arrow or I-beam, switched on the frame.
  const glyph = p.glyph ?? [[0, false]];
  const shape = (text: boolean) => {
    const keys: string[] = [];
    glyph.forEach(([t, isText], i) => {
      const o = isText === text ? 1 : 0;
      if (i > 0) {
        const prev = glyph[i - 1]![1] === text ? 1 : 0;
        keys.push(`${pct(Math.max(0, t - 1), p.total)}{opacity:${prev}}`);
      }
      keys.push(`${pct(t, p.total)}{opacity:${o}}`);
    });
    keys.push(`100%{opacity:${glyph.at(-1)![1] === text ? 1 : 0}}`);
    return keys.join("");
  };
  out.push(`@keyframes ${name}-arrow {${shape(false)}}`);
  out.push(`@keyframes ${name}-beam {${shape(true)}}`);

  // Its presence: in over 140ms as it arrives, out over 200ms once it is done.
  const vis: string[] = [`0%{opacity:${p.fadeIn ? 0 : 1}}`];
  if (p.fadeIn) vis.push(`${pct(140, p.total)}{opacity:1}`);
  if (p.fadeOutAt !== undefined) {
    vis.push(`${pct(p.fadeOutAt, p.total)}{opacity:1}`);
    vis.push(`${pct(p.fadeOutAt + 200, p.total)}{opacity:0}`);
  }
  vis.push(`100%{opacity:${p.fadeOutAt !== undefined ? 0 : 1}}`);
  out.push(`@keyframes ${name}-vis {${vis.join("")}}`);

  const T = `${p.total}ms`;
  out.push(`${sel}{animation:${name}-move ${T} linear both,${name}-vis ${T} linear both}`);
  out.push(
    `${sel} [data-glyph="arrow"]{animation:${name}-dip ${T} linear both,${name}-arrow ${T} linear both}`,
  );
  out.push(
    `${sel} [data-glyph="text"]{animation:${name}-dip ${T} linear both,${name}-beam ${T} linear both}`,
  );
  // A ring marks a click; a drag has none (it would stay behind as the tip moves on): its hold is
  // the dip.
  p.clicks.forEach((click, i) => {
    if (click.hold || p.rings === false) return;
    out.push(
      `${scope} [data-ring="${p.id}-${i}"]{animation:home-ring 450ms ${EASE_OUT} ${click.at}ms forwards}`,
    );
  });
  return `@media (prefers-reduced-motion: no-preference){${out.join("\n")}}`;
}

/** The rings' places: where the pointer is at each press. */
export function ringsOf(p: Program) {
  const { at } = track(p);
  return p.clicks.flatMap((click, i) =>
    click.hold || p.rings === false ? [] : [{ key: `${p.id}-${i}`, at: at(click.at) }],
  );
}
