# Button

> The action element. Six variants with one intent each, eight sizes from `xs` to `icon-lg`, and `type="button"` unless asked otherwise.

```tsx
import { Button, buttonVariants } from "@robomous/ui-core";
```

- **Category:** Actions
- **Built on:** Radix Slot
- **Source:** `src/components/button.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader starts an action, such as saving, deploying or removing something. When the action navigates, render the button as a link with `asChild`.

## When not to use

For an option that stays on until the reader turns it off, use Toggle. For a default action with a menu of close variants, use SplitButton.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Button` | `button` | — |

Also exported: `buttonVariants`.

## API

### Button

Accepts everything `React.ComponentProps<"button">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "outline" \| "secondary" \| "ghost" \| "destructive" \| "link"` | `"default"` | — |
| `size` | `"default" \| "xs" \| "sm" \| "lg" \| "icon" \| "icon-xs" \| "icon-sm" \| "icon-lg"` | `"default"` | — |
| `asChild` | `boolean` | `false` | — |
| `className` | `string` | — | — |

## Variants

- `Button` `variant`: `default` (default), `outline`, `secondary`, `ghost`, `destructive`, `link`
- `Button` `size`: `default` (default), `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** `radix-ui/Slot`
- **`asChild`:** `Button`

## Guide

Demo `examples/catalog/src/demos/button/overview.tsx`:

```tsx
import { Badge, Button } from "@robomous/ui-core";
import { EllipsisIcon, GitCompareIcon, RocketIcon } from "@robomous/ui-core/icons";

/** A release bar: one primary action, a secondary one, and the rest behind an icon. */
export default function Overview() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3 rounded-xl border p-1.5">
      <div className="relative aspect-[21/9] overflow-hidden rounded-lg bg-muted">
        <img
          src="/assets/frames/aisle.svg"
          alt="Frame from cam-a12: a forklift and a worker in a yellow vest in a racking aisle"
          className="size-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <div className="absolute top-[31.9%] left-[51%] h-[19.8%] w-[4.2%] rounded-sm border-2 border-warning">
          <span className="absolute -top-px left-0 -translate-y-full rounded-t-sm bg-warning px-1 text-[0.625rem] whitespace-nowrap text-background tabular-nums">
            forklift 0.93
          </span>
        </div>
        <div className="absolute top-[36.9%] left-[56.5%] h-[22.6%] w-[3.9%] rounded-sm border-2 border-info">
          <span className="absolute -bottom-px left-0 translate-y-full rounded-b-sm bg-info px-1 text-[0.625rem] whitespace-nowrap text-background tabular-nums">
            person 0.97
          </span>
        </div>
        <Badge variant="secondary" className="absolute bottom-2 left-2">
          Validated on cam-a12 · Aisle 14
        </Badge>
      </div>
      <div className="flex items-center justify-between gap-4 px-2 pb-1.5">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium">detector-v3.2</span>
          <span className="text-muted-foreground tabular-nums">
            mAP 0.71 · +2.3% over production
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="icon" aria-label="More actions">
            <EllipsisIcon />
          </Button>
          <Button variant="outline">
            <GitCompareIcon data-icon="inline-start" />
            Compare
          </Button>
          <Button>
            <RocketIcon data-icon="inline-start" />
            Deploy
          </Button>
        </div>
      </div>
    </div>
  );
}
```

### Usage

```tsx
import { Button } from "@robomous/ui-core";

export function SaveBar() {
  return (
    <div className="flex gap-2">
      <Button variant="outline">Cancel</Button>
      <Button type="submit">Save changes</Button>
    </div>
  );
}
```

> **Note: It never submits by accident**
>
> A plain `Button` renders `type="button"`, so dropping one inside a `<form>` does not submit it.
> Pass `type="submit"` on the one button that should.

### Composition

```text
Button
└─ <Icon data-icon="inline-start" | "inline-end" />   optional
```

### Examples

#### Variants

Six variants, one intent each. `default` is the page's single primary action; `outline` and
`secondary` sit beside it; `ghost` is for toolbars and dense rows; `link` is navigation that
reads as text. `destructive` is the only one wearing a status colour, because it ends something —
there is no `success` button.

Demo `examples/catalog/src/demos/button/variants.tsx`:

```tsx
import { Button } from "@robomous/ui-core";

const rows = [
  { variant: "default", label: "Deploy model", note: "The page's one primary action" },
  { variant: "outline", label: "Compare runs", note: "Sits beside the primary" },
  { variant: "secondary", label: "Duplicate run", note: "A quieter alternative" },
  { variant: "ghost", label: "Rename", note: "Toolbars and dense rows" },
  { variant: "destructive", label: "Stop training", note: "Ends or removes something" },
  { variant: "link", label: "View metrics", note: "Navigation that reads as text" },
] as const;

