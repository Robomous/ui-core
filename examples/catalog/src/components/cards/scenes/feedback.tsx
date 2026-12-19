/*
 * Component cards. feedback: each component's basic example, drawn with the vector kit, and the
 * interaction it plays.
 */
import type { ReactNode } from "react";
import {
  CircleAlertIcon,
  CircleCheckIcon,
  InboxIcon,
  Loader2Icon,
  PlayIcon,
  PlusIcon,
  UploadIcon,
} from "lucide-react";

import {
  Bar,
  Btn,
  Enter,
  Fill,
  Fold,
  Glyph,
  Icon,
  Leave,
  Press,
  Row,
  Rule,
  Shift,
  Sheet,
  Stack,
  cx,
  type Scene,
} from "../kit";

/** A status icon in its role (the kit's `Icon` is neutral). */
function Status({
  as: Drawn,
  tone,
  className,
}: {
  as: typeof CircleAlertIcon;
  tone: "destructive" | "success";
  className?: string;
}) {
  return (
    <Drawn
      aria-hidden
      strokeWidth={1.75}
      className={cx(
        "size-3.5 shrink-0",
        tone === "destructive" ? "text-destructive" : "text-success",
        className,
      )}
    />
  );
}

/**
 * A bar in any role colour, for the few places the kit's tones do not reach (a status badge). Its
 * `text` is the badge's word, which the text modes show in the colour `className` gives it.
 */
function Mark({ w, text, className }: { w: number; text?: string; className: string }) {
  return (
    <span
      aria-hidden
      data-word={text}
      style={{ width: w * 4 }}
      className={cx("k-bar block h-1.5 shrink-0 rounded-full", className)}
    />
  );
}

/** A grey placeholder block, as Skeleton is: `bg-foreground/10`, thicker than a word bar. */
function Block({ className }: { className?: string }) {
  return <span aria-hidden className={cx("k-pulse block shrink-0 bg-foreground/10", className)} />;
}

/**
 * A primary button whose label gives way to a busy state (disabled, dimmed) at the press. Both
 * states are stacked in one sized box, so neither pushes the other (150ms cross-fade).
 */
function Pending({
  idle,
  busy,
  className,
}: {
  idle: ReactNode;
  busy: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("relative h-7", className)}>
      <Leave className="absolute inset-0">
        <Btn kind="primary" className="w-full">
          {idle}
        </Btn>
      </Leave>
      <Enter kind="fade" className="absolute inset-0">
        <Btn kind="primary" className="w-full opacity-55">
          {busy}
        </Btn>
      </Enter>
    </div>
  );
}

/** A button as the toast exemplar draws it: label, a spinner for one beat, the label again. */
function SaveButton() {
  return (
    <Btn kind="primary" className="relative w-16">
      <Leave className="absolute inset-0 grid place-items-center">
        <Bar w={5} tone="on-primary" text="Save" />
      </Leave>
      <Enter kind="fade" className="absolute inset-0 grid place-items-center">
        <Leave step={1}>
          <Loader2Icon className="k-spin size-3.5 text-primary-foreground" strokeWidth={2} />
        </Leave>
      </Enter>
      <Enter kind="fade" step={1} className="absolute inset-0 grid place-items-center">
        <Bar w={5} tone="on-primary" text="Save" />
      </Enter>
    </Btn>
  );
}

/** Frames that take each other's place in one cell, one per beat from step 0 (150ms fades). */
function Frames({ frames, className }: { frames: ReactNode[]; className?: string }) {
  const cell = "col-start-1 row-start-1";
  const last = frames.length - 1;
  return (
    <div className={cx("grid", className)}>
      {frames.map((frame, index) =>
        index === 0 ? (
          <Leave key={index} step={1} className={cell}>
            {frame}
          </Leave>
        ) : index === last ? (
          <Enter key={index} kind="fade" step={index} className={cell}>
            {frame}
          </Enter>
        ) : (
          <Enter key={index} kind="fade" step={index} className={cell}>
            <Leave step={index + 1}>{frame}</Leave>
          </Enter>
        ),
      )}
    </div>
  );
}

