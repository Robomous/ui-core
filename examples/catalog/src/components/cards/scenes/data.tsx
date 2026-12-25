/*
 * Component cards. data: each component's basic example, ONE of it, drawn with the vector kit, and the
 * interaction it plays.
 */
import {
  CheckIcon,
  CopyIcon,
  FileCodeIcon,
  FileTextIcon,
  Loader2Icon,
  MailIcon,
  TagIcon,
  UploadIcon,
  UserIcon,
  XIcon,
} from "lucide-react";

import {
  Bar,
  Btn,
  Enter,
  Fill,
  Icon,
  Leave,
  Press,
  Row,
  Shift,
  Sheet,
  Stack,
  Swap,
  cx,
  type Scene,
} from "../kit";

/** The copy button of CodeBlock and Snippet: Copy becomes a success-coloured Check on the press. */
function CopyButton() {
  return (
    <Press scale="button">
      <Btn kind="ghost" square>
        <Swap
          from={<Icon as={CopyIcon} />}
          to={<CheckIcon className="size-3.5 text-success" strokeWidth={1.75} />}
        />
      </Btn>
    </Press>
  );
}

/** A line number of a code block: real digits, set in mono. */
function LineNo({ n }: { n: number }) {
  return (
    <span className="w-2 shrink-0 text-right font-mono text-[9px] leading-none text-foreground/30">
      {n}
    </span>
  );
}

/** A status badge of the table: a square chip with its word as a bar, in the badge's own role. */
function Chip({ className, ink, word }: { className: string; ink: string; word: string }) {
  return (
    <span className={cx("inline-flex h-4 w-9 items-center justify-center", className)}>
      <span
        aria-hidden
        data-tone="strong"
        data-word={word}
        className={cx("k-bar block h-1.5 w-4 rounded-full", ink)}
      />
    </span>
  );
}

/** A table's selection circle (the real checkboxes are round). */
function Dot({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cx("k-round relative size-3 rounded-full border bg-card", className)}
    />
  );
}

const COLUMNS = "grid h-6 w-full grid-cols-[12px_auto_auto_1fr] items-center gap-2.5 px-3";

