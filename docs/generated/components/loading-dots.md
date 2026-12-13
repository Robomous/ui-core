# LoadingDots

> Deprecated in 0.7 for AsciiLoader. Three breathing dots for work running in the background, set inline after the words that name it.

```tsx
import { LoadingDots } from "@robomous/ui-core";
```

- **Category:** Feedback
- **Built on:** native HTML
- **Source:** `src/components/loading-dots.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

Only in code that already uses it. It is deprecated in 0.7; new code uses AsciiLoader.

## When not to use

For new code, use AsciiLoader (`variant="dots"` keeps three dots). For a spinner in a button or beside a control, use Spinner. For work you can measure, use Progress.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `LoadingDots` | `loading-dots` | Three dots for work running in the background, set inline after the words that name it: `Saving`, `Deploying`. The dots are decoration — the label carries the meaning — so they are hidden from assistive technology, and the wrapper is a polite live region that announces the label once. |

## API

### LoadingDots

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `number` | `4` | Dot diameter in px. Pass it only when the default doesn't match the adjacent type. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** native HTML, no behaviour library

## Guide

> **Note: Deprecated: use AsciiLoader**
>
> `LoadingDots` is deprecated in 0.7 and still exported. `AsciiLoader` replaces it:
> `<AsciiLoader variant="dots">Saving</AsciiLoader>` keeps three dots after the label, and its other
> variants add frame spinners, a determinate bar and a wave for an assistant that is thinking. The
> guidance on this page moved to [AsciiLoader](/components/ascii-loader), and
> [MIGRATION-0.7](https://github.com/Robomous/ui-core/blob/main/docs/MIGRATION-0.7.md) lists the edit
> for each use.

Demo `examples/catalog/src/demos/loading-dots/overview.tsx`:

```tsx
import { LoadingDots } from "@robomous/ui-core";

/** Three breathing dots after the words that name the work. */
export default function Overview() {
  return <LoadingDots className="text-muted-foreground">Saving</LoadingDots>;
}
```

### Usage

```tsx
import { LoadingDots } from "@robomous/ui-core";

export function SyncStatus() {
  return <LoadingDots className="text-muted-foreground">Syncing changes</LoadingDots>;
}
```

> **Note: The label is the status**
>
> The dots are decoration and hidden from assistive technology; the words you put in front of them
> are what is announced. Use a verb in the present tense, and never keep the dots after the work
> finishes: `Saved` with dots says the opposite of what happened.

### Composition

```text
LoadingDots           inline span, a polite live region
├─ children           the words that name the work
└─ three dots         decorative, aria-hidden
```

### Examples

#### With text

The label names the work in flight, and the dots only say it is still going. Be specific, and add a
number when you have one, so a wait longer than a second still says what is happening.

Demo `examples/catalog/src/demos/loading-dots/with-text.tsx`:

```tsx
import { LoadingDots } from "@robomous/ui-core";

/** The label names the work in flight; the dots only say it is still going. */
export default function WithText() {
  return (
    <div className="flex flex-col gap-3">
      <LoadingDots>Syncing changes</LoadingDots>
      <LoadingDots>Uploading 3 files</LoadingDots>
      <LoadingDots>Preparing your download</LoadingDots>
    </div>
  );
}
```

#### Sizes

`size` is the dot diameter in pixels, 4 by default. Pass it only when the default does not sit well
beside the type: smaller next to caption text, larger next to a heading.

Demo `examples/catalog/src/demos/loading-dots/default.tsx`:

```tsx
import { LoadingDots } from "@robomous/ui-core";

/** `size` is the dot diameter in px: smaller beside caption text, larger beside a heading. */
export default function Default() {
  return (
    <div className="flex flex-col gap-4">
      <LoadingDots size={3} className="text-[0.625rem]">
        Size 3
      </LoadingDots>
      <LoadingDots className="text-xs">Default (4)</LoadingDots>
      <LoadingDots size={6} className="text-base font-medium">
        Size 6
      </LoadingDots>
    </div>
  );
}
```

#### Colour

The dots take the current text colour, so a colour utility on the wrapper tints the label and dots
together. Use `text-muted-foreground` for background chatter and a status colour when the wait
belongs to that status.

Demo `examples/catalog/src/demos/loading-dots/tones.tsx`:

```tsx
import { LoadingDots } from "@robomous/ui-core";

