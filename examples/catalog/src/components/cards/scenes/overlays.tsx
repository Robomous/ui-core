/*
 * Component cards. Overlays: each component's basic example, drawn with the vector kit, and the
 * interaction it plays.
 */
import {
  ArchiveIcon,
  BoldIcon,
  CircleAlertIcon,
  CopyIcon,
  EllipsisIcon,
  EyeIcon,
  Loader2Icon,
  PencilIcon,
  SendIcon,
  SlidersHorizontalIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";

import {
  Bar,
  Btn,
  Caret,
  Enter,
  Field,
  Fill,
  Grow,
  Icon,
  Leave,
  Press,
  Row,
  Rule,
  Sheet,
  Stack,
  type Scene,
} from "../kit";

/** A tooltip's word: a bar on the dark surface (the tooltip is `foreground`, its text `background`). */
function TipBar({ w, text }: { w: number; text: string }) {
  return (
    <span
      aria-hidden
      data-word={text}
      style={{ width: w * 4 }}
      className="k-bar block h-1.5 bg-background/80 text-background"
    />
  );
}

// The focus ring a field takes when it is clicked: a layer that fades in 150ms with the press (the
// border and ring colour transition of the real field).
function Ring({ step }: { step?: number }) {
  return (
    <Enter
      kind="fade"
      step={step}
      className="pointer-events-none absolute inset-0 border border-foreground/30 ring-3 ring-foreground/8"
    />
  );
}

export const scenes: Record<string, Scene> = {
  // An icon trigger; the press opens the menu under it (100ms, fade + zoom 0.95 + 8px, from the
  // trigger's corner). It has no exit: on the way back it leaves on the frame. A menu trigger
  // does not scale.
  "dropdown-menu": {
    // An icon trigger (a menu trigger takes no press scale); the click opens the menu under it
    // (100ms, fade + zoom 0.95 + 8px, from the trigger's corner; no exit), then the pointer moves
    // onto an item and it highlights.
    draw: () => (
      <div className="relative h-36 w-48">
        <Press>
          <Btn kind="outline" square>
            <Icon as={EllipsisIcon} />
          </Btn>
        </Press>
        <Enter kind="menu" origin="origin-top-left" className="absolute top-9 left-0 z-20">
          <Sheet float className="flex w-40 flex-col p-1">
            <Row className="h-7 px-2">
              <Icon as={PencilIcon} />
              <Bar w={8} tone="strong" text="Rename" act />
            </Row>
            <Press step={1} action="hover" className="w-full">
              <Fill flip step={1} className="h-7 w-full gap-2 px-2">
                <Icon as={CopyIcon} />
                <Bar w={12} tone="strong" text="Duplicate" />
              </Fill>
            </Press>
            <Rule className="my-1" />
            <Row className="h-7 px-2">
              <Icon as={ArchiveIcon} />
              <Bar w={9} tone="strong" text="Archive" act />
            </Row>
          </Sheet>
        </Enter>
      </div>
    ),
  },

  // A trigger on the page (a dialog trigger is aria-haspopup, so it takes no press scale); the
  // press dims the page (200ms) and the dialog rises into the centre
  // (fade + zoom 0.97 + 8px up, 200ms ease-out). Back: it fades to 0.98 in 150ms.
  dialog: {
    draw: () => (
      <div className="relative grid h-32 w-56 place-items-center">
        <Press>
          <Leave>
            <Btn kind="primary">
              <Bar w={18} tone="on-primary" text="Invite people" />
            </Btn>
          </Leave>
        </Press>
        <Enter kind="scrim-dialog" className="absolute -inset-40 z-20 bg-overlay/50" />
        <Enter kind="dialog" className="absolute inset-x-2 top-1/2 z-30 -mt-14 [--after:120ms]">
          <Sheet float className="flex flex-col gap-3 p-3.5">
            <Row className="justify-between">
              <Bar w={18} tone="strong" text="Invite people" />
              <Icon as={XIcon} />
            </Row>
            <Stack className="gap-1.5">
              <Bar w={25} text="They'll get an email" />
              <Bar w={21} text="to join this team" />
            </Stack>
            <Row className="justify-end gap-2">
              <Btn kind="ghost">
                <Bar w={8} text="Cancel" />
              </Btn>
              <Btn kind="primary">
                <Bar w={15} tone="on-primary" text="Send invite" />
              </Btn>
            </Row>
          </Sheet>
        </Enter>
      </div>
    ),
  },

  // A destructive Button opens the modal (it carries aria-haspopup: no press scale). Step 0: the
  // scrim fades in 200ms and the panel rises (fade + zoom 0.97 + 8px up, 200ms ease-out). Step 1:
  // the pointer clicks the field and the phrase is typed (6 steps, 420ms); the confirm button
  // wakes from its 50% disabled look as the phrase completes (150ms, at 1.45 beats). Step 2: the
  // pointer presses it (0.97) and a Spinner takes its label (150ms).
  "destructive-action-modal": {
    draw: () => (
      <div className="relative grid h-36 w-56 place-items-center">
        <Press>
          <Leave>
            <Btn kind="destructive">
              <Bar w={19} tone="on-primary" text="Delete project" />
            </Btn>
          </Leave>
        </Press>
        <Enter kind="scrim-dialog" className="absolute -inset-40 z-20 bg-overlay/50" />
        <div className="absolute inset-0 z-30 grid place-items-center px-2">
          <Enter kind="dialog" className="w-full [--after:120ms]">
            <Sheet float className="flex flex-col gap-1 p-3">
              <Bar w={20} tone="strong" text="Delete project?" />
              <Row className="gap-2 bg-destructive/10 px-2.5 py-1.5 dark:bg-destructive/20">
                <CircleAlertIcon
                  aria-hidden
                  className="size-3.5 shrink-0 text-destructive"
                  strokeWidth={1.75}
                />
                <Bar w={28} tone="destructive" text="This cannot be undone" />
              </Row>
              <Stack className="gap-1">
                <Row className="gap-1.5">
                  <Bar w={5} text="Type" />
                  <span className="flex h-3.5 items-center bg-muted px-1.5">
                    <Bar w={19} tone="strong" text="delete project" />
                  </span>
                </Row>
                <Press step={1} text className="w-full">
                  <Field className="relative h-6 w-full">
                    <span className="relative flex h-3 flex-1 items-center">
                      <Leave step={1} className="absolute left-0">
                        <Bar w={16} tone="faint" text="Enter it here" />
                      </Leave>
                      <Row className="gap-px">
                        <Grow step={1} typing to={19} text="delete project" />
                        <Enter kind="fade" step={1}>
                          <Caret />
                        </Enter>
                      </Row>
                    </span>
                    <Ring step={1} />
                  </Field>
                </Press>
              </Stack>
              <Row className="justify-end gap-2">
                <Btn kind="ghost" className="h-6">
                  <Bar w={8} text="Cancel" />
                </Btn>
                <Press step={2} scale="button">
                  <span className="relative block h-6 w-20">
                    <Leave step={1.45} className="absolute inset-0">
                      <Btn kind="destructive" className="h-6 w-full opacity-50">
                        <Bar w={8} tone="on-primary" text="Delete" />
                      </Btn>
                    </Leave>
                    <Enter kind="fade" step={1.45} className="absolute inset-0">
                      <Btn kind="destructive" className="relative h-6 w-full">
                        <Leave step={2} className="absolute inset-0 grid place-items-center">
                          <Bar w={8} tone="on-primary" text="Delete" />
                        </Leave>
                        <Enter
                          kind="fade"
                          step={2}
                          className="absolute inset-0 grid place-items-center"
                        >
                          <Loader2Icon
                            aria-hidden
                            className="k-spin size-3.5 text-destructive-foreground"
                            strokeWidth={2}
                          />
                        </Enter>
                      </Btn>
                    </Enter>
                  </span>
                </Press>
              </Row>
            </Sheet>
          </Enter>
        </div>
      </div>
    ),
  },

  // A small screen with a Button. The click dims it (100ms) and the panel docks to the END edge,
  // full height (fade + 40px in from the edge, 200ms ease-in-out); it covers the trigger.
  sheet: {
    draw: () => (
      <Sheet className="relative h-32 w-56 overflow-hidden">
        <div className="flex flex-col gap-3 p-3">
          <Row className="justify-between">
            <Press>
              <Btn kind="outline">
                <Bar w={9} tone="strong" text="Filters" />
              </Btn>
            </Press>
            <Row className="gap-1.5">
              <Bar w={14} tone="quiet" text="Alex Morgan" />
              <span aria-hidden className="k-round size-4 rounded-full bg-muted" />
            </Row>
          </Row>
          {[
            { w: 16, text: "Design review" },
            { w: 14, text: "Weekly sync" },
            { w: 14, text: "Q3 planning" },
          ].map(({ w, text }, index) => (
            <Row key={index}>
              <span aria-hidden className="size-4 shrink-0 bg-muted" />
              <Bar w={w} tone="faint" text={text} />
            </Row>
          ))}
        </div>
        <Enter kind="scrim-sheet" className="absolute inset-0 z-20 bg-overlay/50" />
        <Enter kind="sheet" className="absolute inset-y-0 right-0 z-30 w-32">
          <Sheet float style={{ borderWidth: "0 0 0 1px" }} className="flex h-full flex-col p-3">
            <Row className="justify-between">
              <Bar w={9} tone="strong" text="Filters" />
              <Icon as={XIcon} />
            </Row>
            <Stack className="mt-2.5 gap-1.5">
              <Bar w={18} text="Show completed" />
              <Bar w={18} text="Assigned to me" />
            </Stack>
            <Row className="mt-auto justify-end border-t border-foreground/8 pt-2.5">
              <Btn kind="outline">
                <Bar w={7} tone="strong" text="Apply" />
              </Btn>
            </Row>
          </Sheet>
        </Enter>
      </Sheet>
    ),
  },

  // A small screen with a Button. The click dims it (500ms) and a panel with a grab handle rises
  // from the BOTTOM edge (translateY(100%) to 0, 500ms on vaul's curve); it covers the trigger.
  drawer: {
    draw: () => (
      <Sheet className="relative h-32 w-56 overflow-hidden">
        <div className="flex items-center justify-between p-2.5">
          <Row className="gap-1.5">
            <span aria-hidden className="k-round size-4 rounded-full bg-muted" />
            <Bar w={11} tone="quiet" text="Q3 report" />
          </Row>
          <Press>
            <Btn kind="outline">
              <Bar w={7} tone="strong" text="Share" />
            </Btn>
          </Press>
        </div>
        <Enter kind="scrim-drawer" className="absolute inset-0 z-20 bg-overlay/50" />
        <Enter kind="drawer" className="absolute inset-x-0 bottom-0 z-30 h-[78px]">
          <Sheet
            float
            style={{ borderWidth: "1px 0 0 0" }}
            className="flex h-full flex-col items-center gap-1.5 px-3 pt-1.5 pb-2"
          >
            <span
              aria-hidden
              className="k-round block h-1 w-10 shrink-0 rounded-full bg-foreground/20"
            />
            <Bar w={16} tone="strong" text="Share report" />
            <Btn kind="outline" className="w-full">
              <Bar w={12} tone="strong" text="Copy link" />
            </Btn>
          </Sheet>
        </Enter>
      </Sheet>
    ),
  },

  // A Button trigger (aria-haspopup: no press scale). The click opens a panel centred under it,
  // holding a title, its line and a focused field (100ms, fade + zoom 0.95 + 8px from the anchor;
  // no exit).
  popover: {
    draw: () => (
      <div className="relative h-32 w-48">
        <div className="flex justify-center">
          <Press>
            <Btn kind="outline">
              <Icon as={SlidersHorizontalIcon} />
              <Bar w={11} tone="strong" text="Settings" />
            </Btn>
          </Press>
        </div>
        <div className="absolute inset-x-0 top-9 z-20 flex justify-center">
          <Enter kind="menu" origin="origin-top">
            <Sheet float className="flex w-44 flex-col gap-2.5 p-3">
              <Stack className="gap-1.5">
                <Bar w={8} tone="strong" text="Layout" />
                <Bar w={26} text="Set the default width" />
              </Stack>
              <Stack className="gap-1.5">
                <Bar w={6} text="Width" />
                <Field focus className="w-full">
                  <Bar w={5} tone="strong" text="100%" />
                  <Caret />
                </Field>
              </Stack>
            </Sheet>
          </Enter>
        </div>
      </div>
    ),
  },

  // A link in a line of text; HOVERING it (no press, no scale) opens a card under it, covering the
  // lines below (100ms ease, fade + zoom 0.95 + 8px; it leaves in 100ms).
  "hover-card": {
    draw: () => (
      <div className="relative h-32 w-48 pt-8">
        <Stack className="gap-3">
          <Row className="gap-2">
            <Bar w={11} tone="faint" text="Edited by" />
            <Press action="hover">
              <span className="flex flex-col gap-0.5">
                <Bar w={15} tone="selection" text="Alex Morgan" />
                <span aria-hidden className="block h-px w-15 bg-selection-ink/70" />
              </span>
            </Press>
            <Bar w={6} tone="faint" text="today" />
          </Row>
          <Row className="pl-3">
            <Bar w={23} tone="faint" text="Last saved 9:40 am" />
          </Row>
          <Row className="pl-3">
            <Bar w={19} tone="faint" text="3 open comments" />
          </Row>
        </Stack>
        <Enter kind="hovercard" origin="origin-top" className="absolute top-[47px] left-1 z-20">
          <Sheet float className="flex w-36 flex-col gap-1.5 p-3">
            <Bar w={15} tone="strong" text="Alex Morgan" />
            <Bar w={20} text="Product designer" />
          </Sheet>
        </Enter>
      </div>
    ),
  },

  // One icon button; HOVERING it (its ghost fill comes on, 150ms) shows a small dark label above it
  // (150ms ease each way, 8px toward the trigger). No press.
  tooltip: {
    draw: () => (
      <div className="grid h-32 w-48 place-items-center pt-6">
        <Press action="hover">
          <Fill flip>
            <Btn kind="ghost" square>
              <Icon as={BoldIcon} />
            </Btn>
          </Fill>
          <Enter
            kind="tooltip"
            className="absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2"
          >
            <div className="relative bg-foreground px-2.5 py-1.5">
              <TipBar w={5} text="Bold" />
              <span
                aria-hidden
                className="absolute -bottom-1 left-1/2 -ml-1 size-2 rotate-45 bg-foreground"
              />
            </div>
          </Enter>
        </Press>
      </div>
    ),
  },

  // A dashed area with no trigger button. Step 0: the pointer comes in and right-clicks (drawn as
  // a click at that point, no scale); the menu opens at the pointer (100ms, fade + zoom 0.95 + 8px,
  // no exit). Step 1: the pointer moves onto an item and it highlights (150ms colour).
  "context-menu": {
    draw: () => (
      <div className="relative h-32 w-60 border border-dashed border-foreground/25">
        <div className="absolute top-1/2 right-5 -translate-y-1/2">
          <Bar w={15} tone="quiet" text="Empty folder" />
        </div>
        <div className="absolute top-3 left-4">
          <Press>
            <span className="block size-0" />
          </Press>
        </div>
        <Enter kind="menu" origin="origin-top-left" className="absolute top-3 left-4 z-20">
          <Sheet float className="flex w-32 flex-col p-1">
            <Row className="h-5.5 px-2">
              <Icon as={EyeIcon} />
              <Bar w={16} tone="strong" text="View details" act />
            </Row>
            <Press step={1} action="hover" className="w-full">
              <Fill flip step={1} className="h-5.5 w-full gap-2 px-2">
                <Icon as={CopyIcon} />
                <Bar w={5} tone="strong" text="Copy" />
                <Bar w={3} tone="faint" text="⌘C" className="ml-auto" />
              </Fill>
            </Press>
            <Row className="h-5.5 px-2">
              <Icon as={SendIcon} />
              <Bar w={7} tone="strong" text="Share" act />
            </Row>
            <Rule className="my-0.5" />
            <Row className="h-5.5 px-2">
              <Icon as={Trash2Icon} className="text-destructive" />
              <Bar w={8} tone="destructive" text="Delete" act />
            </Row>
          </Sheet>
        </Enter>
      </div>
    ),
  },
};
