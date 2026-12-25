/*
 * Component cards. layout: each component's basic example, ONE of it, drawn with the vector kit, and the
 * interaction it plays.
 */
import {
  BotIcon,
  ChevronDownIcon,
  FolderIcon,
  HouseIcon,
  InboxIcon,
  SettingsIcon,
  type LucideIcon,
} from "lucide-react";

import {
  Bar,
  Btn,
  Enter,
  Fill,
  Fold,
  Icon,
  Leave,
  Press,
  Row,
  Rule,
  Sheet,
  Shift,
  Stack,
  Toggle,
  Turn,
  cx,
  type Scene,
} from "../kit";

// A held drag moves 1:1 with the pointer: the thing that follows it takes the pointer's 420ms on a
// linear curve, not the strong ease-out of a slide.
const FOLLOW = "[transition-timing-function:linear]!";

// A sidebar item: its icon and label on the active fill (`sidebar-accent`, 150ms colour).
function RailItem({
  icon,
  w,
  text,
  on,
  flip,
}: {
  icon: LucideIcon;
  w: number;
  text: string;
  on?: boolean;
  flip?: boolean;
}) {
  return (
    <Fill tone="muted" ink on={on} flip={flip} className="h-5 w-full gap-1.5 px-1.5">
      <Icon as={icon} className="size-3" />
      <Bar w={w} text={text} />
    </Fill>
  );
}

// A skeleton line of the Projects screen, on the same grid as its rows: a folder and a label.
function SkeletonRow({ w, text }: { w: number; text: string }) {
  return (
    <Row className="h-6 gap-2">
      <span aria-hidden className="k-pulse size-3 shrink-0 bg-foreground/15" />
      <Bar w={w} tone="quiet" className="k-pulse" text={text} />
    </Row>
  );
}

// A row of the Projects screen: a folder, its name and a faint note at the end.
function ProjectRow({
  w,
  text,
  note,
  noteText,
}: {
  w: number;
  text: string;
  note: number;
  noteText: string;
}) {
  return (
    <Row className="h-6 justify-between gap-2">
      <Row className="gap-2">
        <Icon as={FolderIcon} className="size-3" />
        <Bar w={w} tone="strong" text={text} act />
      </Row>
      <Bar w={note} tone="faint" text={noteText} />
    </Row>
  );
}

// A keycap, as Kbd draws it: a small `muted` plate with its glyph, no shadow.
function Key({ children }: { children: string }) {
  return (
    <span className="inline-flex h-5 min-w-5 items-center justify-center bg-muted px-1 text-[10px] font-medium text-muted-foreground">
      {children}
    </span>
  );
}