export const scenes: Record<string, Scene> = {
  // A titled surface with a body and a footer band holding the context and two actions. The
  // pointer clicks the footer's primary action (Button press: 0.97, 90ms in, 170ms out); the card
  // itself does not move.
  card: {
    draw: () => (
      <Sheet className="flex w-56 flex-col">
        <Stack className="gap-3 p-3.5">
          <Stack className="gap-1.5">
            <Bar w={18} tone="strong" text="Invite people" />
            <Bar w={25} tone="faint" text="They'll get an email" />
          </Stack>
          <Stack className="gap-1.5">
            <Bar w={29} text="Invite by email or link" />
            <Bar w={28} text="Links expire in 7 days" />
          </Stack>
        </Stack>
        <Row className="justify-between border-t border-foreground/8 bg-muted/50 px-3.5 py-2.5">
          <Bar w={10} tone="faint" text="3 people" />
          <Row className="gap-1.5">
            <Btn kind="outline">
              <Bar w={8} tone="strong" text="Cancel" />
            </Btn>
            <Press scale="button">
              <Btn kind="primary">
                <Bar w={5} tone="on-primary" text="Send" />
              </Btn>
            </Press>
          </Row>
        </Row>
      </Sheet>
    ),
  },

  // ONE outline item: a muted icon tile, title and description, a trailing action. Step 0: the
  // pointer hovers the row and it fills with `muted` (colour transition; the real one is 100ms, the
  // kit's Fill takes 150ms). Step 1: it moves on to the action and clicks it (0.97, 90/170ms).
  item: {
    draw: () => (
      <div className="relative flex w-56 items-center gap-2.5 border border-foreground/12 bg-card px-3 py-2.5">
        <Fill flip className="absolute inset-0" />
        <Press action="hover" className="absolute! inset-0" aim="top-1/2 left-[45%]" />
        <span className="relative grid size-10 shrink-0 place-items-center bg-muted">
          <Icon as={FileTextIcon} className="size-4" />
        </span>
        <Stack className="relative gap-1.5">
          <Bar w={12} tone="strong" text="Q3 report" />
          <Bar w={16} tone="faint" text="Edited 2h ago" />
        </Stack>
        <Press step={1} scale="button" className="ml-auto">
          <Btn kind="outline" className="h-6 px-2">
            <Bar w={5} tone="strong" text="Open" />
          </Btn>
        </Press>
      </div>
    ),
  },

  // A Table in its frame: a muted tray with a title and a count, then the table: a header row
  // (icon + label per column) over three rows (selection circle, name, badge, email). The pointer
  // hovers the middle row and its tint comes on at once, as the real row's (no transition).
  "data-table": {
    draw: () => (
      <div className="flex w-56 flex-col bg-muted/70 p-1.5 ring-1 ring-foreground/5">
        <Row className="h-5 justify-between px-1.5">
          <Bar w={9} tone="strong" text="Members" />
          <Bar w={9} tone="faint" text="3 total" />
        </Row>
        <div className="flex flex-col border border-foreground/8 bg-card">
          <div className={cx(COLUMNS, "bg-muted/40")}>
            <Dot className="border-foreground/20" />
            <Row className="gap-1">
              <Icon as={UserIcon} className="size-3 text-foreground/45" />
              <Bar w={5} tone="quiet" text="Name" />
            </Row>
            <Row className="gap-1">
              <Icon as={TagIcon} className="size-3 text-foreground/45" />
              <Bar w={5} tone="quiet" text="Role" />
            </Row>
            <Row className="gap-1">
              <Icon as={MailIcon} className="size-3 text-foreground/45" />
              <Bar w={6} tone="quiet" text="Email" />
            </Row>
          </div>
          {[0, 1, 2].map((index) => (
            <div key={index} className="relative border-t border-foreground/8">
              {index === 1 && (
                <>
                  <Fill
                    flip
                    className="absolute inset-0 [transition:background-color_0s_linear_var(--t)]!"
                  />
                  <Press action="hover" className="absolute! inset-0" aim="top-1/2 left-[62%]" />
                </>
              )}
              <div className={cx(COLUMNS, "relative")}>
                <Dot className="border-foreground/15" />
                {index === 0 && <Bar w={5} tone="strong" text="Alex" />}
                {index === 1 && <Bar w={4} tone="strong" text="Sam" />}
                {index === 2 && <Bar w={3} tone="strong" text="Jo" />}
                {index === 0 && (
                  <Chip className="bg-selection/15" ink="bg-selection-ink/70" word="New" />
                )}
                {index === 1 && <Chip className="bg-muted" ink="bg-foreground/35" word="Away" />}
                {index === 2 && (
                  <Chip className="bg-success/15" ink="bg-success/75" word="Active" />
                )}
                {index === 0 && <Bar w={13} tone="faint" text="alex@ac.io" />}
                {index === 1 && <Bar w={11} tone="faint" text="sam@ac.io" />}
                {index === 2 && <Bar w={10} tone="faint" text="jo@ac.io" />}
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },

  // ONE avatar: initials on a muted disc. The pointer hovers it and its name tooltip appears
  // above (150ms ease, 8px toward the trigger, 0.95, with its arrow); the avatar does not move.
  avatar: {
    draw: () => (
      <div className="relative flex h-32 w-44 items-center justify-center">
        <Press action="hover">
          <span className="k-round grid size-12 place-items-center rounded-full border border-foreground/12 bg-muted text-[13px] font-medium text-foreground/70">
            AM
          </span>
          <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 flex w-max -translate-x-1/2 justify-center">
            <Enter kind="tooltip" origin="origin-bottom">
              <span className="relative flex h-6 items-center bg-primary px-3 shadow-[0_2px_6px_oklch(0_0_0/0.15)]">
                <Bar w={15} tone="on-primary" text="Alex Morgan" />
                <span
                  aria-hidden
                  className="absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rotate-45 bg-primary"
                />
              </span>
            </Enter>
          </span>
        </Press>
      </div>
    ),
  },

  // ONE attachment, three states stacked in the same place so nothing pushes. Step 0: the pointer
  // clicks the empty, dashed attachment (idle) and it gives way (150ms) to uploading: a spinner
  // on the tile and a progress fill running 900ms. Step 1: the finished file tile arrives (150ms
  // fade): its file icon, name, size and a remove ✕.
  attachment: {
    draw: () => {
      const layer = "flex h-[52px] w-56 items-center gap-2 border bg-card p-1.5";
      const media = "grid size-10 shrink-0 place-items-center bg-muted";
      return (
        <Press>
          <div className="grid">
            <Leave className="col-start-1 row-start-1">
              <div className={cx(layer, "border-dashed border-foreground/25")}>
                <span className={media}>
                  <Icon as={UploadIcon} className="size-4" />
                </span>
                <Stack className="gap-1.5">
                  <Bar w={18} tone="strong" text="Upload a file" />
                  <Bar w={21} tone="faint" text="PDF or PNG, 10 MB" />
                </Stack>
              </div>
            </Leave>
            <Enter kind="fade" className="col-start-1 row-start-1">
              <Leave step={1}>
                <div className={cx(layer, "border-foreground/12")}>
                  <span className={media}>
                    <Loader2Icon
                      className="k-spin size-4 text-foreground/70"
                      strokeWidth={1.75}
                      aria-hidden
                    />
                  </span>
                  <Stack className="gap-2">
                    <Bar w={14} tone="strong" text="report.pdf" />
                    <span className="block h-1 w-24 overflow-hidden bg-foreground/10">
                      <Shift x={96} ms={900} className="h-full w-24">
                        <span
                          className="block h-full w-full bg-progress"
                          style={{ marginLeft: -96 }}
                        />
                      </Shift>
                    </span>
                  </Stack>
                  <span className="ml-auto mr-1.5">
                    <Icon as={XIcon} />
                  </span>
                </div>
              </Leave>
            </Enter>
            <Enter kind="fade" step={1} className="col-start-1 row-start-1">
              <div className={cx(layer, "border-foreground/12")}>
                <span className={media}>
                  <Icon as={FileTextIcon} className="size-4 text-foreground" />
                </span>
                <Stack className="gap-1.5">
                  <Bar w={14} tone="strong" text="report.pdf" />
                  <Bar w={8} tone="faint" text="2.4 MB" />
                </Stack>
                <span className="ml-auto mr-1.5">
                  <Icon as={XIcon} />
                </span>
              </div>
            </Enter>
          </div>
        </Press>
      );
    },
  },

  // A header with the file name and a copy button, over numbered mono lines. The click on Copy
  // swaps the icon for a success Check (scale 0.25 -> 1, opacity, 4px blur, 200ms; button press
  // 0.97).
  "code-block": {
    draw: () => (
      <Sheet className="flex w-56 flex-col">
        <Row className="h-9 justify-between border-b border-foreground/8 bg-muted/50 pr-1.5 pl-3">
          <Row className="gap-1.5">
            <Icon as={FileCodeIcon} className="text-foreground/50" />
            <Bar w={11} tone="strong" text="items.ts" />
          </Row>
          <CopyButton />
        </Row>
        <Stack className="gap-1.5 px-3 py-3">
          <Row className="gap-2.5">
            <LineNo n={1} />
            <Bar w={7} tone="selection" text="const" />
            <Bar w={7} tone="strong" text="items" />
            <Bar w={6} text="= [];" />
          </Row>
          <Row className="gap-2.5">
            <LineNo n={2} />
            <Bar w={21} tone="faint" text="items.push(item);" />
          </Row>
          <Row className="gap-2.5">
            <LineNo n={3} />
            <Bar w={4} tone="selection" text="for" />
            <Bar w={7} tone="strong" text="(item" />
            <Bar w={14} text="of items) {" />
          </Row>
          <Row className="gap-2.5">
            <LineNo n={4} />
            <span aria-hidden className="block w-4 shrink-0" />
            <Bar w={15} tone="strong" text="console.log" />
            <Bar w={9} text="(item);" />
          </Row>
          <Row className="gap-2.5">
            <LineNo n={5} />
            <Bar w={1} text="}" />
          </Row>
        </Stack>
      </Sheet>
    ),
  },

  // One line: the `$` prompt, the command as bars, and a copy button. The click swaps Copy for a
  // success Check, the same swap as CodeBlock's.
  snippet: {
    draw: () => (
      <Sheet className="flex h-11 w-56 items-center gap-2.5 pr-2 pl-3.5">
        <span className="font-mono text-[12px] leading-none text-foreground/40">$</span>
        <Row className="gap-1.5">
          <Bar w={5} tone="strong" text="pnpm" />
          <Bar w={4} tone="strong" text="add" />
          <Bar w={21} tone="quiet" text="@robomous/ui-core" />
        </Row>
        <span className="ml-auto">
          <CopyButton />
        </span>
      </Sheet>
    ),
  },
};
