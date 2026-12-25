/*
 * Component cards. Navigation: each component's basic example, drawn with the vector kit, and the
 * interaction it plays.
 */
import { Fragment } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import {
  Bar,
  Enter,
  Fill,
  Glyph,
  Icon,
  Leave,
  Press,
  Row,
  Rule,
  Sheet,
  Stack,
  type Scene,
} from "../kit";

const TAB = "h-6 rounded-md px-3";
const SEP = "size-3.5 text-foreground/30!";
const OUTLINE =
  "absolute inset-0 rounded-lg border border-foreground/10 bg-card shadow-[0_1px_2px_oklch(0_0_0/0.05)]";
const PAGES = [1, 2, 3, 4, 5];
// The Components page's list (breadcrumb): each link's name and its bar width.
const COMPONENTS: [string, number][] = [
  ["Accordion", 11],
  ["Alert", 6],
  ["Avatar", 8],
];

// The two pages of the list: each row's title and its bar width (Tailwind units).
const PAGE_ONE: [string, number][] = [
  ["Onboarding flow", 20],
  ["Website copy and tone", 28],
  ["Pricing page", 16],
];
const PAGE_FOUR: [string, number][] = [
  ["Q3 launch checklist", 26],
  ["Team notes", 14],
  ["Board deck draft", 22],
];

/** Three list rows, 28px each with a rule between (86px): a tile and a title, or their skeleton. */
function ListRows({ rows, skeleton }: { rows: [string, number][]; skeleton?: boolean }) {
  return (
    <div className="flex flex-col">
      {rows.map(([text, w], index) => (
        <Fragment key={index}>
          {index > 0 && <Rule />}
          <Row className="h-7 gap-2.5 px-3">
            <span className="block size-3.5 bg-foreground/10" />
            {skeleton ? (
              <span style={{ width: w * 4 }} className="block h-2 bg-foreground/10" />
            ) : (
              <Bar w={w} tone="strong" text={text} />
            )}
          </Row>
        </Fragment>
      ))}
    </div>
  );
}

