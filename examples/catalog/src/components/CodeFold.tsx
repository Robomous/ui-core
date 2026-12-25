import { ShowMore, ShowMoreContent, ShowMoreTrigger } from "@robomous/ui-core";
import { useRef, type ReactNode } from "react";

import { FOLD_LINES, FOLD_REVEAL } from "@/lib/fold";

/** What ends the follow on a close: the reader took the scroll into their own hands. */
const ENDERS = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

/** The bottom edge of the header that sticks to the top of the viewport, in viewport px. */
function stickyTop(): number {
  const header = document.querySelector<HTMLElement>(".sheet-header");
  if (!header || getComputedStyle(header).position !== "sticky") return 0;
  return Math.max(0, header.getBoundingClientRect().bottom);
}

/**
 * After a close, keeps the folded card's foot (the fade and the label) in view. The reader pressed
 * "Collapse" at the end of a long file, so the block shrinks upward away from them; on each frame of
 * the collapse, once the foot would pass under the header, the page scrolls up by just as much, so
 * the label stops `FOLD_REVEAL` px below the header and nothing scrolls while it is in view. An
 * instant scroll each frame, in the frame whose height it corrects (`requestAnimationFrame` runs
 * after the animation's value is applied, before paint); under reduced motion ShowMore collapses at
 * once and the first frame corrects it in one step. The browser's own scroll anchoring is off
 * meanwhile, so the two do not correct the same frame; a reopen or the reader's own scroll ends it.
 */
function keepInView(fold: HTMLElement) {
  const content = fold.querySelector<HTMLElement>('[data-slot="show-more-content"]');
  const root = document.documentElement;
  const previous = root.style.overflowAnchor;
  root.style.overflowAnchor = "none";
  let frame = 0;
  let frames = 0;
  let ended = false;
  const end = () => {
    if (ended) return;
    ended = true;
    cancelAnimationFrame(frame);
    root.style.overflowAnchor = previous;
    for (const name of ENDERS) window.removeEventListener(name, end);
  };
  const moving = () =>
    content !== null &&
    (content.hasAttribute("data-moving") ||
      content.getAnimations().some((animation) => animation.playState === "running"));
  const loop = () => {
    if (fold.dataset.state !== "closed") return end();
    const shortfall =
      stickyTop() + Math.min(FOLD_REVEAL, fold.offsetHeight) - fold.getBoundingClientRect().bottom;
    if (shortfall > 0.5) window.scrollBy({ top: -shortfall, behavior: "instant" });
    frames += 1;
    // Two frames at least: the first may run before the collapse has started.
    if (frames < 2 || moving()) frame = requestAnimationFrame(loop);
    else end();
  };
  for (const name of ENDERS) window.addEventListener(name, end, { passive: true });
  frame = requestAnimationFrame(loop);
}

interface Props {
  lines: number;
  children?: ReactNode;
}

/**
 * A long code sample folded with the package's ShowMore. The highlighted code is rendered on the
 * server and arrives as children; the fold's height is `--code-fold` (global.css), twelve lines,
 * the code's padding and the label's row. Short code never gets here: Preview.astro and
 * CodeBlock.astro decide from the line count on the server, so no fold offers a control that shows
 * nothing. The file's bar, with copy, stays outside, in the Astro markup.
 *
 * Folded, the label sits at the end of the fade, and the fade and the label are one control. Open,
 * the control is not sticky (`anchor={false}`): it sits in the flow after the last line, inside the
 * card, and a close keeps the folded card in view itself (`keepInView`).
 */
export default function CodeFold({ lines, children }: Props) {
  const fold = useRef<HTMLDivElement>(null);
  return (
    <ShowMore
      ref={fold}
      anchor={false}
      className="code-fold"
      onOpenChange={(open) => {
        if (!open && fold.current) keepInView(fold.current);
      }}
    >
      <ShowMoreContent collapsedHeight="var(--code-fold)">{children}</ShowMoreContent>
      <ShowMoreTrigger
        className="code-fold-toggle"
        moreLabel={
          <span className="code-fold-label">
            <span>Show all</span>{" "}
            <span className="code-fold-count tabular-nums">{lines} lines</span>
          </span>
        }
        lessLabel={
          <span className="code-fold-label">
            <span>Collapse</span>{" "}
            <span className="code-fold-count tabular-nums">to {FOLD_LINES} lines</span>
          </span>
        }
      />
    </ShowMore>
  );
}
