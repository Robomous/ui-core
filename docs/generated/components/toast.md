# Toast

> A short message about something the reader just did, shown for a moment. `Toaster` follows the `dark` class on `<html>`, and typed toasts carry their status in the icon alone.

```tsx
import { Toaster } from "@robomous/ui-core";
```

- **Category:** Feedback
- **Built on:** sonner
- **Source:** `src/components/toast.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader just did something and needs a short confirmation, such as "Exported batch 0412", that goes away after a moment.

## When not to use

For a condition that stays on the page, use Alert. For an error the reader must fix, use ErrorMessage next to the field.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Toaster` | — | — |

## API

### Toaster

Accepts everything `ToasterProps` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

## Variants

None.

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** `sonner`

## Guide

Demo `examples/catalog/src/demos/toast/overview.tsx`:

```tsx
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  toast,
} from "@robomous/ui-core";
import { DownloadIcon } from "@robomous/ui-core/icons";

/** A confirmation of something the reader just did: a title that names it, a line of detail, then it leaves. */
export default function Overview() {
  return (
    <Card className="w-full max-w-sm">
      <img
        src="/assets/frames/dock.svg"
        alt="Loading dock A with four roll-up doors, staged pallets and two workers"
        className="aspect-[9/4] w-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
      />
      <CardHeader>
        <CardTitle className="font-mono">batch-0412</CardTitle>
        <CardDescription className="tabular-nums">
          940 annotated frames · 38 MB · Monterrey DC-2
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            toast.success("Batch 0412 exported", {
              description: "940 frames as COCO JSON, ready in your downloads.",
            })
          }
        >
          <DownloadIcon data-icon="inline-start" />
          Export as COCO
        </Button>
      </CardContent>
    </Card>
  );
}
```

### Usage

```tsx
import { Button, Toaster, toast } from "@robomous/ui-core";

// Once, near the app root
export function Root({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Toaster />
    </>
  );
}

// Anywhere below it
export function QueueButton() {
  return <Button onClick={() => toast("Mission queued for rb-07")}>Queue mission</Button>;
}
```

> **Warning: No Toaster, no toast**
>
> `toast()` only sends a message; the `Toaster` is what draws it. Mount exactly one near the root of
> the app. Without it nothing appears, and with two, toasts can appear twice. This catalog mounts
> one in its layout.

### Composition

One row on a card lifted half a step off the page toward `muted`, with a hairline `border` and a
short shadow. The mark sits on the title's first line; the title is semibold in the popover's ink
and the description a step lighter, both at 13px. Action, cancel and a round X trail on the same
line. There is no progress bar: the toast leaves when its time is up, and hovering it holds it.

```text
Toaster                  mounted once, near the root
toast(message, options)  called from anywhere
├─ toast.success | info | warning | error
├─ toast.promise(promise, { loading, success, error })
└─ options: description · action · cancel · duration
```

### Examples

#### Intents

Four intents beyond a plain `toast()`: `success`, `info`, `warning` and `error`. The card stays
neutral, the same lifted grey for every intent; each one supplies a solid mark in its status colour,
with a shape of its own, so the colour is never the only cue. The function you call is the state,
so there is no `variant` prop.

Demo `examples/catalog/src/demos/toast/intents.tsx`:

```tsx
import { Button, toast } from "@robomous/ui-core";
import {
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
} from "@robomous/ui-core/icons";

/** Four intents beyond a plain `toast()`: each supplies its own icon, and there is no `variant` prop to reach for instead. */
export default function Intents() {
  return (
    <div className="grid w-full max-w-sm grid-cols-2 gap-3">
      <Button variant="outline" onClick={() => toast.success("Key rk_live_4f2a revoked")}>
        <CircleCheckIcon data-icon="inline-start" />
        toast.success
      </Button>
      <Button variant="outline" onClick={() => toast.info("Retraining queued for detector-v3.2")}>
        <InfoIcon data-icon="inline-start" />
        toast.info
      </Button>
      <Button variant="outline" onClick={() => toast.warning("Storage almost full: 92% used")}>
        <TriangleAlertIcon data-icon="inline-start" />
        toast.warning
      </Button>
      <Button variant="outline" onClick={() => toast.error("Couldn't reach the ingest bucket")}>
        <CircleAlertIcon data-icon="inline-start" />
        toast.error
      </Button>
    </div>
  );
}
```

