/*
 * A component card's stage: a square soft grey stage with the scene's drawing centred in it (the
 * card's title and description sit under it, outside) and the pointer the page walks through the
 * scene's targets (pointer.ts). The page sets `data-phase` on the stage; cards.css turns it into
 * each component's own motion.
 */
import type { Scene } from "./kit";

/** The pointer: an arrow in the page's ink outlined in its background, and an I-beam for fields. */
function Pointer() {
  return (
    <div aria-hidden className="k-pointer">
      <svg data-glyph="arrow" viewBox="0 0 17 22" className="k-pointer-glyph">
        <path
          d="M2.2 1.6v15.9l4.1-3.9 2.7 6.2 2.9-1.3-2.7-6.1h5.7Z"
          fill="var(--foreground)"
          stroke="var(--background)"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
      <svg data-glyph="text" viewBox="0 0 10 20" className="k-pointer-glyph" style={{ opacity: 0 }}>
        <path
          d="M2 1.5c1.6 0 2.4.6 3 1.4.6-.8 1.4-1.4 3-1.4M5 2.9v14.2M2 18.5c1.6 0 2.4-.6 3-1.4.6.8 1.4 1.4 3 1.4M3.3 10h3.4"
          fill="none"
          stroke="var(--background)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M2 1.5c1.6 0 2.4.6 3 1.4.6-.8 1.4-1.4 3-1.4M5 2.9v14.2M2 18.5c1.6 0 2.4-.6 3-1.4.6.8 1.4 1.4 3 1.4M3.3 10h3.4"
          fill="none"
          stroke="var(--foreground)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function Stage({ scene }: { scene: Scene }) {
  return (
    <div
      data-stage
      // Rendered at rest: the end state of the scene, so the picture is right before any script.
      data-phase="done"
      className="f-stage relative flex aspect-[8/5] items-center justify-center overflow-hidden bg-muted/70 ring-1 ring-foreground/5 ring-inset dark:bg-background"
    >
      <div className="f-draw">{scene.draw()}</div>
      <Pointer />
    </div>
  );
}
