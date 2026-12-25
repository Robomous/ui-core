/*
 * Component cards. Forms (first half): each component's basic example, drawn with the vector kit, and
 * the interaction it plays.
 */
import {
  ArrowUpIcon,
  CheckIcon,
  CodeIcon,
  CopyIcon,
  ListIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import {
  Bar,
  Btn,
  Caret,
  Check,
  Enter,
  Field,
  Fold,
  Glyph,
  Grow,
  Icon,
  Leave,
  Press,
  Radio,
  Row,
  Rule,
  Shift,
  Sheet,
  Stack,
  cx,
  type Scene,
} from "../kit";

// The kit has no primitive for a focus ring, so the ring is a layer over the control that fades in
// 150ms with the press: the border and ring colour transition (TC 150ms) of the real field.
function Ring({ destructive, step }: { destructive?: boolean; step?: number }) {
  return (
    <Enter
      kind="fade"
      step={step}
      className={cx(
        "pointer-events-none absolute inset-0 border ring-3",
        destructive
          ? "border-destructive/50 ring-destructive/10"
          : "border-foreground/16 ring-foreground/8",
      )}
    />
  );
}

// The caret a focused field shows: it comes with the focus. With `until`, it leaves at that beat
// (the caret moves to the next line of a textarea).
function Focused({ step, until }: { step?: number; until?: number }) {
  const caret = (
    <Enter kind="fade" step={step}>
      <Caret />
    </Enter>
  );
  return until ? <Leave step={until}>{caret}</Leave> : caret;
}

export const scenes: Record<string, Scene> = {
  // A checked box and an empty one; the cursor checks the second (tick from the start, 150ms).
  checkbox: {
    // One box and its label; the pointer checks it (press 0.92; the tick drawn from the start in
    // 150ms strong ease-out).
    draw: () => (
      <Sheet className="flex w-52 items-start gap-2.5 px-3.5 py-3.5">
        <Press scale="control">
          <Check flip />
        </Press>
        <Stack className="gap-1.5 pt-0.5">
          <Bar w={22} tone="strong" text="Email me updates" act />
          <Bar w={25} text="Every Monday at 9:00" />
        </Stack>
      </Sheet>
    ),
  },

  // Input: one labelled field, typed into. The pointer clicks it (border + ring 150ms; no press
  // scale), the placeholder goes and the value types in 420ms 250ms later, the caret following.
  input: {
    draw: () => (
      <Sheet className="flex w-56 flex-col gap-2 px-3.5 py-3.5">
        <Bar w={14} tone="strong" text="Work email" />
        <Press text className="w-full" aim="top-1/2 left-1/3">
          <Field className="relative w-full">
            <span className="relative flex h-3 flex-1 items-center">
              <Leave className="absolute left-0">
                <Bar w={20} tone="faint" text="Enter your email" />
              </Leave>
              <Row className="gap-px">
                <Grow typing to={22} step={0.3} text="alex@example.com" />
                <Focused step={0.2} />
              </Row>
            </span>
            <Ring />
          </Field>
        </Press>
      </Sheet>
    ),
  },

  // SearchInput: the magnifier ahead, a placeholder. Step 0: the pointer clicks in (ring 150ms).
  // 250ms later the query types in 420ms and, with the first letters, the clear button appears (the
  // real one has no motion of its own: approximated with a 150ms fade).
  "search-input": {
    draw: () => (
      <Sheet className="w-56 p-2.5">
        <Press text className="w-full" aim="top-1/2 left-1/2">
          <Field className="relative h-8 w-full">
            <Icon as={SearchIcon} className="text-foreground/50" />
            <span className="relative flex h-3 flex-1 items-center">
              <Leave className="absolute left-0">
                <Bar w={18} tone="faint" text="Search members" />
              </Leave>
              <Row className="gap-px">
                <Grow typing to={15} step={0.3} text="Alex Morgan" />
                <Focused step={0.2} />
              </Row>
            </span>
            <Enter kind="fade" step={0.4}>
              <span className="grid size-4 place-items-center bg-muted">
                <Icon as={XIcon} className="size-2.5 text-foreground/60" />
              </span>
            </Enter>
            <Ring />
          </Field>
        </Press>
      </Sheet>
    ),
  },

  // InputGroup: a prefix segment ("https://") and a suffix button welded to the value by 1px
  // dividers. Step 0: the pointer clicks the value; the whole group takes border + ring (150ms),
  // the value types in 420ms. Step 1: it clicks the suffix button (press 0.97), Copy cross-fades to Check
  // (150ms; the kit's Swap ignores `step`).
  "input-group": {
    draw: () => (
      <Sheet className="flex w-56 flex-col gap-2 px-3.5 py-3.5">
        <Bar w={16} tone="strong" text="Profile link" />
        <span className="relative flex h-8 w-full">
          <span className="flex w-full items-stretch overflow-hidden border border-foreground/12 bg-card">
            <span className="grid place-items-center bg-muted/70 px-2">
              <Glyph className="text-foreground/55">https://</Glyph>
            </span>
            <Rule vertical />
            <Press text className="flex-1" aim="top-1/2 left-1/3">
              <span className="relative flex flex-1 items-center px-2">
                <Leave className="absolute left-2">
                  <Bar w={14} tone="faint" text="Your handle" />
                </Leave>
                <Row className="gap-px">
                  <Grow typing to={15} step={0.3} text="alex-morgan" />
                  <Focused step={0.2} />
                </Row>
              </span>
            </Press>
            <Rule vertical />
            <span className="grid place-items-center bg-muted/70 px-2">
              <Press step={1} scale="button">
                <span className="relative block size-3.5">
                  <Leave step={1} className="absolute inset-0">
                    <Icon as={CopyIcon} />
                  </Leave>
                  <Enter kind="fade" step={1} className="absolute inset-0">
                    <Icon as={CheckIcon} />
                  </Enter>
                </span>
              </Press>
            </span>
          </span>
          <Ring />
        </span>
      </Sheet>
    ),
  },

  // Label: the word itself is the target. The pointer clicks the label (no press scale) and the
  // field it names takes focus: border + ring 150ms, the caret on. Nothing is typed.
  label: {
    draw: () => (
      <Sheet className="flex w-56 flex-col gap-2 px-3.5 py-3.5">
        <Press className="self-start" aim="top-1/2 left-3">
          <Glyph className="text-[12px] text-foreground/85">Email</Glyph>
        </Press>
        <Field className="relative w-full">
          <Row className="gap-1">
            <Focused />
            <Bar w={20} tone="faint" text="name@example.com" />
          </Row>
          <Ring />
        </Field>
      </Sheet>
    ),
  },

  // Textarea: a tall field. Step 0: the pointer clicks in (ring 150ms, placeholder out), the first
  // line types in 420ms. Steps 1 and 2: the next lines type in, one beat apart, the caret moving
  // down to each (the previous one fades in 150ms).
  textarea: {
    draw: () => (
      <Sheet className="flex w-56 flex-col gap-2 px-3.5 py-3.5">
        <Bar w={16} tone="strong" text="Your message" />
        <Press text className="w-full" aim="top-1/3 left-1/2">
          <span className="relative flex h-[80px] w-full flex-col gap-2.5 border border-foreground/12 bg-card px-2.5 py-2.5">
            <Leave className="absolute inset-x-2.5 top-2.5 flex flex-col gap-2.5">
              <Bar w={25} tone="faint" text="Describe the problem" />
              <Bar w={23} tone="faint" text="Steps to reproduce" />
            </Leave>
            <Row className="gap-px">
              <Grow typing to={35} step={0.3} text="The page times out on save" />
              <Focused step={0.2} until={1} />
            </Row>
            <Row className="gap-px">
              <Grow typing to={33} step={1.1} tone="quiet" text="Every try ends in an error" />
              <Focused step={1} until={2} />
            </Row>
            <Row className="gap-px">
              <Grow typing to={15} step={2.1} tone="quiet" text="Thanks, Alex" />
              <Focused step={2} />
            </Row>
            <svg
              aria-hidden
              viewBox="0 0 10 10"
              className="absolute right-1.5 bottom-1.5 size-2.5 text-foreground/35"
            >
              <path
                d="M9 3 3 9M9 6.5 6.5 9"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
            <Ring />
          </span>
        </Press>
      </Sheet>
    ),
  },

  // Composer: step 0: the pointer clicks into the box; the placeholder goes, the text types in two
  // lines (420ms each) and as typing starts the formatting toolbar slides in beside "Aa" (fade
  // 150ms and a 200ms slide from -6px; the kit has no combined primitive). Step 1: it clicks send
  // (press 0.97); the text leaves, the placeholder comes back and the toolbar goes (the real one
  // leaves on the frame: approximated with a 150ms fade).
  composer: {
    draw: () => (
      <Sheet className="flex w-60 flex-col">
        <Press text className="w-full" aim="top-1/2 left-1/3">
          <span className="relative flex h-[58px] w-full flex-col px-3 py-3">
            <Leave className="absolute inset-x-3 top-3 flex flex-col gap-2">
              <Bar w={19} tone="faint" text="Message #design" />
              <Bar w={20} tone="faint" text="Use @ to mention" />
            </Leave>
            <Enter kind="fade" step={1} className="absolute inset-x-3 top-3 flex flex-col gap-2">
              <Bar w={19} tone="faint" text="Message #design" />
              <Bar w={20} tone="faint" text="Use @ to mention" />
            </Enter>
            <Leave step={1} className="flex flex-col gap-2">
              <Row className="gap-px">
                <Grow typing to={34} step={0.3} text="Can we move the review to" />
                <Focused step={0.2} until={0.55} />
              </Row>
              <Row className="gap-px">
                <Grow typing to={21} step={0.55} tone="quiet" text="Friday afternoon?" />
                <Focused step={0.55} />
              </Row>
            </Leave>
          </span>
        </Press>
        <Rule />
        <Row className="gap-1 px-2 py-2">
          <Glyph className="grid h-6 w-5 place-items-center">Aa</Glyph>
          <Leave step={1}>
            <Enter kind="fade" step={0.3}>
              <Shift x={6} step={0.3} className="relative -left-1.5">
                <Row className="gap-0 border-l border-foreground/12 pl-1">
                  <Glyph className="grid size-5 place-items-center font-bold">B</Glyph>
                  <Glyph className="grid size-5 place-items-center italic">I</Glyph>
                  <Icon as={CodeIcon} className="mx-px" />
                  <Icon as={ListIcon} className="mx-px" />
                </Row>
              </Shift>
            </Enter>
          </Leave>
          <span className="flex-1" />
          <svg
            aria-hidden
            viewBox="0 0 12 12"
            className="size-4 shrink-0 -rotate-90 text-foreground/50"
          >
            <circle
              cx="6"
              cy="6"
              r="4.5"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.3"
              strokeWidth="1.6"
            />
            <circle
              cx="6"
              cy="6"
              r="4.5"
              fill="none"
              stroke="currentColor"
              strokeDasharray="8 28"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <Bar w={4} text="42" />
          <Press step={1} scale="button" hover>
            <Btn kind="primary" square>
              <Icon as={ArrowUpIcon} />
            </Btn>
          </Press>
        </Row>
      </Sheet>
    ),
  },

  // Field: label, control and description. The pointer presses the submit button (press 0.97, hover
  // as it arrives); half a beat later the invalid message folds in under the description (rows 200ms
  // ease-out, text 200ms after 50ms) and the control's edge turns destructive (150ms). The message's
  // row is reserved so nothing moves.
  field: {
    draw: () => (
      <Sheet className="flex w-56 flex-col gap-2 px-3.5 py-3.5">
        <Bar w={11} tone="strong" text="Username" />
        <Row className="gap-2">
          <span className="relative flex h-7 flex-1 items-center border border-foreground/12 bg-card px-2.5">
            <Bar w={15} tone="strong" text="alex_morgan" />
            <Ring destructive step={0.5} />
          </span>
          <Press scale="button" hover>
            <Btn kind="primary" className="px-3.5">
              <Bar w={7} tone="on-primary" text="Check" />
            </Btn>
          </Press>
        </Row>
        <div className="h-8">
          <Bar w={23} tone="faint" text="3 to 20 characters" />
          <Fold step={0.5}>
            <div className="pt-2">
              <Bar w={23} tone="destructive" text="Username is taken" />
            </div>
          </Fold>
        </div>
      </Sheet>
    ),
  },

  // Three options, one chosen. The cursor picks the second: its dot scales 0.6 → 1 with its
  // opacity (150ms EO), the old dot is cut on the frame, press 0.92.
  "radio-group": {
    draw: () => (
      <Sheet className="flex w-52 flex-col gap-3.5 px-3.5 py-3.5">
        <Row className="gap-2.5">
          <Radio on flip />
          <Bar w={7} tone="strong" text="Owner" act />
        </Row>
        <Row className="gap-2.5">
          <Press scale="control">
            <Radio flip />
          </Press>
          <Bar w={8} tone="strong" text="Editor" act />
        </Row>
        <Row className="gap-2.5">
          <Radio />
          <Bar w={8} tone="strong" text="Viewer" act />
        </Row>
      </Sheet>
    ),
  },
};