#### With a description

`description` adds a second line under the message, for detail that does not belong in the title.
Keep the title a complete sentence on its own, since the description can be missed.

Demo `examples/catalog/src/demos/toast/with-description.tsx`:

```tsx
import {
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  toast,
} from "@robomous/ui-core";

/** `description` adds a second line under the title, for detail that does not belong in the title itself. */
export default function WithDescription() {
  return (
    <Item variant="outline" className="w-full max-w-md">
      <ItemMedia variant="image" className="size-10 rounded-md">
        <img
          src="/assets/frames/floor-2.svg"
          alt=""
          loading="lazy"
          className="outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="font-mono">batch-0043</ItemTitle>
        <ItemDescription className="tabular-nums">
          1,204 frames · needs reprocessing
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            toast.error("Batch 0043 failed to process", {
              description: "Two frames reference a class that no longer exists.",
            })
          }
        >
          Reprocess
        </Button>
      </ItemActions>
    </Item>
  );
}
```

#### With an action

`action` puts one button on the toast, beside the X on the title's line, for the single place the
reader will want to go next. It closes the toast when clicked. The toast stays short, so offer an action instead of a second sentence.

Demo `examples/catalog/src/demos/toast/with-action.tsx`:

```tsx
import {
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  toast,
} from "@robomous/ui-core";

/** An action button on the toast itself, for the one place the reader will want to go next. */
export default function WithAction() {
  return (
    <Item variant="outline" className="w-full max-w-md">
      <ItemMedia variant="image" className="size-10 rounded-md">
        <img
          src="/assets/frames/dock-2.svg"
          alt=""
          loading="lazy"
          className="outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="font-mono">detector-v3.2</ItemTitle>
        <ItemDescription className="tabular-nums">
          Fine-tune on batch 0412 · 14 classes
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button
          variant="default"
          size="sm"
          onClick={() =>
            toast.success("Training run-0419 started", {
              description: "Queued on 2 GPUs. First epoch in about 4 minutes.",
              action: {
                label: "View run",
                onClick: () => toast.info("Opening run-0419"),
              },
            })
          }
        >
          Start run
        </Button>
      </ItemActions>
    </Item>
  );
}
```

#### Undo

`cancel` and `action` together put a Dismiss and an Undo on the title's line, where the X would be. A
toast with its own Dismiss drops the X, so there is one way out, not two. This is the right alternative to
a confirmation dialog for a reversible action.

Demo `examples/catalog/src/demos/toast/undo.tsx`:

```tsx
import {
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  toast,
} from "@robomous/ui-core";

/** `cancel` and `action` together: a Dismiss and an Undo where the X would be, and no X. */
export default function Undo() {
  return (
    <Item variant="outline" className="w-full max-w-md">
      <ItemMedia variant="image" className="size-10 rounded-md">
        <img
          src="/assets/frames/aisle-night.svg"
          alt=""
          loading="lazy"
          className="outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Blurry frames</ItemTitle>
        <ItemDescription className="tabular-nums">
          12 flagged in batch 0412 · cam-a12
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            toast("Removed 12 frames from batch 0412.", {
              cancel: { label: "Dismiss", onClick: () => {} },
              action: { label: "Undo", onClick: () => toast("Restored 12 frames") },
            })
          }
        >
          Remove
        </Button>
      </ItemActions>
    </Item>
  );
}
```

#### Promise

`toast.promise` shows a loading toast and then swaps it for a success or error one, decided by the
promise it wraps. The reader is never left wondering whether anything happened.

Demo `examples/catalog/src/demos/toast/promise.tsx`:

```tsx
import {
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  toast,
} from "@robomous/ui-core";

function exportBatch() {
  return new Promise<string>((resolve) => setTimeout(() => resolve("940 frames"), 1500));
}

/** `toast.promise` swaps a loading toast for a success or error one, decided by the promise it wraps. */
export default function ExportPromise() {
  return (
    <Item variant="outline" className="w-full max-w-md">
      <ItemMedia variant="image" className="size-10 rounded-md">
        <img
          src="/assets/frames/dock.svg"
          alt=""
          loading="lazy"
          className="outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="font-mono">batch-0412</ItemTitle>
        <ItemDescription className="tabular-nums">940 annotated frames · 38 MB</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            toast.promise(exportBatch(), {
              loading: "Exporting batch 0412…",
              success: (frames) => `Exported ${frames} as COCO JSON`,
              error: "Export failed",
            })
          }
        >
          Export
        </Button>
      </ItemActions>
    </Item>
  );
}
```

