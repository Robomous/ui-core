/*
 * The pointer every component card plays with: one per stage, walked through the scene's targets
 * (`[data-action]`, in `data-step` order) with the Web Animations API, so it runs off the main
 * thread and is cancelled on the frame the hover ends.
 *
 * - Travel is a gentle arc (a quadratic curve bowed 14% of the distance) on a minimum-jerk profile,
 *   10t³ − 15t⁴ + 6t⁵: the bell-shaped speed a hand has when it points at something. 520ms.
 * - A click dips the arrow from its tip to 0.8 (90ms in, 170ms out, the system's strong ease-out)
 *   and spreads a ring from the tip (450ms), at the moment the scene's state changes (cards.css:
 *   --at + step × --beat).
 * - A drag holds the dip and moves by the target's `data-drag`, then releases.
 * - Over a field the arrow becomes an I-beam.
 * - The camera eases in 1.07 toward the targets as the pointer arrives and back once it is done,
 *   so the eye goes where the interaction happens.
 */

const AT = 620; // the first press, as cards.css
const BEAT = 1000; // from one step's press to the next
const TRAVEL = 520;
const LEAD = 70; // the pointer lands this long before the press
const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

interface Target {
  step: number;
  x: number;
  y: number;
  action: "click" | "hover" | "drag";
  drag: [number, number];
  text: boolean;
}

const minJerk = (t: number) => t * t * t * (10 + t * (-15 + 6 * t));

function targetsOf(stage: HTMLElement): Target[] {
  const box = stage.getBoundingClientRect();
  // A drag is written in the drawing's px; the drawing is scaled to fit its card (0.76–1).
  const draw = stage.querySelector<HTMLElement>(".f-draw")!;
  const fit = draw.offsetWidth ? draw.getBoundingClientRect().width / draw.offsetWidth : 1;
  return [...stage.querySelectorAll<HTMLElement>("[data-action]")]
    .map((press) => {
      const aim = press.querySelector<HTMLElement>(":scope > [data-aim]")!.getBoundingClientRect();
      const [dx, dy] = (press.dataset.drag ?? "0,0").split(",").map(Number);
      return {
        step: Number(press.dataset.step ?? 0),
        x: aim.left - box.left,
        y: aim.top - box.top,
        action: (press.dataset.action ?? "click") as Target["action"],
        drag: [(dx ?? 0) * fit, (dy ?? 0) * fit] as [number, number],
        text: press.hasAttribute("data-text"),
      };
    })
    .sort((a, b) => a.step - b.step);
}

/** Points along a bowed path from a to b, eased by the minimum-jerk profile. */
function arc(a: [number, number], b: [number, number], samples = 10) {
  const [ax, ay] = a;
  const [bx, by] = b;
  const length = Math.hypot(bx - ax, by - ay) || 1;
  // Bow to the side the hand would: perpendicular, 14% of the distance.
  const cx = (ax + bx) / 2 + ((by - ay) / length) * length * 0.14;
  const cy = (ay + by) / 2 - ((bx - ax) / length) * length * 0.14;
  return Array.from({ length: samples + 1 }, (_, i) => {
    const t = minJerk(i / samples);
    const u = 1 - t;
    return [u * u * ax + 2 * u * t * cx + t * t * bx, u * u * ay + 2 * u * t * cy + t * t * by] as [
      number,
      number,
    ];
  });
}

export interface Playback {
  cancel: () => void;
}

