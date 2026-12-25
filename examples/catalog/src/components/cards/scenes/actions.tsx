/*
 * Component cards. Actions: each component's basic example, ONE of it, drawn with the vector kit, and
 * the interaction it plays.
 */
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BookmarkIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
} from "lucide-react";

import {
  Bar,
  Btn,
  Enter,
  Fill,
  Glyph,
  Icon,
  Leave,
  Press,
  Row,
  Sheet,
  Tint,
  type Scene,
} from "../kit";

// A toggle-group item: outline, 28px high, welded to its neighbours (they share one border).
const ITEM = "h-7 gap-1.5 border border-foreground/12 px-2";
// The counter of a ButtonGroup changes on the frame, as a re-render does (no 150ms fade).
const CUT = "col-start-1 row-start-1 duration-[0s]!";

export const scenes: Record<string, Scene> = {
  // One primary button. The pointer arrives (its hover: the fill mixes 88% with the page, 150ms)
  // and clicks (0.97, 90ms in, 170ms out).
  button: {
    draw: () => (
      <Press scale="button" hover>
        <Btn kind="primary">
          <Icon as={PlusIcon} />
          <Bar w={15} tone="on-primary" text="New project" />
        </Btn>
      </Press>
    ),
  },

  // SplitButton as it is: the labelled primary welded to a square chevron button, a seam half the
  // height in the ink at 20%. A press on either half scales the whole split (0.97, 90/170ms); the
  // chevron opens the menu (min-width 11rem, aligned to the chevron, 100ms, no exit); then the
  // pointer moves onto an option and it highlights (instant, as a menu item's focus).
  "split-button": {
    draw: () => (
      <div className="relative flex h-36 w-52 flex-col items-end pt-2">
        <Press scale="button" aim="top-1/2 right-3">
          <span className="flex">
            <Btn kind="primary" className="pr-3">
              <Bar w={9} tone="on-primary" text="Publish" />
            </Btn>
            <Btn
              kind="primary"
              square
              className="relative before:absolute before:top-1/2 before:left-0 before:h-1/2 before:w-px before:-translate-y-1/2 before:bg-current before:opacity-20"
            >
              <Icon as={ChevronDownIcon} />
            </Btn>
          </span>
        </Press>
        <Enter kind="menu" origin="origin-top-right" className="absolute top-11 right-0 z-20">
          <Sheet float className="flex w-44 flex-col p-1">
            <Row className="h-7 px-2">
              <Bar w={14} tone="strong" text="Save draft" act />
            </Row>
            <Press step={1} action="hover" className="w-full">
              <Fill flip step={1} className="h-7 w-full px-2">
                <Bar w={18} tone="strong" text="Schedule post" />
              </Fill>
            </Press>
            <Row className="h-7 px-2">
              <Bar w={12} tone="strong" text="Copy link" act />
            </Row>
          </Sheet>
        </Enter>
      </div>
    ),
  },

  // ButtonGroup as the overview draws it: an icon button, the read-only "Page 3 / 12" text on
  // muted, an icon button, welded by one shared border. The pointer clicks Next: it presses as a
  // Button does (0.97, 90ms in, 170ms out) and the counter goes 3 → 4 on the frame (a re-render;
  // the text has no motion of its own).
  "button-group": {
    draw: () => (
      <span className="flex">
        <Btn square>
          <Icon as={ChevronLeftIcon} />
        </Btn>
        <Btn className="gap-1.5 border-l-0 bg-muted!">
          <Bar w={5} text="Page" className="leading-none!" />
          <span className="inline-grid">
            <Leave className={CUT}>
              <Glyph className="tabular-nums">3 / 12</Glyph>
            </Leave>
            <Enter kind="fade" className={CUT}>
              <Glyph className="tabular-nums">4 / 12</Glyph>
            </Enter>
          </span>
        </Btn>
        <Press scale="button">
          <Btn square className="border-l-0">
            <Icon as={ChevronRightIcon} />
          </Btn>
        </Press>
      </span>
    ),
  },

  // One icon-only Toggle (an outline square around a bookmark). The pointer clicks it and the icon
  // inside changes: it turns the selection colour and fills (150ms). A toggle takes no press scale.
  toggle: {
    draw: () => (
      <Press>
        <Btn kind="outline" square className="size-9">
          <Tint flip>
            <BookmarkIcon className="size-4" strokeWidth={1.75} />
          </Tint>
        </Btn>
      </Press>
    ),
  },

  // ToggleGroup, type single, outline, spacing 0: three items welded into one bar, Left on. The
  // pointer clicks Center: the pressed fill leaves Left and arrives on Center together (150ms
  // colour transition, no sliding indicator) and the labels follow the fill.
  "toggle-group": {
    draw: () => (
      <div className="flex">
        <Fill on flip ink className={ITEM}>
          <Icon as={AlignLeftIcon} />
          <Bar w={5} text="Left" />
        </Fill>
        <Press>
          <Fill flip ink className={`${ITEM} border-l-0`}>
            <Icon as={AlignCenterIcon} />
            <Bar w={8} text="Center" />
          </Fill>
        </Press>
        <Fill ink className={`${ITEM} border-l-0`}>
          <Icon as={AlignRightIcon} />
          <Bar w={6} text="Right" />
        </Fill>
      </div>
    ),
  },
};