/** Six variants, one intent each; `default` is the page's single primary action. */
export default function Variants() {
  return (
    <div className="grid w-fit grid-cols-[4.5rem_auto_auto] items-center gap-x-8 gap-y-3">
      {rows.map(({ variant, label, note }) => (
        <div key={variant} className="contents">
          <span className="text-muted-foreground">{variant}</span>
          <Button variant={variant} className="justify-self-start">
            {label}
          </Button>
          <span className="text-muted-foreground">{note}</span>
        </div>
      ))}
    </div>
  );
}
```

#### Sizes

Four text heights on one baseline. `default` fits a form, `sm` a toolbar or table row, `xs` an
inline chip of actions, `lg` a page's lone call to action. The small sizes step down the radius
scale with them, so corners stay proportional.

Demo `examples/catalog/src/demos/button/sizes.tsx`:

```tsx
import { Button } from "@robomous/ui-core";

/** Four text heights on one baseline; the small sizes step down the radius scale with them. */
export default function Sizes() {
  return (
    <div className="flex w-fit items-end gap-8">
      <div className="flex flex-col items-center gap-2">
        <Button size="xs">Retry</Button>
        <span className="text-muted-foreground">xs · 20px</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Button size="sm">Export</Button>
        <span className="text-muted-foreground">sm · 24px</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Button>Save changes</Button>
        <span className="text-muted-foreground">default · 28px</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Button size="lg">Start training</Button>
        <span className="text-muted-foreground">lg · 32px</span>
      </div>
    </div>
  );
}
```

#### Icon only

Square sizes for a bare icon: `icon-xs`, `icon-sm`, `icon` and `icon-lg`, each matching the
height of its text sibling. With no visible text, the name moves to `aria-label`.

Demo `examples/catalog/src/demos/button/icon.tsx`:

```tsx
import { Button } from "@robomous/ui-core";
import { RefreshCwIcon } from "@robomous/ui-core/icons";

const sizes = [
  { text: "xs", icon: "icon-xs" },
  { text: "sm", icon: "icon-sm" },
  { text: "default", icon: "icon" },
  { text: "lg", icon: "icon-lg" },
] as const;

/** Square sizes for a bare icon, each as tall as its text sibling. The label moves to `aria-label`. */
export default function Icon() {
  return (
    <div className="flex w-fit items-end gap-8">
      {sizes.map(({ text, icon }) => (
        <div key={icon} className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-1.5">
            <Button variant="outline" size={text}>
              Refresh
            </Button>
            <Button variant="outline" size={icon} aria-label={`Refresh telemetry, ${text}`}>
              <RefreshCwIcon />
            </Button>
          </div>
          <span className="text-muted-foreground">{icon}</span>
        </div>
      ))}
    </div>
  );
}
```

#### With an icon

An icon reads as part of the label. `data-icon="inline-start"` or `"inline-end"` tells the button
which side to pad, so the optical spacing stays even on both sides of the text.

Demo `examples/catalog/src/demos/button/with-icon.tsx`:

```tsx
import { Badge, Button } from "@robomous/ui-core";
import { ArrowLeftIcon, ArrowRightIcon, KeyRoundIcon } from "@robomous/ui-core/icons";

/** An icon reads as part of the label: `data-icon` tells the button which side to pad. */
export default function WithIcon() {
  return (
    <div className="flex w-full max-w-sm flex-col rounded-lg border">
      <div className="flex items-center justify-between gap-3 p-4">
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">API keys</span>
          <span className="text-muted-foreground">3 active · last used 2 h ago</span>
        </div>
        <Button size="sm">
          <KeyRoundIcon data-icon="inline-start" />
          New key
        </Button>
      </div>
      <div className="flex items-center justify-between gap-3 border-t px-4 py-3">
        <div className="flex flex-col gap-0.5">
          <span className="font-mono">rk_live_…8f2a</span>
          <span className="text-muted-foreground tabular-nums">Created Oct 28, 14:32</span>
        </div>
        <Badge variant="success">Active</Badge>
      </div>
      <div className="flex items-center justify-between gap-3 border-t bg-muted/40 p-3">
        <Button variant="ghost">
          <ArrowLeftIcon data-icon="inline-start" />
          Back
        </Button>
        <Button variant="outline">
          Next: permissions
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </div>
    </div>
  );
}
```

#### Loading

While a request runs, disable the button, say what is happening in the label, and put a `Spinner`
in the icon slot. The button keeps its width close to the original, so the row around it doesn't
jump.

Demo `examples/catalog/src/demos/button/loading.tsx`:

```tsx
import { Button, Spinner } from "@robomous/ui-core";
import { useState } from "react";