#### Persistent

`duration: Infinity` keeps the toast until it is closed. Reserve it for something the reader has to
act on, because a toast that will not leave becomes clutter.

Demo `examples/catalog/src/demos/toast/preserve.tsx`:

```tsx
import {
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  toast,
} from "@robomous/ui-core";

/** `duration: Infinity` keeps a toast until it is closed, for something the reader must act on. */
export default function Preserve() {
  return (
    <Item variant="outline" className="w-full max-w-md">
      <ItemMedia variant="image" className="size-10 rounded-md">
        <img
          src="/assets/robots/kestrel.svg"
          alt=""
          loading="lazy"
          className="outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>rb-12 “Kestrel”</ItemTitle>
        <ItemDescription className="tabular-nums">Aisle 14 · mission in progress</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            toast.warning(
              "rb-12 stopped at a blocked aisle and is waiting for a person to clear it.",
              {
                duration: Infinity,
              },
            )
          }
        >
          Simulate block
        </Button>
      </ItemActions>
    </Item>
  );
}
```

#### With a link

The message can be JSX, for a link to the thing the toast is about. Treat it as a shortcut, not the
only route to that page.

Demo `examples/catalog/src/demos/toast/with-link.tsx`:

```tsx
import {
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  toast,
} from "@robomous/ui-core";

/** The message can be JSX: a link to the thing the toast is about. */
export default function WithLink() {
  return (
    <Item variant="outline" className="w-full max-w-md">
      <ItemMedia variant="image" className="size-10 rounded-md">
        <img
          src="/assets/frames/aisle-3.svg"
          alt=""
          loading="lazy"
          className="outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="font-mono">walkthrough-04.mp4</ItemTitle>
        <ItemDescription className="tabular-nums">12 min · 1080p · 18,000 frames</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            toast(
              <span>
                Extracted 940 frames.{" "}
                <a href="#" className="font-medium underline underline-offset-3">
                  Open dataset
                </a>
              </span>,
            )
          }
        >
          Extract
        </Button>
      </ItemActions>
    </Item>
  );
}
```

### Guidelines

**Do**

- Confirm what the reader just did, naming the resource: "Exported batch 0412".
- Match the verb of the button that started it: "Remove robot" becomes "Robot removed".
- Offer Undo for a reversible action instead of a confirmation dialog in front of it.
- Use `toast.promise` for work that takes a moment and can fail.

**Don't**

- Don't use a toast as the only report of an error the reader must fix; show it inline.
- Don't stack several toasts to narrate a flow: one per thing the reader did.
- Don't put essential information or the only route to a page in a toast.
- Don't make a toast persistent unless it needs an answer.

### Accessibility

Sonner renders the toasts in a region with `aria-live="polite"`, so a new toast is announced without
interrupting. Every toast can be closed by hand, and the buttons on it are ordinary buttons in the
tab order. The toast and each of its buttons draw the same focus ring as the rest of the catalog,
in place of the faint shadow Sonner paints on a focused button.

| Key | Action |
| --- | --- |
| Alt+T | Moves focus into the toast region. |
| Tab | Moves between the toast's action, cancel and close buttons. |
| Enter / Space | Activates the focused button. |

## Related

- [Alert](alert.md): An in-page notice with a plain `default` and four tonal variants, `info`, `success`, `warning` and `destructive`. A variant colours only the icon, with no fill and no tinted border.
- [Error](error.md): An inline error, one sentence in the destructive ink behind an alert icon, with an optional label and follow-up link. Exported as `ErrorMessage`.
- [Dialog](dialog.md): A modal surface that blocks the page behind it until the reader answers. Radix wires the title and description as its accessible name, and the exit animation stays because nothing is waiting on the trigger.
- [DestructiveActionModal](destructive-action-modal.md): Confirms an action that ends something behind a type-to-confirm gate, with an optional band naming what cannot be undone.
