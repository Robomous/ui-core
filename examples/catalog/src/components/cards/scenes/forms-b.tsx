/*
 * Component cards. Forms (second half): each component's basic example, drawn with the vector kit, and
 * the interaction it plays.
 */
import type { CSSProperties, ReactNode } from "react";
import {
  Building2Icon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  GripVerticalIcon,
  MinusIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  RocketIcon,
  SearchIcon,
  WarehouseIcon,
  XIcon,
} from "lucide-react";

import {
  Bar,
  Caret,
  Enter,
  Field,
  Fill,
  Glyph,
  Grow,
  Icon,
  Leave,
  Press,
  Row,
  Shift,
  Sheet,
  Stack,
  Toggle,
  cx,
  type Scene,
} from "../kit";

/** A key cap of a shortcut hint (⌘ D): a real glyph, as the real Kbd. */
function Key({ children }: { children: ReactNode }) {
  return (
    <span className="grid h-4 min-w-4 place-items-center bg-muted px-1 text-[9px] leading-none font-medium text-foreground/60">
      {children}
    </span>
  );
}

/** A list row of a menu surface: an icon-less option, `h-6`. */
const OPTION = "h-6 px-2.5";

/**
 * A surface that is gone on the frame at its step: a menu, a Select list or a popover has no exit
 * (the kit's `Leave` fades in 150ms, which is for what really fades).
 */