/** The dots are `currentColor`, so a text colour on the wrapper tints the label and the dots together. */
export default function Tones() {
  return (
    <div className="flex flex-col gap-3">
      <LoadingDots className="text-muted-foreground">Muted</LoadingDots>
      <LoadingDots className="text-foreground">Foreground</LoadingDots>
      <LoadingDots className="text-info">Info</LoadingDots>
      <LoadingDots className="text-warning">Warning</LoadingDots>
    </div>
  );
}
```

#### Steps of a job

In a sequence, give the dots only to the step in flight. Finished steps get a check and waiting ones
stay muted, so the reader sees where the job is without a progress bar.

Demo `examples/catalog/src/demos/loading-dots/steps.tsx`:

```tsx
import { LoadingDots } from "@robomous/ui-core";
import { CircleCheckIcon, CircleDotIcon, CircleIcon } from "@robomous/ui-core/icons";

const steps = [
  { label: "Step 1", state: "done" },
  { label: "Step 2", state: "active" },
  { label: "Step 3", state: "pending" },
] as const;

const icons = {
  done: <CircleCheckIcon className="size-3.5 text-success" aria-hidden />,
  active: <CircleDotIcon className="size-3.5 text-foreground" aria-hidden />,
  pending: <CircleIcon className="size-3.5 text-muted-foreground/60" aria-hidden />,
};

/** In a sequence, only the step in flight gets the dots, so the eye finds it at once. */
export default function Steps() {
  return (
    <ol className="flex flex-col gap-2.5">
      {steps.map(({ label, state }) => (
        <li key={label} className="flex items-center gap-2.5">
          {icons[state]}
          {state === "active" ? (
            <LoadingDots>{label}</LoadingDots>
          ) : (
            <span className={state === "pending" ? "text-muted-foreground" : undefined}>
              {label}
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
```

#### In a list

In a list the dots replace a status only while it is changing. When the run finishes, swap them for
a `Badge`, so every row ends in a settled state.

Demo `examples/catalog/src/demos/loading-dots/in-context.tsx`:

```tsx
import { Badge, LoadingDots } from "@robomous/ui-core";

const jobs = [
  { name: "Job 1", pending: true },
  { name: "Job 2", pending: false },
  { name: "Job 3", pending: false },
];

/** In a list, the dots replace a status only while it is changing. */
export default function InContext() {
  return (
    <ul className="flex w-full max-w-xs flex-col gap-2">
      {jobs.map(({ name, pending }) => (
        <li key={name} className="flex items-center justify-between gap-3">
          <span className="font-medium">{name}</span>
          {pending ? (
            <LoadingDots className="text-muted-foreground">Running</LoadingDots>
          ) : (
            <Badge variant="success">Finished</Badge>
          )}
        </li>
      ))}
    </ul>
  );
}
```

### Guidelines

**Do**

- Name the work in flight: "Saving", "Uploading 312 frames".
- Use it for short, indeterminate waits that belong in a line of text.
- Swap it for a settled status as soon as the work finishes or fails.
- Inherit the text colour; set it on the wrapper if you need a tone.

**Don't**

- Don't use it with a finished verb such as "Saved".
- Don't use it without words; the dots alone say nothing.
- Don't use it when you can measure progress; show a `Progress` bar.
- Don't put it inside a button; use a `Spinner` in the icon slot.

### Accessibility

The wrapper is a polite live region (`aria-live="polite"`), so its label is announced when it
appears and the dots, hidden with `aria-hidden`, are skipped. The animation collapses under
`prefers-reduced-motion`, so the label must carry the meaning on its own.

## Related

- [AsciiLoader](ascii-loader.md): Compact character loaders for work in flight, set inline with the words that name it. Frame spinners, a glyph wave for an assistant that is thinking, and a bar whose leading cell rolls through partial glyphs.
- [Spinner](spinner.md): A spinning loading glyph that announces itself as Loading. There is no `isPending` prop on Button, so a Spinner is composed into it directly.
- [Progress](progress.md): A progress indicator that fills by `value` over `max` and feeds `aria-valuenow`. A `label` names it and brings the overall percent; `stages` names the steps, each with its own percent; `type` draws it as a bar, segments or a ring. The value moves on a spring that keeps up with bursts.
- [Skeleton](skeleton.md): A loading placeholder, an `animate-pulse` block shaped by the `className` you give it, standing in for content that has not arrived yet.