export const scenes: Record<string, Scene> = {
  // A tab list over its panel; the pointer picks the second tab: the active fill moves to it
  // (150ms colour transition; there is no sliding indicator) and the panel becomes the second
  // tab's, on the frame.
  tabs: {
    draw: () => (
      <Stack className="w-56 gap-2.5">
        <div className="flex gap-0.5 self-start rounded-lg bg-muted p-[3px]">
          <Fill tone="card" ink on flip className={TAB}>
            <Bar w={9} tone="strong" text="Profile" />
          </Fill>
          <Press>
            <Fill tone="card" ink flip className={TAB}>
              <Bar w={5} text="Team" />
            </Fill>
          </Press>
          <Fill tone="card" ink className={TAB}>
            <Bar w={9} text="Billing" />
          </Fill>
        </div>
        {/* The panel belongs to the tab: it changes with it, on the frame (Radix swaps the
            content; there is no transition). */}
        <Sheet className="relative h-[74px]">
          <Leave className="absolute inset-0 flex flex-col gap-2 p-3 [transition-duration:0s]!">
            <Bar w={22} tone="strong" text="Personal details" className="leading-none!" />
            <Bar w={33} text="Update your name and email" className="leading-none!" />
            <Bar w={24} text="Shown on your posts" className="leading-none!" />
          </Leave>
          <Enter
            kind="fade"
            className="absolute inset-0 flex flex-col gap-2 p-3 [--after:0ms] [transition-duration:0s]!"
          >
            <Row className="gap-2">
              <span aria-hidden className="size-6 shrink-0 bg-muted" />
              <Stack className="gap-1.5">
                <Bar w={15} tone="strong" text="Alex Morgan" className="leading-none!" />
                <Bar w={6} text="Owner" className="leading-none!" />
              </Stack>
            </Row>
            <Bar w={38} text="Members can edit every project" className="leading-none!" />
          </Enter>
        </Sheet>
      </Stack>
    ),
  },

  // A trail over the page it leads. The pointer clicks the middle crumb, a link: the trail loses
  // its last crumb and "Components" becomes the current page (the label darkens, 150ms); the old
  // screen leaves (150ms), a skeleton shows while the next one loads (pulse, 2s), and a beat later
  // the Components screen arrives (fade + 6px up, 240ms). The real link also underlines on hover.
  breadcrumb: {
    draw: () => (
      <Sheet className="flex w-56 flex-col gap-3 p-3">
        <Row className="h-5 gap-1">
          <Bar w={5} text="Docs" act />
          <Icon as={ChevronRightIcon} className={SEP} />
          <Press>
            <Fill flip ink className="bg-transparent! py-1 shadow-none!">
              <Bar w={13} text="Components" />
            </Fill>
          </Press>
          <Leave className="flex items-center gap-1">
            <Icon as={ChevronRightIcon} className={SEP} />
            <Bar w={8} tone="strong" text="Button" className="leading-none!" />
          </Leave>
        </Row>
        <Rule />
        <div className="relative h-[68px]">
          <Leave className="absolute inset-0 flex flex-col gap-2">
            <Bar w={8} tone="strong" text="Button" className="leading-none!" />
            <Bar
              w={39}
              tone="faint"
              text="Triggers an action when pressed"
              className="leading-none!"
            />
            <Bar w={33} tone="faint" text="Primary, outline and ghost" className="leading-none!" />
          </Leave>
          <Enter kind="fade" className="absolute inset-0">
            <Leave step={1}>
              <div className="k-pulse flex flex-col gap-2">
                <span className="block h-2 w-16 bg-foreground/10" />
                {[28, 20, 24].map((w) => (
                  <Row key={w}>
                    <span className="block size-3 bg-foreground/10" />
                    <span style={{ width: w * 2 }} className="block h-2 bg-foreground/10" />
                  </Row>
                ))}
              </div>
            </Leave>
          </Enter>
          <Enter kind="screen" step={1} className="absolute inset-0 flex flex-col gap-1.5">
            <Bar w={14} tone="strong" text="Components" className="leading-none!" />
            {COMPONENTS.map(([text, w]) => (
              <Row key={text}>
                <span className="block size-3 bg-foreground/10" />
                <Bar w={w} text={text} act className="leading-none!" />
              </Row>
            ))}
          </Enter>
        </div>
      </Sheet>
    ),
  },

  // Previous, five pages, Next (the labels are `hidden sm:block`: icons here); page 2 is current,
  // outlined. The pointer clicks page 4 (a Button: 0.97, 90/170ms): the outline fades off page 2
  // and onto 4 (150ms, approximating the colour transition) and the list leaves (150ms); a
  // skeleton pulses, and a beat later page 4's list arrives (fade + 6px up, 240ms).
  pagination: {
    draw: () => (
      <Stack className="w-56 gap-2.5">
        <Sheet className="relative h-[88px] overflow-hidden">
          <Leave className="absolute inset-0">
            <ListRows rows={PAGE_ONE} />
          </Leave>
          <Enter kind="fade" className="absolute inset-0">
            <Leave step={1}>
              <div className="k-pulse">
                <ListRows rows={PAGE_ONE} skeleton />
              </div>
            </Leave>
          </Enter>
          <Enter kind="screen" step={1} className="absolute inset-0">
            <ListRows rows={PAGE_FOUR} />
          </Enter>
        </Sheet>
        <Row className="gap-1">
          <span className="grid h-7 w-[30px] place-items-center">
            <Icon as={ChevronLeftIcon} />
          </span>
          {PAGES.map((page) => {
            const cell = "relative grid size-7 place-items-center";
            if (page === 2)
              return (
                <span key={page} className={cell}>
                  <Leave className={OUTLINE} />
                  <Glyph className="relative">{page}</Glyph>
                </span>
              );
            if (page === 4)
              return (
                <Press key={page} scale="button">
                  <span className={cell}>
                    <Enter kind="fade" className={OUTLINE} />
                    <Glyph className="relative">{page}</Glyph>
                  </span>
                </Press>
              );
            return (
              <span key={page} className={cell}>
                <Glyph>{page}</Glyph>
              </span>
            );
          })}
          <span className="grid h-7 w-[30px] place-items-center">
            <Icon as={ChevronRightIcon} />
          </span>
        </Row>
      </Stack>
    ),
  },
};