/** While the request runs the label says so, the spinner takes the icon's slot and the button holds still. */
export default function Loading() {
  const [pending, setPending] = useState(false);
  return (
    <div className="flex w-full max-w-sm items-center gap-3 rounded-lg border p-3">
      <img
        src="/assets/frames/aisle.svg"
        alt=""
        loading="lazy"
        className="size-10 shrink-0 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-medium">detector-v3.2</span>
        <span className="truncate text-muted-foreground tabular-nums">
          {pending ? "Converting weights…" : "ONNX · fp16 · 48 MB"}
        </span>
      </div>
      <Button
        className="min-w-28"
        disabled={pending}
        onClick={() => {
          setPending(true);
          setTimeout(() => setPending(false), 1800);
        }}
      >
        {pending ? <Spinner data-icon="inline-start" /> : null}
        {pending ? "Exporting…" : "Export ONNX"}
      </Button>
    </div>
  );
}
```

#### As a link

`asChild` hands the classes to the child element, so a link looks like a button and stays a link:
it can open in a new tab, shows its URL on hover and is announced as a link. Add an external-link
icon when it leaves the app.

Demo `examples/catalog/src/demos/button/as-child.tsx`:

```tsx
import { Button } from "@robomous/ui-core";
import { ExternalLinkIcon } from "@robomous/ui-core/icons";

/** `asChild` hands the classes to the child, so a link looks like a button and stays a link. */
export default function AsChild() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-xl border p-1.5">
      <img
        src="/assets/frames/aisle-3.svg"
        alt="A wide-angle camera view down a racking aisle, with a worker in the foreground"
        loading="lazy"
        className="aspect-[9/4] w-full rounded-lg object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
      />
      <div className="flex flex-col gap-3 px-2 pb-2">
        <div className="flex flex-col gap-0.5">
          <span className="font-medium text-balance">Calibrate your cameras</span>
          <span className="text-pretty text-muted-foreground">
            Intrinsics and extrinsics, step by step, with a checkerboard.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild size="sm">
            <a href="/components">Open the guide</a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href="https://robomous.ai" target="_blank" rel="noreferrer">
              Read the docs
              <ExternalLinkIcon data-icon="inline-end" />
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
```

#### Disabled

Disabled keeps the arrow cursor and drops to half opacity: nothing will respond to a press. Prefer
explaining why an action is unavailable nearby over disabling it silently.

Demo `examples/catalog/src/demos/button/disabled.tsx`:

```tsx
import { Button } from "@robomous/ui-core";

/** Disabled keeps the arrow cursor: nothing will respond to a press. */
export default function Disabled() {
  return (
    <div className="flex w-full max-w-sm flex-col rounded-lg border">
      <div className="flex flex-col gap-2 p-4">
        <span className="font-medium">Site settings · Monterrey DC-2</span>
        <div className="flex items-center gap-2">
          <Button disabled>Save changes</Button>
          <Button variant="outline" disabled>
            Cancel
          </Button>
        </div>
        <span className="text-muted-foreground">Nothing to save: no fields have changed.</span>
      </div>
      <div className="flex flex-col gap-2 border-t p-4">
        <div className="flex flex-col gap-0.5">
          <span className="font-mono">rk_live_…8f2a</span>
          <span className="text-muted-foreground">Last used 2 h ago</span>
        </div>
        <Button variant="destructive" className="self-start" disabled>
          Revoke key
        </Button>
        <span className="text-muted-foreground text-pretty">
          This key is used by 2 live deployments. Detach them first.
        </span>
      </div>
    </div>
  );
}
```

### Guidelines

**Do**

- Keep one `default` button per view; it is the answer to "what do I do here?"
- Label with a verb and its object: "Deploy model", not "OK".
- Use `asChild` with an `<a>` when the action navigates.
- Put the primary action last in a row, where the reader's eye finishes.

**Don't**

- Don't line up several `default` buttons; they cancel each other out.
- Don't use `destructive` for emphasis. It means the action ends or removes something.
- Don't use an `onClick` that changes the URL; that is a link.
- Don't leave an icon-only button without an `aria-label`.

### Accessibility

A native `<button>` underneath, so focus, activation and the disabled state come from the
platform. The focus ring is drawn on `:focus-visible` only, never on a mouse press.

| Key | Action |
| --- | --- |
| Enter / Space | Activates the button. |
| Tab | Moves focus to the next control; a `disabled` button is skipped. |

## Related

- [ButtonGroup](button-group.md): Buttons, text, inputs and separators welded into one control. Every segment carries a `data-slot`, which is what rounds the first and the last of them.
- [SplitButton](split-button.md): One clear default action welded to a menu of its close variants. Only `default`, `secondary` and `outline` are offered, so a destructive button never hides in a dropdown.
- [Toggle](toggle.md): A single pressable button whose state lives in `aria-pressed`, not in a changing label. Two variants, three sizes.