/**
 * A small app: a nav column and a content area. The pointer clicks the second nav item, which
 * takes the active fill (150ms) as the first lets it go; the old screen is `old`, and `children`
 * lay out what the navigation brings, each in its own absolutely placed layer.
 */
function Screen({ old, children }: { old: ReactNode; children: ReactNode }) {
  return (
    <div className="relative flex h-36 w-60 overflow-hidden border border-foreground/8 bg-card">
      <div className="flex w-16 shrink-0 flex-col gap-1 border-r border-foreground/8 p-1.5">
        <Fill tone="muted" ink on flip className="h-6 w-full px-2">
          <Bar w={5} text="Home" />
        </Fill>
        <Press scale="soft" className="w-full">
          <Fill tone="muted" ink flip className="h-6 w-full px-2">
            <Bar w={5} text="Team" />
          </Fill>
        </Press>
        <Fill tone="muted" ink className="h-6 w-full px-2">
          <Bar w={6} text="Files" />
        </Fill>
      </div>
      <div className="relative min-w-0 flex-1">
        <Leave className="absolute inset-0 p-3">{old}</Leave>
        {children}
      </div>
    </div>
  );
}

/** The screen a navigation leaves: a heading and three list rows. */
const OLD_SCREEN = (
  <Stack className="gap-2.5">
    <Bar w={16} tone="strong" text="Recent files" />
    {[
      { name: "Budget.xlsx", w: 14, when: "Today", ww: 6 },
      { name: "Brand guide.pdf", w: 19, when: "Mon", ww: 4 },
      { name: "Team photo.png", w: 18, when: "Fri", ww: 4 },
    ].map((row, index) => (
      <Row key={index} className="justify-between border-t border-foreground/8 pt-2.5">
        <Bar w={row.w} tone="quiet" text={row.name} />
        <Bar w={row.ww} tone="faint" text={row.when} />
      </Row>
    ))}
  </Stack>
);