function Cut({
  children,
  step,
  ms = 10,
  className,
}: {
  children?: ReactNode;
  step: number;
  /** How long it takes to go: 10ms is the frame, 100ms a Combobox list's exit. */
  ms?: number;
  className?: string;
}) {
  return (
    <div
      style={{ "--step": step, "--cut": `${ms}ms` } as CSSProperties}
      className={cx(
        "[[data-phase^='do']_&]:opacity-0 [[data-phase]_&]:[transition:opacity_var(--cut)_linear_var(--t)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** The field's focus halo: it fades in with the click (the real border and ring take 150ms). */
function Ring() {
  return (
    <Enter
      kind="fade"
      className="pointer-events-none absolute inset-0 border border-foreground/16 ring-3 ring-foreground/8"
    />
  );
}

/** What a thumb or a row does while held: `scale` goes 1.02 on the press and, in a second layer
 *  that cancels it (1 / 1.02), back to 1 at `undo`: the drop. Both 200ms, strong ease-out. */
const LIFT =
  "[[data-phase]_&]:[transition:scale_200ms_var(--ease-out)_var(--t)] [[data-phase^='do']_&]:scale-[1.02]";
const SETTLE =
  "[[data-phase]_&]:[transition:scale_200ms_var(--ease-out)_var(--t)] [[data-phase^='do']_&]:scale-[0.9804]";

/** The real thumb has no transition: it follows the pointer 1:1, which is linear here. */
const FOLLOW = "[[data-phase]_&]:[transition-timing-function:linear]!";

/** What a Calendar day changes at its step: on the frame, as the real day button has no
 *  transition. `className` is the state it takes. */
const AT_ONCE = "[[data-phase]_&]:[transition:all_0s_linear_var(--t)]";

/**
 * A Calendar day: its number, and what the range does to it at `step`. `end` fills it with
 * `selection` (its number turns `selection-foreground`); `band` lays the range's `selection/10`
 * behind it, from its centre for the first end (`start`) or to it for the last (`finish`), the
 * whole width for a day between, whose number turns `selection-ink`. `today` wears the 1px
 * `border` ring.
 */
function Day({
  n,
  step,
  end,
  band,
  today,
}: {
  n: number;
  step?: number;
  end?: boolean;
  band?: "start" | "middle" | "finish";
  today?: boolean;
}) {
  const style = step ? ({ "--step": step } as CSSProperties) : undefined;
  return (
    <span className="relative grid h-5 w-full place-items-center" style={style}>
      {band && (
        <span
          className={cx(
            "absolute inset-y-0 opacity-0 [[data-phase^='do']_&]:opacity-100",
            AT_ONCE,
            "bg-selection/10",
            band === "start" && "right-0 left-1/2",
            band === "middle" && "inset-x-0",
            band === "finish" && "right-1/2 left-0",
          )}
          style={{ "--step": 1 } as CSSProperties}
        />
      )}
      {end && (
        <span
          className={cx(
            "absolute size-5 bg-selection opacity-0 [[data-phase^='do']_&]:opacity-100",
            AT_ONCE,
          )}
        />
      )}
      {today && <span className="absolute size-5 border border-border" />}
      <Glyph
        className={cx(
          "relative text-[10px] tabular-nums",
          AT_ONCE,
          end && "[[data-phase^='do']_&]:text-selection-foreground",
          band === "middle" && "[[data-phase^='do']_&]:text-selection-ink",
        )}
      >
        {n}
      </Glyph>
    </span>
  );
}

export const scenes: Record<string, Scene> = {
  // Two settings; the cursor flips the second on (thumb 180ms, press 0.92).
  switch: {
    // One setting; the pointer flips it on (press 0.92, 120ms; thumb 180ms strong ease-out).
    draw: () => (
      <Sheet className="flex w-56 items-center justify-between px-3.5 py-3.5">
        <Stack className="gap-1.5">
          <Bar w={16} tone="strong" text="Email alerts" act />
          <Bar w={28} text="Get a summary each day" />
        </Stack>
        <Press scale="control">
          <Toggle flip />
        </Press>
      </Sheet>
    ),
  },

  // A label with its readout, and the track. Step 0: the pointer presses the thumb and drags it 80px
  // right in 420ms; thumb and filled range follow it 1:1 (the real thumb has no transition), the
  // thumb turns `selection` and the value bubble appears over it (opacity + scale 0.96 + 4px,
  // 120ms strong ease-out) while it is held; on release (420ms) the bubble and the held look
  // leave, and the readout goes 30% to 70% a third of the way through (approximation: a 150ms
  // cross-fade, once, where the real one counts up). The thumb is square: the kit's rule, the real one is a circle.
  slider: {
    draw: () => (
      <Sheet className="flex w-56 flex-col px-3.5 pt-3.5 pb-4">
        <Row className="justify-between">
          <Bar w={8} tone="strong" text="Volume" />
          <span className="grid">
            <Leave step={0.35} className="col-start-1 row-start-1 text-right">
              <Glyph className="tabular-nums text-foreground/45">30%</Glyph>
            </Leave>
            <Enter kind="fade" step={0.35} className="col-start-1 row-start-1 text-right">
              <Glyph className="tabular-nums text-foreground/45">70%</Glyph>
            </Enter>
          </span>
        </Row>
        <div className="relative mt-9 h-4 w-full">
          <div className="absolute inset-x-0 top-1/2 -mt-[3px] h-1.5 overflow-hidden bg-foreground/12">
            <Shift
              x={80}
              ms={420}
              className={cx("absolute inset-y-0 left-[-136px] w-[196px] bg-selection", FOLLOW)}
            />
          </div>
          <Shift x={80} ms={420} className={cx("absolute top-0 left-[52px]", FOLLOW)}>
            <Press action="drag" drag={{ x: 80 }}>
              <span className="relative block size-4 border border-foreground/20 bg-card shadow-[0_1px_2px_oklch(0_0_0/0.18)] dark:border-card dark:bg-foreground">
                <Enter kind="fade" className="absolute inset-0">
                  <Cut
                    step={0.45}
                    ms={150}
                    className="size-full border border-selection bg-selection shadow-[inset_0_0_0_4px_var(--card)] dark:border-selection/70 dark:bg-selection/70 dark:shadow-[inset_0_0_0_4px_var(--foreground)]"
                  />
                </Enter>
              </span>
              <span className="absolute bottom-[calc(100%+8px)] left-0 flex w-4 justify-center">
                <Enter kind="bubble" origin="origin-bottom">
                  <Cut step={0.45} ms={120}>
                    <span className="grid h-5 w-9 place-items-center bg-foreground">
                      <span className="block h-1.5 w-4 bg-background/80" />
                    </span>
                  </Cut>
                </Enter>
              </span>
            </Press>
          </Shift>
        </div>
      </Sheet>
    ),
  },

  // A label, the stepper (decrease, value, increase) and its hint. The pointer presses +: the
  // button takes its active fill (150ms), the icon presses 0.85 (100ms) and the value goes 25 to 30
  // (step of 5). Approximation: the value cross-fades in 150ms where the real one changes at once.
  "number-stepper": {
    draw: () => (
      <Sheet className="flex w-56 flex-col gap-2.5 p-3.5">
        <Bar w={11} tone="strong" text="Quantity" />
        <div className="flex h-8 w-[124px] border border-foreground/12 bg-card">
          <span className="grid w-7 place-items-center border-r border-foreground/12">
            <Icon as={MinusIcon} />
          </span>
          <span className="grid flex-1 place-items-center">
            <Leave className="col-start-1 row-start-1">
              <Glyph className="text-xs tabular-nums">25</Glyph>
            </Leave>
            <Enter kind="fade" className="col-start-1 row-start-1">
              <Glyph className="text-xs tabular-nums">30</Glyph>
            </Enter>
          </span>
          <Fill tone="muted" flip className="w-7 justify-center border-l border-foreground/12">
            <Press scale="icon">
              <Icon as={PlusIcon} />
            </Press>
          </Fill>
        </div>
        <Bar w={26} tone="faint" text="Adjusts in steps of 5" />
      </Sheet>
    ),
  },

  // A month's header (its caption, the previous and next buttons), the weekdays and three weeks,
  // in `mode="range"`. Step 0: the pointer clicks the 8th and it fills with `selection`. Step 1: it
  // clicks the 11th, which fills too, and the band (`selection/10`) joins them, the days between in
  // `selection-ink`. Every change is on the frame, as the real day buttons have no transition; the
  // 16th is today, in its `border` ring. The days are square: the kit's rule, the real ones are
  // circles.
  calendar: {
    draw: () => (
      <Sheet className="flex w-56 flex-col gap-1.5 px-3 pt-3 pb-2.5">
        <Row className="justify-between px-1">
          <Bar w={16} tone="strong" text="December 2026" />
          <Row className="gap-2.5">
            <Icon as={ChevronLeftIcon} className="size-3 text-foreground/50" />
            <Icon as={ChevronRightIcon} className="size-3 text-foreground/50" />
          </Row>
        </Row>
        <div className="grid grid-cols-7 gap-y-0.5">
          {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
            <span key={index} className="grid h-4 place-items-center">
              <Glyph className="text-[9px] text-foreground/40">{day}</Glyph>
            </span>
          ))}
          <Day n={6} />
          <Day n={7} />
          <Press className="w-full">
            <Day n={8} end band="start" />
          </Press>
          <Day n={9} band="middle" />
          <Day n={10} band="middle" />
          <Press step={1} className="w-full">
            <Day n={11} step={1} end band="finish" />
          </Press>
          <Day n={12} />
          {[13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26].map((n) => (
            <Day key={n} n={n} today={n === 16} />
          ))}
        </div>
      </Sheet>
    ),
  },

  // A label and the trigger with its value and chevron. Step 0: the pointer clicks the trigger and
  // the list opens under it (150ms strong ease-out, fade + zoom 0.95 + 8px), the chosen value
  // ticked. Step 1: it reaches the third option and the row highlights. The card rests there, open,
  // so the picture reads as a select.
  select: {
    draw: () => (
      <div className="relative h-32 w-56">
        <Stack className="gap-1.5">
          <Bar w={5} tone="strong" text="Role" />
          <Press className="w-full" aim="top-1/2 left-3/4">
            <Field className="w-full justify-between">
              <Bar w={7} tone="strong" text="Owner" />
              <Icon as={ChevronDownIcon} className="text-foreground/50" />
            </Field>
          </Press>
        </Stack>
        <Enter kind="select" origin="origin-top" className="absolute inset-x-0 top-[46px] z-20">
          <Sheet float className="flex flex-col gap-0.5 p-1">
            <Row className={`${OPTION} justify-between`}>
              <Bar w={7} tone="strong" text="Owner" act />
              <Icon as={CheckIcon} />
            </Row>
            <Row className={OPTION}>
              <Bar w={8} tone="strong" text="Editor" act />
            </Row>
            <Press step={1} action="hover" className="w-full">
              <Fill tone="muted" flip step={0.93} className={`${OPTION} w-full`}>
                <Bar w={8} tone="strong" text="Viewer" />
              </Fill>
            </Press>
          </Sheet>
        </Enter>
      </div>
    ),
  },

  // A label and the field with its chevron. Step 0: the pointer clicks the field (border + ring
  // 150ms, caret), then a beat later the text is typed in six steps (420ms); the placeholder goes
  // and the filtered list opens after the first keystroke (100ms ease, fade + zoom 0.95 + 8px).
  // Step 1: the pointer reaches the first match and it highlights. The card rests there, open.
  combobox: {
    draw: () => (
      <div className="relative h-32 w-56">
        <Stack className="gap-1.5">
          <Bar w={11} tone="strong" text="Assignee" />
          <Press text className="w-full" aim="top-1/2 left-1/3">
            <Field className="relative w-full">
              <span className="relative flex h-3 flex-1 items-center">
                <Leave step={0.3} className="absolute left-0">
                  <Bar w={16} tone="faint" text="Search people" />
                </Leave>
                <Row className="absolute left-0 gap-px">
                  <Grow to={5} typing step={0.3} text="Alex" />
                  <Enter kind="fade">
                    <Caret />
                  </Enter>
                </Row>
              </span>
              <Icon as={ChevronDownIcon} className="text-foreground/50" />
              <Ring />
            </Field>
          </Press>
        </Stack>
        <Enter
          kind="combobox"
          step={0.38}
          origin="origin-top"
          className="absolute inset-x-0 top-[46px] z-20"
        >
          <Sheet float className="flex flex-col gap-0.5 p-1">
            <Press step={1} action="hover" className="w-full">
              <Fill tone="muted" flip step={0.93} className={`${OPTION} w-full gap-1`}>
                <Bar w={5} tone="strong" text="Alex" />
                <Bar w={8} tone="strong" text="Morgan" />
              </Fill>
            </Press>
            <Row className={`${OPTION} gap-1`}>
              <Bar w={8} tone="strong" text="Alexis" act />
              <Bar w={4} tone="strong" text="Kim" act />
            </Row>
          </Sheet>
        </Enter>
      </div>
    ),
  },

  // A command palette: the search row, three actions with an icon and their keys, and the footer
  // with its hints. No pointer, only keys: step 0 ArrowDown, the one highlight glides to the second
  // row, step 1 ArrowDown again to the third (140ms strong ease-out on transform, as the real
  // CommandHighlight); step 2 Enter: the Enter key of the footer lights, the action runs.
  command: {
    draw: () => (
      <Sheet float className="flex w-56 flex-col overflow-hidden">
        <Row className="h-8 gap-2 border-b border-foreground/8 px-3">
          <Icon as={SearchIcon} className="text-foreground/50" />
          <Bar w={18} tone="faint" text="Type a command" />
        </Row>
        <div className="relative m-1">
          <Shift y={24} ms={140} className="absolute inset-x-0 top-0 h-6">
            <Shift y={24} ms={140} step={1} className="h-6 bg-muted" />
          </Shift>
          {[
            { icon: RocketIcon, w: 8, text: "Deploy", keys: ["⌘", "D"] },
            { icon: PauseIcon, w: 14, text: "Pause sync", keys: ["⌘", "P"] },
            { icon: PlayIcon, w: 15, text: "Resume sync", keys: ["⌘", "R"] },
          ].map((row) => (
            <Row key={row.keys[1]} className="relative h-6 px-2.5">
              <Icon as={row.icon} />
              <Bar w={row.w} tone="strong" text={row.text} act />
              <span className="ml-auto flex gap-0.5">
                {row.keys.map((key) => (
                  <Key key={key}>{key}</Key>
                ))}
              </span>
            </Row>
          ))}
        </div>
        <Row className="h-6 justify-between border-t border-foreground/8 bg-muted/40 px-3">
          <Row className="gap-1.5">
            <Key>↵</Key>
            <Bar w={4} text="Run" />
          </Row>
          <Row className="gap-1.5">
            <span className="flex gap-0.5">
              <Key>⌘</Key>
              <Key>K</Key>
            </span>
            <Bar w={6} text="Close" />
          </Row>
        </Row>
      </Sheet>
    ),
  },

  // A filter bar over a list: the search, one chip that holds a value, and the dashed "+ Add".
  // Step 0: the pointer clicks "+ Add" and the menu of the other fields opens under it (100ms,
  // fade + zoom 0.95 + 8px; the menu has no exit). Step 1: it picks the first field (the row
  // highlights as it lands): the menu is gone on the frame, the new chip pops in (opacity + scale
  // 0.94 to 1, 160ms strong ease-out) and "+ Add" moves along at once, as the layout does.
  "filter-bar": {
    draw: () => {
      // Both chips share one width so the new one lands exactly beside the first.
      const chip =
        "flex h-7 w-[4.75rem] items-center gap-1 bg-selection/10 pr-1.5 pl-2 dark:bg-selection/20";
      const body = (field: string, value: string) => (
        <>
          <Bar w={Math.round(field.length * 1.35)} tone="selection" text={field} act />
          <span aria-hidden className="h-3.5 w-px shrink-0 bg-selection/30" />
          <Bar w={Math.round(value.length * 1.35)} tone="selection" text={value} act />
          <Icon as={XIcon} className="ml-auto size-3 text-selection-ink/70" />
        </>
      );
      return (
        <div className="relative h-[134px] w-60">
          <Sheet className="flex flex-col gap-1.5 p-2.5">
            <Field className="h-7 w-full">
              <Icon as={SearchIcon} className="text-foreground/50" />
              <Bar w={16} tone="faint" text="Search orders" />
            </Field>
            <div className="relative flex h-7">
              <div className={chip}>{body("By", "Me")}</div>
              <Enter kind="chip" step={1} className="absolute top-0 left-[82px]">
                <div className={chip}>{body("Tag", "Q4")}</div>
              </Enter>
              <Shift x={82} ms={0} step={1} className="ml-1.5">
                <Press>
                  <span className="inline-flex h-7 items-center gap-1.5 border border-dashed border-foreground/35 pr-2.5 pl-2">
                    <Icon as={PlusIcon} className="size-3.5 text-foreground/55" />
                    <Bar w={4} tone="strong" text="Add" />
                  </span>
                </Press>
              </Shift>
            </div>
            <Bar w={20} tone="faint" text="24 of 120 orders" />
          </Sheet>
          <Enter
            kind="menu"
            origin="origin-top-left"
            className="absolute top-[76px] left-[93px] z-20"
          >
            <Cut step={1}>
              <Sheet float className="flex w-32 flex-col p-1">
                <Press step={1} className="w-full">
                  <Fill tone="muted" flip step={0.88} className="h-6 w-full gap-2 px-2">
                    <Icon as={Building2Icon} />
                    <Bar w={4} tone="strong" text="Tag" />
                  </Fill>
                </Press>
                <Row className="h-6 px-2">
                  <Icon as={WarehouseIcon} />
                  <Bar w={7} tone="strong" text="Owner" act />
                </Row>
              </Sheet>
            </Cut>
          </Enter>
        </div>
      );
    },
  },

  // The deprecated bar, as its doc describes it: an outlined "Add filter" button and one pill per
  // applied filter. Step 0: the pointer clicks "Add filter" and the popover opens under it
  // (Radix popover, 100ms, fade + zoom 0.95 + 8px; no exit): a filter picker and a search on top,
  // the options below. Step 1: it picks the second option (highlighted as it lands): the popover is
  // gone on the frame and the pill appears (the real one has no motion: a 150ms fade here).
  "filter-params": {
    draw: () => (
      <div className="relative h-32 w-56">
        <Row className="h-7 gap-1.5">
          <Press>
            <span className="inline-flex h-7 items-center gap-1.5 border border-foreground/10 bg-card pr-3 pl-2.5 shadow-[0_1px_2px_oklch(0_0_0/0.05)]">
              <Icon as={PlusIcon} />
              <Bar w={14} tone="strong" text="Add filter" />
            </span>
          </Press>
          <Enter kind="fade" step={1}>
            <span className="inline-flex h-7 items-center gap-1.5 border border-foreground/12 bg-card pr-1.5 pl-2.5">
              <Bar w={8} text="Status" act />
              <Bar w={8} tone="strong" text="Closed" act />
              <Icon as={XIcon} className="size-3 text-foreground/50" />
            </span>
          </Enter>
        </Row>
        <Enter kind="menu" origin="origin-top-left" className="absolute top-9 left-0 z-20">
          <Cut step={1}>
            <Sheet float className="flex w-52 flex-col overflow-hidden">
              <Row className="h-8 gap-0 border-b border-foreground/8">
                <Row className="h-full gap-2 border-r border-foreground/8 px-2.5">
                  <Bar w={8} tone="strong" text="Status" act />
                  <Icon as={ChevronDownIcon} className="size-3 text-foreground/50" />
                </Row>
                <Row className="h-full px-2.5">
                  <Bar w={16} tone="faint" text="Search values" />
                </Row>
              </Row>
              <div className="flex flex-col gap-0.5 p-1">
                <Row className={OPTION}>
                  <Bar w={5} tone="strong" text="Open" act />
                </Row>
                <Press step={1} className="w-full">
                  <Fill tone="muted" flip step={0.88} className={`${OPTION} w-full`}>
                    <Bar w={8} tone="strong" text="Closed" />
                  </Fill>
                </Press>
              </div>
            </Sheet>
          </Cut>
        </Enter>
      </div>
    ),
  },

  // A list of four items, each with its grip. Step 0: the pointer presses the grip of the first row
  // and drags it two places down in 420ms. The row lifts (scale 1.02 and a shadow, 200ms) and
  // follows the pointer 1:1; as it passes each neighbour that one moves up into the gap (the
  // reflow, 420ms strong ease-out: the length of the real spring, not the spring itself); on the
  // drop (420ms) it settles into its place (the lift goes back, 200ms).
  "sortable-list": {
    draw: () => {
      const item =
        "relative flex h-7 items-center gap-1.5 border border-foreground/10 bg-card px-2";
      const row = (w: number, tone: "strong" | "quiet", text: string) => (
        <>
          <Icon as={GripVerticalIcon} className="size-3 text-foreground/40" />
          <Bar w={w} tone={tone} text={text} act />
        </>
      );
      return (
        <Stack className="w-52">
          <Shift y={72} ms={420} className={cx("relative z-10", FOLLOW)}>
            <div className={LIFT}>
              <div className={SETTLE} style={{ "--step": 0.45 } as CSSProperties}>
                <div className="relative w-52">
                  <Enter kind="fade" className="absolute inset-0">
                    <Cut
                      step={0.45}
                      ms={150}
                      className="size-full shadow-[0_8px_20px_-6px_oklch(0_0_0/0.28),0_2px_6px_oklch(0_0_0/0.08)] dark:shadow-[0_8px_20px_-6px_oklch(0_0_0/0.7)] dark:ring-1 dark:ring-foreground/20"
                    />
                  </Enter>
                  <div className={item}>
                    <Press action="drag" drag={{ y: 72 }} scale="soft">
                      <Icon as={GripVerticalIcon} className="size-3 text-foreground/55" />
                    </Press>
                    <Bar w={5} tone="strong" text="Name" act />
                  </div>
                </div>
              </div>
            </div>
          </Shift>
          <Shift y={-36} ms={420} step={0.2}>
            <div className={item}>{row(8, "quiet", "Status")}</div>
          </Shift>
          <Shift y={-36} ms={420} step={0.38}>
            <div className={item}>{row(6, "quiet", "Owner")}</div>
          </Shift>
          <div className={item}>{row(9, "quiet", "Created")}</div>
        </Stack>
      );
    },
  },
};