export const scenes: Record<string, Scene> = {
  // An app window: a rail (brand, a label, four items) beside the screen it shows. The pointer
  // clicks the second item (press 0.96): the active fill moves to it (150ms colour on both items)
  // and the Dashboard leaves (150ms) as a skeleton pulses in its place. One beat later (1000ms)
  // the Projects screen arrives (fade + 6px up, 240ms) and the skeleton goes.
  sidebar: {
    draw: () => (
      <Sheet className="flex h-[136px] w-56 overflow-hidden">
        <div className="flex w-[84px] shrink-0 flex-col gap-0.5 border-r border-foreground/8 bg-sidebar p-1.5">
          <Row className="h-6 gap-1.5 px-1">
            <span className="grid size-4 shrink-0 place-items-center bg-sidebar-primary text-sidebar-primary-foreground">
              <BotIcon className="size-2.5" />
            </span>
            <Bar w={7} tone="strong" text="Atlas" />
          </Row>
          <div className="px-1.5 pt-1 pb-1">
            <Bar w={11} tone="faint" text="Workspace" />
          </div>
          <RailItem icon={HouseIcon} w={5} text="Home" on flip />
          <Press scale="soft" className="w-full" aim="top-1/2 right-3">
            <RailItem icon={FolderIcon} w={6} text="Files" flip />
          </Press>
          <RailItem icon={InboxIcon} w={6} text="Inbox" />
          <RailItem icon={SettingsIcon} w={6} text="Admin" />
        </div>
        <div className="relative min-w-0 flex-1">
          <Leave className="absolute inset-0 flex flex-col gap-3 p-3">
            <Bar w={12} tone="strong" text="Dashboard" />
            <div className="grid grid-cols-2 gap-2">
              <div className="h-11 bg-muted/70" />
              <div className="h-11 bg-muted/70" />
            </div>
            <Stack className="gap-1.5">
              <Bar w={19} tone="faint" text="Recent activity" />
              <Bar w={16} tone="faint" text="Updated today" />
            </Stack>
          </Leave>
          <Enter kind="fade" className="absolute inset-0">
            <Leave step={1} className="flex size-full flex-col gap-2 p-3">
              <Bar w={6} tone="quiet" className="k-pulse" text="Files" />
              <div className="flex flex-col pt-1">
                <SkeletonRow w={9} text="Website" />
                <span className="h-px" />
                <SkeletonRow w={8} text="Mobile" />
                <span className="h-px" />
                <SkeletonRow w={9} text="Billing" />
              </div>
            </Leave>
          </Enter>
          <Enter kind="screen" step={1} className="absolute inset-0 flex flex-col gap-2 p-3">
            <Bar w={7} tone="strong" text="Files" />
            <div className="flex flex-col pt-1">
              <ProjectRow w={9} text="Website" note={9} noteText="3 tasks" />
              <Rule />
              <ProjectRow w={8} text="Mobile" note={6} noteText="Draft" />
              <Rule />
              <ProjectRow w={9} text="Billing" note={9} noteText="5 tasks" />
            </div>
          </Enter>
        </div>
      </Sheet>
    ),
  },

  // A title and its description, a hairline, then three inline items split by vertical rules.
  // Static: the component has no motion, so nothing is marked and no pointer comes.
  separator: {
    draw: () => (
      <Sheet className="flex w-56 flex-col gap-3.5 p-4">
        <Stack className="gap-2">
          <Bar w={22} tone="strong" text="Account settings" />
          <Bar w={24} text="Manage your profile" />
        </Stack>
        <Rule />
        <Row className="gap-3.5">
          <Bar w={9} tone="strong" text="Profile" act />
          <span aria-hidden className="h-3.5 w-px shrink-0 bg-foreground/12" />
          <Bar w={9} tone="strong" text="Billing" act />
          <span aria-hidden className="h-3.5 w-px shrink-0 bg-foreground/12" />
          <Bar w={5} tone="strong" text="Team" act />
        </Row>
      </Sheet>
    ),
  },

  // A list pane and a detail pane with the handle on the detail pane's start edge: a 2px line and
  // a short grip bar. The pointer takes the grip (0.92) and drags it 36px toward the list, holding
  // for 420ms. The edge, the grip and the detail pane's content follow it 1:1 (linear, 420ms); the
  // line and the grip darken (150ms) the moment the drag starts.
  "resize-handle": {
    draw: () => (
      <Sheet className="relative h-28 w-56 overflow-hidden">
        <Stack className="w-[132px] gap-3.5 p-3.5">
          {[
            { text: "Q3 budget", w: 12 },
            { text: "Offsite", w: 9 },
            { text: "Hiring plan", w: 14 },
            { text: "Roadmap", w: 9 },
          ].map(({ text, w }, index) => (
            <Row key={index} className="gap-2">
              <span aria-hidden className="size-1.5 shrink-0 bg-foreground/20" />
              <Bar w={w} tone={index === 0 ? "strong" : "quiet"} text={text} act />
            </Row>
          ))}
        </Stack>
        <Shift
          x={-36}
          ms={420}
          className={cx("absolute inset-y-0 left-[132px] w-[260px] bg-muted/50", FOLLOW)}
        >
          <span aria-hidden className="absolute inset-y-0 left-0 w-0.5 bg-foreground/12" />
          <Enter kind="fade" className="absolute inset-y-0 left-0 w-0.5 bg-foreground/35" />
          <Stack className="gap-3 p-3.5 pl-5">
            <Bar w={12} tone="strong" text="Q3 budget" />
            <Bar w={13} text="Due Friday" />
            <Bar w={13} text="3 comments" />
          </Stack>
          <div className="absolute top-1/2 -left-px -mt-3.5">
            <Press scale="control" action="drag" drag={{ x: -36 }}>
              <span className="block h-7 w-1 bg-foreground/22" />
              <Enter kind="fade" className="absolute inset-0 bg-foreground/55" />
            </Press>
          </div>
        </Shift>
      </Sheet>
    ),
  },

  // A box of rows with a thin scrollbar on its end edge. The pointer takes the thumb and drags it
  // down 22px (420ms, held); the rows move up 48px with it, 1:1 and linear, so rows and thumb travel
  // together. The top edge, which now has rows behind it, fades in (150ms).
  "scroll-area": {
    draw: () => (
      <Sheet className="relative h-32 w-48 overflow-hidden">
        <Shift y={-48} ms={420} className={FOLLOW}>
          <Stack className="gap-1 p-2 pr-4">
            {[
              { text: "Brand guide", w: 15 },
              { text: "Pricing notes", w: 16 },
              { text: "Onboarding", w: 13 },
              { text: "Q3 roadmap", w: 14 },
              { text: "Team handbook", w: 16 },
              { text: "Security review", w: 19 },
              { text: "Hiring plan", w: 15 },
              { text: "Sales deck", w: 13 },
              { text: "Release notes", w: 16 },
              { text: "Office map", w: 14 },
            ].map(({ text, w }, index) => (
              <Row key={index} className="h-5 gap-2 px-2">
                <span aria-hidden className="size-1.5 shrink-0 bg-foreground/15" />
                <Bar w={w} tone={index % 3 === 0 ? "strong" : "quiet"} text={text} />
              </Row>
            ))}
          </Stack>
        </Shift>
        <Enter
          kind="fade"
          className="pointer-events-none absolute inset-x-0 top-0 h-8 bg-linear-to-b from-card to-transparent"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-linear-to-t from-card to-transparent" />
        <div className="absolute inset-y-1 right-1 w-1.5">
          <Shift y={22} ms={420} className={FOLLOW}>
            <Press action="drag" drag={{ y: 22 }}>
              <span className="block h-[60px] w-1.5 bg-foreground/25" />
            </Press>
          </Shift>
        </div>
      </Sheet>
    ),
  },

  // One accordion, three sections in a bordered box. The pointer clicks the third header: its item
  // takes `muted`, the chevron swaps on the frame (up), and the panel (two switch rows) unfolds,
  // height and opacity 200ms ease-out.
  accordion: {
    draw: () => (
      <div className="h-[136px] w-56">
        <Sheet className="flex flex-col overflow-hidden">
          <Row className="h-[26px] justify-between px-2.5">
            <Bar w={20} tone="strong" text="Getting started" act />
            <Icon as={ChevronDownIcon} />
          </Row>
          <Rule />
          <Row className="h-[26px] justify-between px-2.5">
            <Bar w={20} tone="strong" text="Billing details" act />
            <Icon as={ChevronDownIcon} />
          </Row>
          <Rule />
          <Fill tone="muted" flip className="w-full flex-col items-stretch!">
            <Press className="w-full" aim="top-1/2 right-4">
              <Row className="h-[26px] w-full justify-between px-2.5">
                <Bar w={18} tone="strong" text="Notifications" />
                <Turn instant>
                  <Icon as={ChevronDownIcon} />
                </Turn>
              </Row>
            </Press>
            <Fold kind="accordion">
              <Stack className="gap-1.5 px-2.5 pt-0.5 pb-3">
                <Row className="justify-between">
                  <Bar w={15} text="Email alerts" act />
                  <Toggle on />
                </Row>
                <Row className="justify-between">
                  <Bar w={14} text="Push alerts" act />
                  <Toggle />
                </Row>
              </Stack>
            </Fold>
          </Fill>
        </Sheet>
      </div>
    ),
  },

  // One ghost trigger, left-aligned, and its own bordered region below it. The pointer clicks the
  // trigger (0.97), the chevron turns (200ms) and the region unfolds in place (rows 260ms, body
  // opacity 220ms after 40ms).
  collapsible: {
    draw: () => (
      <div className="h-[84px] w-52">
        <Stack className="gap-0">
          <Press scale="button" className="self-start">
            <Btn kind="ghost" className="gap-1 pr-2 pl-2.5">
              <Bar w={16} tone="strong" text="Show details" />
              <Turn>
                <Icon as={ChevronDownIcon} />
              </Turn>
            </Btn>
          </Press>
          <Fold kind="collapsible">
            <div className="pt-2">
              <div className="flex flex-col gap-2 border border-foreground/15 p-3">
                <Bar w={25} text="Visible to your team" />
                <Bar w={21} text="Last edited today" />
              </div>
            </div>
          </Fold>
        </Stack>
      </div>
    ),
  },

  // A paragraph cut after three lines, its last line under the fade, and the "show more" button on
  // its hairline below. The pointer clicks the button (0.97): the region grows by two lines (260ms
  // ease-out; the real one is 280ms), the fade clears over the same 280ms and the chevron turns
  // (200ms).
  "show-more": {
    draw: () => (
      <div className="h-[134px] w-56">
        <Sheet className="flex flex-col gap-3 p-3.5">
          <div>
            <div className="relative">
              <Stack>
                <Bar w={44} tone="quiet" text="Your invoices move to a new billing" />
                <Bar w={44} tone="quiet" text="provider on June 1. Your plan stays" />
                <Bar w={40} tone="quiet" text="the same, and so does your card." />
              </Stack>
              <Leave className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-linear-to-t from-card to-transparent [transition-duration:280ms]!" />
            </div>
            <Fold kind="collapsible">
              <Stack className="pt-2">
                <Bar w={36} tone="quiet" text="No action is needed from you." />
                <Bar w={35} tone="quiet" text="Reply if you have questions." />
              </Stack>
            </Fold>
          </div>
          <Row className="gap-3">
            <Rule className="flex-1" />
            <Press scale="button">
              <Btn kind="ghost" className="gap-1 pr-2 pl-3">
                <Bar w={12} tone="strong" text="Show more" />
                <Turn>
                  <Icon as={ChevronDownIcon} />
                </Turn>
              </Btn>
            </Press>
            <Rule className="flex-1" />
          </Row>
        </Sheet>
      </div>
    ),
  },

  // One key chord, ⌘ K, drawn large (the glyphs are the component's identity). The real Kbd is
  // static: nothing is marked and no pointer comes.
  kbd: {
    draw: () => (
      <div className="grid h-[120px] w-56 place-items-center">
        <span className="inline-flex scale-[3] items-center gap-1">
          <Key>⌘</Key>
          <Key>K</Key>
        </span>
      </div>
    ),
  },
};