export const scenes: Record<string, Scene> = {
  // A save that fails, in a small form. The pointer clicks Save (0.97): its label gives way to a
  // spinning loader for a beat, the label returns, and the Alert enters above the form (no motion
  // of its own, so a plain 150ms fade). Its slot is reserved, so nothing is pushed.
  alert: {
    draw: () => (
      <div className="flex h-36 w-60 flex-col gap-2.5 overflow-hidden border border-foreground/8 bg-card p-3">
        <Enter kind="fade" step={1}>
          <Row className="items-start gap-2.5 border border-foreground/14 px-2.5 py-2">
            <Status as={CircleAlertIcon} tone="destructive" className="mt-px" />
            <Stack className="min-w-0 flex-1 gap-1.5 pt-0.5">
              <Bar w={18} tone="strong" text="Couldn't save" />
              <Bar w={26} text="Check your connection" />
            </Stack>
          </Row>
        </Enter>
        <Bar w={16} tone="strong" text="Edit profile" />
        <Row className="gap-2">
          <span className="flex h-7 flex-1 items-center border border-foreground/12 bg-card px-2.5">
            <Bar w={20} tone="faint" text="alex@example.com" act />
          </span>
          <Press scale="button">
            <SaveButton />
          </Press>
        </Row>
      </div>
    ),
  },

  // One badge on a row, with the action that changes it. The pointer clicks Publish (0.97); the
  // badge goes from the quiet "Draft" to the success "Live" in the 150ms colour transition (the
  // only motion a badge has). Drawn as the Live badge under the Draft one, which fades out.
  badge: {
    draw: () => (
      <Sheet className="flex w-56 flex-col gap-3 p-3.5">
        <Row className="justify-between">
          <Stack className="gap-1.5">
            <Bar w={12} tone="strong" text="Q3 report" />
            <Bar w={24} tone="faint" text="Updated 2 hours ago" />
          </Stack>
          <span className="relative block h-5 w-16 shrink-0">
            <span className="absolute inset-0 inline-flex items-center justify-center bg-success-surface">
              <Mark w={5} text="Live" className="bg-success/75 text-success" />
            </span>
            <Leave className="absolute inset-0">
              <span className="inline-flex h-5 w-full items-center justify-center bg-muted">
                <Mark w={6} text="Draft" className="bg-foreground/35 text-muted-foreground" />
              </span>
            </Leave>
          </span>
        </Row>
        <Rule />
        <Row className="justify-end">
          <Press scale="button">
            <Btn kind="primary">
              <Bar w={9} tone="on-primary" text="Publish" />
            </Btn>
          </Press>
        </Row>
      </Sheet>
    ),
  },

  // A form: a field and its submit. The pointer clicks Submit (0.97); the field's message opens
  // under it (FieldError row: 200ms ease-out, text after 50ms). The card is a fixed height, so
  // the opening row pushes nothing.
  error: {
    draw: () => (
      <Sheet className="flex h-28 w-56 flex-col gap-2 p-3.5">
        <Bar w={19} tone="strong" text="Reset password" />
        <Row className="gap-2">
          <span className="flex h-7 flex-1 items-center border border-foreground/12 bg-card px-2.5">
            <Bar w={15} tone="faint" text="alex@example" act />
          </span>
          <Press scale="button">
            <Btn kind="primary">
              <Bar w={12} tone="on-primary" text="Send link" />
            </Btn>
          </Press>
        </Row>
        <Fold>
          <Row className="gap-1.5 pt-1">
            <Status as={CircleAlertIcon} tone="destructive" className="size-3" />
            <Bar w={24} tone="destructive" text="Enter a valid email" />
          </Row>
        </Fold>
      </Sheet>
    ),
  },

  // An upload, the real Progress (caption, percent, four stages). The pointer clicks Upload
  // (0.97); the second stage fills at once (step 0), the third half a beat of work later (step
  // 1). Each change is 160ms (the real fill is a critically damped spring, about 160ms to 95%;
  // this is the nearest primitive, a 160ms strong ease-out slide).
  progress: {
    draw: () => (
      <Sheet className="flex w-56 flex-col gap-3 p-3.5">
        <Row className="justify-between">
          <Stack className="gap-1.5">
            <Bar w={16} tone="strong" text="Upload files" />
            <Bar w={15} tone="faint" text="2 of 4 files" />
          </Stack>
          <Press scale="button">
            <Btn kind="outline">
              <Icon as={UploadIcon} />
              <Bar w={8} tone="strong" text="Upload" />
            </Btn>
          </Press>
        </Row>
        <Stack className="gap-2">
          <Row className="justify-between">
            <Bar w={19} tone="strong" text="Scanning files" />
            <Bar w={4} tone="quiet" text="50%" />
          </Row>
          <div className="grid grid-cols-4 gap-1">
            {[0, 1, 2, 3].map((index) => (
              <span key={index} className="relative block h-1.5 overflow-hidden bg-muted">
                {index === 0 ? (
                  <span className="block h-full w-full bg-progress" />
                ) : index < 3 ? (
                  <Shift
                    step={index - 1}
                    x={index === 1 ? 46 : 23}
                    ms={160}
                    className="h-full w-full"
                  >
                    <span className="block h-full w-full bg-progress" style={{ marginLeft: -46 }} />
                  </Shift>
                ) : null}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-1">
            <Bar w={8} tone="quiet" text="Queued" />
            <Bar w={5} tone="quiet" text="Sent" />
            <Bar w={9} tone="strong" text="Scanned" />
            <Bar w={6} tone="faint" text="Ready" />
          </div>
        </Stack>
      </Sheet>
    ),
  },

  // A form with a full-width submit. The pointer clicks it (0.97); its label gives way (150ms) to
  // a Spinner beside the label, and the button is disabled (dimmed). The Spinner turns 1s linear
  // while the request runs; it is still at rest. The scene ends on the busy button, not on the
  // label's return, so the card shows the Spinner.
  spinner: {
    draw: () => (
      <Sheet className="flex w-56 flex-col gap-3 p-3.5">
        <Stack className="gap-1.5">
          <Bar w={16} tone="strong" text="Welcome back" />
          <Bar w={24} tone="faint" text="Sign in to continue" />
        </Stack>
        <span className="flex h-7 items-center border border-foreground/12 bg-card px-2.5">
          <Bar w={20} tone="faint" text="alex@example.com" act />
        </span>
        <Press scale="button" className="w-full">
          <Pending
            className="w-full"
            idle={<Bar w={9} tone="on-primary" text="Sign in" />}
            busy={
              <>
                <Loader2Icon
                  className="k-spin size-3.5 shrink-0 text-primary-foreground"
                  strokeWidth={2}
                  aria-hidden
                />
                <Bar w={14} tone="on-primary" text="Signing in" />
              </>
            }
          />
        </Press>
      </Sheet>
    ),
  },

  // A card with a Sync button. The pointer clicks it (0.97); its label gives way (150ms) to the
  // words and LoadingDots (1.2s loop, 160ms apart; the dots are caught mid-breath at rest), and
  // the button is disabled (dimmed). The scene ends on the busy button, so the card shows the dots.
  "loading-dots": {
    draw: () => (
      <Sheet className="flex w-56 flex-col gap-3.5 p-3.5">
        <Stack className="gap-1.5">
          <Bar w={23} tone="strong" text="Sync your account" />
          <Bar w={29} tone="faint" text="Last synced 2 hours ago" />
          <Bar w={28} tone="faint" text="Syncs every 15 minutes" />
        </Stack>
        <Row className="justify-end">
          <Press scale="button" className="w-24">
            <Pending
              className="w-full"
              idle={<Bar w={11} tone="on-primary" text="Sync now" />}
              busy={
                <>
                  <Bar w={5} tone="on-primary" text="Sync" />
                  <span className="k-dots flex items-center gap-1">
                    <span className="k-round block size-1.5 rounded-full bg-primary-foreground/30" />
                    <span className="k-round block size-1.5 rounded-full bg-primary-foreground/60" />
                    <span className="k-round block size-1.5 rounded-full bg-primary-foreground/95" />
                  </span>
                </>
              }
            />
          </Press>
        </Row>
      </Sheet>
    ),
  },

  // A terminal line where Run was clicked. The pointer clicks Run (0.97): the output prints
  // (150ms fade), a finished line and two running ones. Then, a beat at a time (steps 1 and 2),
  // the glyph turns to its next frame and the bar fills a notch; in the real one the glyph
  // changes every 80ms, here a beat, as a 150ms cross-fade.
  "ascii-loader": {
    draw: () => (
      <Stack className="w-56 gap-2.5">
        <Row className="justify-between">
          <Bar w={18} tone="strong" text="Build project" />
          <Press scale="button">
            <Btn kind="primary">
              <Icon as={PlayIcon} />
              <Bar w={4} tone="on-primary" text="Run" />
            </Btn>
          </Press>
        </Row>
        <div className="flex flex-col border border-foreground/10 bg-foreground/[0.06] p-2.5 font-mono text-[10px] leading-4 text-foreground/70">
          <Row className="h-4 gap-2">
            <span>$</span>
            <Bar w={16} tone="quiet" text="npm run build" />
          </Row>
          <Enter kind="fade">
            <Row className="h-4 gap-2">
              <span className="text-foreground/45">ok</span>
              <Bar w={23} tone="quiet" text="Dependencies ready" />
              <Bar w={5} tone="faint" className="ml-auto" text="0.8s" />
            </Row>
            <Row className="h-4 gap-2">
              <Frames
                className="text-foreground"
                frames={[<span key="a">⠋</span>, <span key="b">⠹</span>, <span key="c">⠼</span>]}
              />
              <Bar w={23} tone="strong" text="Compiling sources" />
            </Row>
            <Row className="h-4 gap-2">
              <Frames
                className="whitespace-pre text-foreground"
                frames={[
                  <span key="a">{"[==>       ]"}</span>,
                  <span key="b">{"[=====>    ]"}</span>,
                  <span key="c">{"[========> ]"}</span>,
                ]}
              />
              <Bar w={11} tone="strong" text="12 of 48" />
            </Row>
          </Enter>
        </div>
      </Stack>
    ),
  },

  // A navigation. The pointer clicks the second nav item (0.96, its fill 150ms): the old screen
  // fades (150ms) and skeleton blocks take its place, pulsing (2s) for a beat; then the profile
  // header arrives (fade + 6px up, 240ms) while the list below is still loading, so the card
  // shows the Skeleton at rest.
  skeleton: {
    draw: () => (
      <Screen old={OLD_SCREEN}>
        <Enter kind="fade" className="absolute inset-0 flex flex-col gap-3.5 p-3">
          <div className="relative h-9">
            <Leave step={1} className="absolute inset-0">
              <Row className="gap-2.5">
                <Block className="k-round size-9 rounded-full" />
                <Stack className="gap-2">
                  <Block className="h-3 w-24" />
                  <Block className="h-2.5 w-14" />
                </Stack>
              </Row>
            </Leave>
            <Enter kind="screen" step={1} className="absolute inset-0">
              <Row className="gap-2.5">
                <span className="k-round grid size-9 shrink-0 place-items-center rounded-full bg-muted">
                  <Glyph>AM</Glyph>
                </span>
                <Stack className="gap-2">
                  <Bar w={15} tone="strong" text="Alex Morgan" />
                  <Bar w={20} text="Product designer" />
                </Stack>
              </Row>
            </Enter>
          </div>
          <Stack className="gap-2">
            <Block className="h-3 w-full" />
            <Block className="h-3 w-3/4" />
            <Block className="h-3 w-1/2" />
          </Stack>
        </Enter>
      </Screen>
    ),
  },

  // A navigation to a list with nothing in it. The pointer clicks the second nav item (0.96, its
  // fill 150ms): the old screen fades (150ms) and the screen arrives as the empty state (fade +
  // 6px up, 240ms): icon tile, title, reason and the one next step.
  empty: {
    draw: () => (
      <Screen old={OLD_SCREEN}>
        <Enter kind="screen" className="absolute inset-0 p-2.5">
          <div className="flex h-full flex-col items-center justify-center gap-2 border border-dashed border-foreground/22 px-3">
            <span className="mb-0.5 grid size-8 place-items-center bg-muted">
              <Icon as={InboxIcon} className="size-4 text-foreground" />
            </span>
            <Bar w={19} tone="strong" text="No members yet" />
            <Bar w={20} tone="quiet" text="Invite your team" className="mb-1.5" />
            <Btn kind="primary" className="h-6 px-2.5">
              <Icon as={PlusIcon} />
              <Bar w={8} tone="on-primary" text="Invite" />
            </Btn>
          </div>
        </Enter>
      </Screen>
    ),
  },

  // A small screen with a button. The press fires a toast that rises into the bottom-end corner
  // (translateY(100%) + opacity, 400ms; it leaves the same way). The button presses 0.96.
  toast: {
    // A toast answers a promise. The pointer clicks Save (0.97); its label gives way to a spinning
    // loader while the request runs (Spinner: 1s linear); a beat later it resolves: the label
    // returns and the toast rises into the corner (Sonner: translateY(100%) → 0 with its opacity,
    // 400ms).
    draw: () => (
      <div className="relative h-36 w-60 overflow-hidden border border-foreground/8 bg-card">
        <div className="flex flex-col gap-2 p-3">
          <Bar w={16} tone="strong" text="Edit profile" />
          <Bar w={25} text="Visible to your team" />
          <Bar w={30} text="Updates apply right away" />
        </div>
        <div className="absolute top-3 right-3">
          <Press scale="button">
            <Btn kind="primary" className="relative w-16">
              <Leave className="absolute inset-0 grid place-items-center">
                <Bar w={5} tone="on-primary" text="Save" />
              </Leave>
              <Enter kind="fade" className="absolute inset-0 grid place-items-center">
                <Leave step={1}>
                  <Loader2Icon
                    className="k-spin size-3.5 text-primary-foreground"
                    strokeWidth={2}
                  />
                </Leave>
              </Enter>
              <Enter kind="fade" step={1} className="absolute inset-0 grid place-items-center">
                <Bar w={5} tone="on-primary" text="Save" />
              </Enter>
            </Btn>
          </Press>
        </div>
        <Enter kind="toast" step={1} className="absolute right-2.5 bottom-2.5 z-20">
          <Sheet float className="flex w-40 items-center gap-2 px-2.5 py-2.5">
            <CircleCheckIcon className="size-3.5 shrink-0 text-success" strokeWidth={2} />
            <Stack className="gap-1.5">
              <Bar w={18} tone="strong" text="Changes saved" />
              <Bar w={10} text="Just now" />
            </Stack>
          </Sheet>
        </Enter>
      </div>
    ),
  },
};