export function playPointer(stage: HTMLElement): Playback {
  const pointer = stage.querySelector<HTMLElement>(".k-pointer")!;
  const arrow = pointer.querySelector<HTMLElement>('[data-glyph="arrow"]')!;
  const beam = pointer.querySelector<HTMLElement>('[data-glyph="text"]')!;
  const draw = stage.querySelector<HTMLElement>(".f-draw")!;
  const animations: Animation[] = [];
  const ripples: HTMLElement[] = [];
  const targets = targetsOf(stage);
  // The camera zooms the drawing 1.07 toward the targets' centre before the first press: aim at
  // where each target will be, not where it is now.
  const ZOOM = 1.07;
  const focus = targets.length
    ? [
        targets.reduce((sum, t) => sum + t.x, 0) / targets.length,
        targets.reduce((sum, t) => sum + t.y, 0) / targets.length,
      ]
    : [0, 0];
  for (const target of targets) {
    target.x = focus[0]! + (target.x - focus[0]!) * ZOOM;
    target.y = focus[1]! + (target.y - focus[1]!) * ZOOM;
    target.drag = [target.drag[0] * ZOOM, target.drag[1] * ZOOM];
  }
  const cancel = () => {
    animations.forEach((animation) => animation.cancel());
    ripples.forEach((ripple) => ripple.remove());
  };
  if (!targets.length) return { cancel };

  const { width, height } = stage.getBoundingClientRect();
  // Moves: [time, x, y]. Dips: [start, kind]. Glyph: [time, text?].
  const moves: [number, number, number][] = [];
  const dips: { at: number; hold: number }[] = [];
  const glyphs: [number, boolean][] = [[0, false]];
  let here: [number, number] = [width + 14, height * 0.82];
  let clock = 0;
  moves.push([0, ...here]);

  for (const target of targets) {
    const press = AT + target.step * BEAT;
    const land = press - LEAD;
    const leave = Math.max(clock, land - TRAVEL);
    if (leave > clock) moves.push([leave, ...here]);
    const path = arc(here, [target.x, target.y]);
    path.forEach(([x, y], i) =>
      moves.push([leave + ((land - leave) * i) / (path.length - 1), x, y]),
    );
    glyphs.push([land - 60, target.text]);
    here = [target.x, target.y];
    clock = land;
    if (target.action === "click") {
      dips.push({ at: press - 90, hold: 0 });
      clock = press + 170;
    } else if (target.action === "drag") {
      const [dx, dy] = target.drag;
      const end: [number, number] = [here[0] + dx, here[1] + dy];
      moves.push([press, ...here]);
      moves.push([press + 420, ...end]);
      dips.push({ at: press - 90, hold: 420 });
      here = end;
      clock = press + 420 + 170;
    }
  }
  const total = clock + 400;
  moves.push([total, ...here]);

  // The travel: one keyframe list, linear between the eased samples.
  const frames = moves.map(([time, x, y]) => ({
    offset: Math.min(1, time / total),
    transform: `translate(${x}px, ${y}px)`,
  }));
  animations.push(pointer.animate(frames, { duration: total, fill: "forwards", easing: "linear" }));
  animations.push(
    pointer.animate(
      [{ opacity: 0 }, { opacity: 1, offset: Math.min(1, 140 / total) }, { opacity: 1 }],
      {
        duration: total,
        fill: "forwards",
      },
    ),
  );

  // The glyph: the arrow, or the I-beam over a field.
  const shape = (wantText: boolean) =>
    glyphs.map(([time, text]) => ({
      offset: Math.min(1, time / total),
      opacity: text === wantText ? 1 : 0,
      easing: "steps(1, end)",
    }));
  const arrowFrames = shape(false);
  const beamFrames = shape(true);
  animations.push(
    arrow.animate([...arrowFrames, { offset: 1, opacity: arrowFrames.at(-1)!.opacity }], {
      duration: total,
      fill: "forwards",
    }),
  );
  animations.push(
    beam.animate([...beamFrames, { offset: 1, opacity: beamFrames.at(-1)!.opacity }], {
      duration: total,
      fill: "forwards",
    }),
  );

  // The clicks: dip from the tip, and a ring from where it points.
  for (const { at, hold } of dips) {
    for (const glyph of [arrow, beam]) {
      animations.push(
        glyph.animate(
          [
            { transform: "scale(1)", easing: EASE_OUT },
            { transform: "scale(0.8)", offset: 90 / (260 + hold), easing: "linear" },
            { transform: "scale(0.8)", offset: (90 + hold) / (260 + hold), easing: EASE_OUT },
            { transform: "scale(1)" },
          ],
          { duration: 260 + hold, delay: at, fill: "backwards" },
        ),
      );
    }
    const ripple = document.createElement("span");
    ripple.className = "k-ripple";
    stage.append(ripple);
    ripples.push(ripple);
    const position = moves.findLast(([time]) => time <= at + 90) ?? moves[0]!;
    ripple.style.left = `${position[1]}px`;
    ripple.style.top = `${position[2]}px`;
    animations.push(
      ripple.animate(
        [
          { transform: "scale(0.35)", opacity: 0.9 },
          { transform: "scale(1.6)", opacity: 0 },
        ],
        // Not "both": a ring must not wait, visible, at a click still to come.
        { duration: 450, delay: at + 90, easing: EASE_OUT, fill: "forwards" },
      ),
    );
  }

  // The camera.
  const drawBox = draw.getBoundingClientRect();
  const stageBox = stage.getBoundingClientRect();
  const fit = draw.offsetWidth ? drawBox.width / draw.offsetWidth : 1;
  const [cx, cy] = focus as [number, number];
  draw.style.transformOrigin = `${(cx - (drawBox.left - stageBox.left)) / fit}px ${(cy - (drawBox.top - stageBox.top)) / fit}px`;
  const inAt = Math.max(0, AT - 520);
  const span = total + 500;
  animations.push(
    draw.animate(
      [
        { transform: "scale(1)", offset: 0 },
        { transform: "scale(1)", offset: inAt / span, easing: "cubic-bezier(0.77, 0, 0.175, 1)" },
        { transform: `scale(${ZOOM})`, offset: AT / span },
        {
          transform: `scale(${ZOOM})`,
          offset: Math.max(AT, clock + 200) / span,
          easing: "cubic-bezier(0.77, 0, 0.175, 1)",
        },
        { transform: "scale(1)", offset: 1 },
      ],
      { duration: span, fill: "forwards" },
    ),
  );

  return { cancel };
}
