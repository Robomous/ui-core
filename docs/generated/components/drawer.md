# Drawer

> A panel that slides in and can be dragged shut, built on vaul rather than Radix. `direction` picks the edge it opens from, and only the bottom drawer gets a drag handle.

```tsx
import {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
} from "@robomous/ui-core";
```

- **Category:** Overlays
- **Built on:** vaul
- **Source:** `src/components/drawer.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A touch-first flow needs a panel that slides in from an edge, usually the bottom where a thumb reaches, and can be dragged shut.

## When not to use

For a desktop-first screen, use Sheet or Dialog. For a long scrolling form, use Sheet.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Drawer` | `drawer` | A panel that slides in from an edge and can be dragged shut, on vaul. Opening it moves focus to the first focusable control inside the content, or to the content itself when it has none, as a Dialog and a Sheet do. vaul leaves this off; here it is on. |
| `DrawerPortal` | `drawer-portal` | — |
| `DrawerOverlay` | `drawer-overlay` | — |
| `DrawerTrigger` | `drawer-trigger` | — |
| `DrawerClose` | `drawer-close` | — |
| `DrawerContent` | `drawer-portal`, `drawer-content` | — |
| `DrawerHeader` | `drawer-header` | — |
| `DrawerFooter` | `drawer-footer` | — |
| `DrawerTitle` | `drawer-title` | — |
| `DrawerDescription` | `drawer-description` | — |

## API

### Drawer

Accepts everything `React.ComponentProps<typeof DrawerPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `autoFocus` | `boolean` | `true` | Whether opening the drawer moves focus into it. Pass `false` for a drawer whose first field would raise an unwanted on-screen keyboard on a phone; focus then stays on the trigger. |

### DrawerPortal

Accepts everything `React.ComponentProps<typeof DrawerPrimitive.Portal>` does, plus:

No props of its own.

### DrawerOverlay

Accepts everything `React.ComponentProps<typeof DrawerPrimitive.Overlay>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### DrawerTrigger

Accepts everything `React.ComponentProps<typeof DrawerPrimitive.Trigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### DrawerClose

Accepts everything `React.ComponentProps<typeof DrawerPrimitive.Close>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### DrawerContent

Accepts everything `React.ComponentProps<typeof DrawerPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### DrawerHeader

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### DrawerFooter

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### DrawerTitle

Accepts everything `React.ComponentProps<typeof DrawerPrimitive.Title>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### DrawerDescription

Accepts everything `React.ComponentProps<typeof DrawerPrimitive.Description>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

## Variants

None.

## State

- `Drawer`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.

## Composition

- **Behaviour from:** `vaul`
- **`asChild`:** `DrawerOverlay`, `DrawerTrigger`, `DrawerClose`, `DrawerContent`, `DrawerTitle`, `DrawerDescription`

## Guide

Demo `examples/catalog/src/demos/drawer/overview.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Progress,
} from "@robomous/ui-core";

/** A mission card with a bottom drawer for the detail: on a phone it reads like a native sheet, and it drags shut. */
export default function Overview() {
  return (
    <Card className="w-full max-w-sm pt-0">
      <div className="relative aspect-video overflow-hidden rounded-t-lg">
        <img
          src="/assets/frames/aisle.svg"
          alt="Camera frame from Aisle 14: a forklift and a worker in a hi-vis vest at the far end of the racking"
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute top-[36.2%] left-[51%] h-[15.1%] w-[4.2%] rounded-sm border-2 border-info">
          <span className="absolute -top-5 -left-0.5 rounded-xs bg-info px-1 text-[0.625rem] whitespace-nowrap text-background tabular-nums">
            forklift 0.96
          </span>
        </div>
        <div className="absolute top-[40%] left-[56.5%] h-[17.2%] w-[3.9%] rounded-sm border-2 border-success">
          <span className="absolute top-full -left-0.5 mt-0.5 rounded-xs bg-success px-1 text-[0.625rem] whitespace-nowrap text-background tabular-nums">
            person 0.93
          </span>
        </div>
      </div>
      <CardHeader>
        <CardTitle>Mission 0412</CardTitle>
        <CardDescription>rb-07 Atlas · aisle 14 to dock B</CardDescription>
        <CardAction>
          <Badge variant="success">In progress</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Route</span>
          <span className="font-medium tabular-nums">64%</span>
        </div>
        <Progress value={64} aria-label="Route progress" />
      </CardContent>
      <CardFooter>
        <Drawer>
          <DrawerTrigger asChild>
            <Button variant="outline" className="w-full">
              Mission details
            </Button>
          </DrawerTrigger>
          <DrawerContent>
            <div className="mx-auto flex w-full max-w-sm flex-col">
              <DrawerHeader>
                <DrawerTitle>Mission 0412</DrawerTitle>
                <DrawerDescription className="flex items-center justify-center gap-2 md:justify-start">
                  <Avatar size="sm">
                    <AvatarImage src="/assets/people/hannah-kim.svg" alt="" />
                    <AvatarFallback>HK</AvatarFallback>
                  </Avatar>
                  Started 14 minutes ago by Hannah Kim.
                </DrawerDescription>
              </DrawerHeader>
              <div className="flex items-center gap-3 px-4 pb-4">
                <img
                  src="/assets/robots/atlas.svg"
                  alt=""
                  className="size-10 shrink-0 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
                />
                <div className="flex flex-col gap-0.5">
                  <span className="font-medium">rb-07 Atlas</span>
                  <span className="text-muted-foreground">Monterrey DC-2 · aisle 14</span>
                </div>
              </div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 px-4 text-sm">
                {[
                  ["Pallets moved", "7 of 11"],
                  ["Distance", "412 m"],
                  ["Battery", "82%"],
                  ["Estimated finish", "4 min"],
                ].map(([label, value]) => (
                  <div key={label} className="flex flex-col gap-0.5">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="font-medium tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
              <DrawerFooter>
                <Button>Pause mission</Button>
                <DrawerClose asChild>
                  <Button variant="outline">Close</Button>
                </DrawerClose>
              </DrawerFooter>
            </div>
          </DrawerContent>
        </Drawer>
      </CardFooter>
    </Card>
  );
}
```

### Usage

```tsx
import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@robomous/ui-core";

export function ReportProblem() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">Report a problem</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Report a problem</DrawerTitle>
          <DrawerDescription>Tell the fleet team what the robot did.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <Button>Send report</Button>
          <DrawerClose asChild>
            <Button variant="outline">Cancel</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
```

> **Note: Hydrate it on the client only**
>
> vaul reads the viewport to position itself and has nothing meaningful to render on the server.
> In Astro, use `client:only="react"` for any island that contains a Drawer, as every demo on this
> page does.

### Composition

```text
Drawer                        direction="bottom" by default
├─ DrawerTrigger
└─ DrawerContent              portals itself with its overlay; handle only when bottom
   ├─ DrawerHeader
   │  ├─ DrawerTitle
   │  └─ DrawerDescription
   ├─ …your body
   └─ DrawerFooter
      └─ DrawerClose
```

### Examples

#### A form in a bottom drawer

The default direction, and the one for phones. A drag handle sits above the content so the panel
can be pulled shut by gesture, and any `DrawerClose` dismisses it as well. Wrap the content in a
`max-w-sm` column so it stays readable when the drawer spans a wide screen.

Demo `examples/catalog/src/demos/drawer/bottom.tsx`:

```tsx
import {
  Badge,
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Field,
  FieldGroup,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
  toast,
} from "@robomous/ui-core";
import { FlagIcon } from "@robomous/ui-core/icons";

const robots = [
  { id: "rb-07", name: "Atlas", image: "/assets/robots/atlas.svg" },
  { id: "rb-12", name: "Kestrel", image: "/assets/robots/kestrel.svg" },
  { id: "rb-19", name: "Orca", image: "/assets/robots/orca.svg" },
];

/** The default direction: a drag handle sits above the content, and any DrawerClose dismisses it. */
export default function Bottom() {
  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-xl border bg-card p-2.5 pr-3">
      <img
        src="/assets/robots/atlas.svg"
        alt=""
        loading="lazy"
        className="size-14 shrink-0 rounded-lg object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-center gap-2 text-sm font-medium">
          <span>
            <span className="font-mono">rb-07</span> Atlas
          </span>
          <Badge variant="quiet">Idle</Badge>
        </span>
        <span className="truncate text-muted-foreground tabular-nums">
          Aisle 14 · idle for 4 min · Battery 71%
        </span>
      </div>
      <Drawer>
        <DrawerTrigger asChild>
          <Button variant="outline" size="sm">
            <FlagIcon data-icon="inline-start" />
            Report
          </Button>
        </DrawerTrigger>
        <DrawerContent>
          <div className="mx-auto flex w-full max-w-sm flex-col">
            <DrawerHeader>
              <DrawerTitle>Report a problem</DrawerTitle>
              <DrawerDescription>Tell the fleet team what the robot did.</DrawerDescription>
            </DrawerHeader>
            <FieldGroup className="px-4">
              <Field>
                <FieldLabel htmlFor="drawer-bottom-robot">Robot</FieldLabel>
                <Select defaultValue="rb-07">
                  <SelectTrigger id="drawer-bottom-robot" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {robots.map((robot) => (
                      <SelectItem key={robot.id} value={robot.id}>
                        <img
                          src={robot.image}
                          alt=""
                          className="size-5 rounded-sm object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
                        />
                        {robot.id} · {robot.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="drawer-bottom-notes">What happened</FieldLabel>
                <Textarea
                  id="drawer-bottom-notes"
                  placeholder="It stopped in Aisle 14 and did not dock."
                />
              </Field>
            </FieldGroup>
            <DrawerFooter>
              <DrawerClose asChild>
                <Button onClick={() => toast.success("Report sent to the fleet team")}>
                  Send report
                </Button>
              </DrawerClose>
              <DrawerClose asChild>
                <Button variant="outline">Cancel</Button>
              </DrawerClose>
            </DrawerFooter>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
```

#### A picker

A choice list is a natural fit: the options land under the thumb, and wrapping each row in
`DrawerClose` means choosing also dismisses. Keep the selection in state and mark the current row
with `aria-current`.

Demo `examples/catalog/src/demos/drawer/picker.tsx`:

```tsx
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Label,
} from "@robomous/ui-core";
import { CheckIcon, ChevronsUpDownIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const sites = [
  {
    name: "Monterrey DC-2",
    detail: "14 robots online",
    frame: "/assets/frames/dock.svg",
  },
  {
    name: "Guadalajara Hub",
    detail: "6 robots online",
    frame: "/assets/frames/conveyor-2.svg",
  },
  {
    name: "Laredo Cross-dock",
    detail: "9 robots online",
    frame: "/assets/frames/yard.svg",
  },
  {
    name: "Querétaro Hub",
    detail: "3 robots online",
    frame: "/assets/frames/floor.svg",
  },
];

/** On a phone a picker belongs at the thumb: each row is a DrawerClose, so choosing also dismisses. */
export default function Picker() {
  const [name, setName] = useState(sites[0].name);
  const site = sites.find((candidate) => candidate.name === name) ?? sites[0];
  return (
    <Card className="w-full max-w-xs">
      <CardHeader>
        <CardTitle>Fleet view</CardTitle>
        <CardDescription>Robots and cameras follow the site.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-2">
          <Label htmlFor="drawer-site">Site</Label>
          <Drawer>
            <DrawerTrigger asChild>
              <Button
                id="drawer-site"
                variant="outline"
                className="h-11 w-full justify-start gap-2.5 px-2"
              >
                <img
                  src={site.frame}
                  alt=""
                  className="size-7 rounded-sm object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
                />
                {site.name}
                <ChevronsUpDownIcon data-icon="inline-end" className="ml-auto" />
              </Button>
            </DrawerTrigger>
            <DrawerContent>
              <div className="mx-auto flex w-full max-w-sm flex-col pb-4">
                <DrawerHeader>
                  <DrawerTitle>Switch site</DrawerTitle>
                  <DrawerDescription>
                    Robots and cameras follow the site you pick.
                  </DrawerDescription>
                </DrawerHeader>
                <ul className="flex flex-col gap-1 px-2">
                  {sites.map((option) => (
                    <li key={option.name}>
                      <DrawerClose asChild>
                        <button
                          type="button"
                          onClick={() => setName(option.name)}
                          aria-current={option.name === name ? "true" : undefined}
                          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=true]:bg-muted/60"
                        >
                          <img
                            src={option.frame}
                            alt=""
                            loading="lazy"
                            className="size-10 shrink-0 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
                          />
                          <span className="flex flex-1 flex-col gap-0.5">
                            <span className="font-medium">{option.name}</span>
                            <span className="text-muted-foreground tabular-nums">
                              {option.detail}
                            </span>
                          </span>
                          {option.name === name && <CheckIcon className="size-4" />}
                        </button>
                      </DrawerClose>
                    </li>
                  ))}
                </ul>
              </div>
            </DrawerContent>
          </Drawer>
        </div>
      </CardContent>
    </Card>
  );
}
```

#### Directions

`direction` opens the drawer from any edge. Only `bottom` shows the drag handle; the other three are
a panel like a Sheet that can also be swiped shut toward its edge.

Demo `examples/catalog/src/demos/drawer/directions.tsx`:

```tsx
import {
  Badge,
  Button,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@robomous/ui-core";

const directions = ["top", "right", "bottom", "left"] as const;

const placement = {
  top: "col-start-2 row-start-1",
  left: "col-start-1 row-start-2",
  right: "col-start-3 row-start-2",
  bottom: "col-start-2 row-start-3",
} as const;

const runs = [
  { id: "run-0419", detail: "detector-v3.2 · epoch 42 of 100", status: "Running", tone: "info" },
  { id: "run-0412", detail: "detector-v3.2 · mAP 0.71", status: "Finished", tone: "success" },
  {
    id: "run-0408",
    detail: "segmenter-v1.4 · diverged at epoch 9",
    status: "Failed",
    tone: "destructive",
  },
] as const;

/** `direction` picks the edge the drawer opens from; only the bottom direction gets a drag handle. */
export default function Directions() {
  return (
    <div className="relative isolate w-full max-w-sm overflow-hidden rounded-xl border">
      <img
        src="/assets/frames/dock.svg"
        alt=""
        loading="lazy"
        className="absolute inset-0 -z-10 size-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-background/60 backdrop-blur-[1px]" />
      <div className="grid h-52 grid-cols-[auto_1fr_auto] grid-rows-[auto_1fr_auto] place-items-center gap-2 p-3">
        <span className="col-start-2 row-start-2 rounded-full bg-background/90 px-3 py-1 text-xs font-medium shadow-sm">
          Training runs
        </span>
        {directions.map((direction) => (
          <Drawer key={direction} direction={direction}>
            <DrawerTrigger asChild>
              <Button
                variant="secondary"
                size="sm"
                className={`${placement[direction]} capitalize`}
              >
                {direction}
              </Button>
            </DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>Recent training runs</DrawerTitle>
                <DrawerDescription>Opens from the {direction} edge.</DrawerDescription>
              </DrawerHeader>
              <ul className="mx-auto flex w-full max-w-md flex-col gap-1 px-2 pb-4">
                {runs.map((run) => (
                  <li key={run.id} className="flex items-center gap-3 rounded-md px-2 py-2">
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-mono font-medium">{run.id}</span>
                      <span className="truncate text-muted-foreground tabular-nums">
                        {run.detail}
                      </span>
                    </span>
                    <Badge variant={run.tone}>{run.status}</Badge>
                  </li>
                ))}
              </ul>
            </DrawerContent>
          </Drawer>
        ))}
      </div>
    </div>
  );
}
```

#### A required choice

`dismissible={false}` disables dragging, Escape and outside clicks, for a decision the reader must
make. vaul then also ignores `DrawerClose`, so own `open` and close it from your buttons, as here.

Demo `examples/catalog/src/demos/drawer/required.tsx`:

```tsx
import {
  Badge,
  Button,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@robomous/ui-core";
import { useState } from "react";

/** `dismissible={false}` turns off dragging, Escape and outside clicks; own `open` and close it from the buttons. */
export default function Required() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-xl border bg-card p-2.5 pr-3">
      <img
        src="/assets/robots/atlas.svg"
        alt=""
        loading="lazy"
        className="size-14 shrink-0 rounded-lg object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-center gap-2 text-sm font-medium">
          <span className="font-mono">rb-07</span> <Badge variant="warning">Stopped</Badge>
        </span>
        <span className="truncate text-muted-foreground">
          Localisation error in Aisle 14 · low light
        </span>
      </div>
      <Drawer dismissible={false} open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>
          <Button variant="outline" size="sm">
            Resume mission
          </Button>
        </DrawerTrigger>
        <DrawerContent>
          <div className="mx-auto flex w-full max-w-sm flex-col">
            <DrawerHeader>
              <DrawerTitle>rb-07 lost its map</DrawerTitle>
              <DrawerDescription>
                It stopped in Aisle 14 after a localisation error; detections drop in low light.
                Choose how it should continue.
              </DrawerDescription>
            </DrawerHeader>
            <div className="px-4">
              <div className="relative aspect-video overflow-hidden rounded-lg">
                <img
                  src="/assets/frames/aisle-night.svg"
                  alt="Last infrared camera frame from Aisle 14 before rb-07 stopped: a forklift and a worker at the far end of the aisle"
                  className="absolute inset-0 size-full object-cover"
                />
                <div className="absolute top-[36.2%] left-[51%] h-[15.1%] w-[4.2%] rounded-sm border-2 border-warning">
                  <span className="absolute -top-5 -left-0.5 rounded-xs bg-warning px-1 text-[0.625rem] whitespace-nowrap text-background tabular-nums">
                    forklift 0.41
                  </span>
                </div>
                <div className="absolute top-[40%] left-[56.5%] h-[17.2%] w-[3.9%] rounded-sm border-2 border-info">
                  <span className="absolute top-full -left-0.5 mt-0.5 rounded-xs bg-info px-1 text-[0.625rem] whitespace-nowrap text-background tabular-nums">
                    person 0.83
                  </span>
                </div>
                <div className="pointer-events-none absolute inset-0 rounded-lg outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10" />
              </div>
            </div>
            <DrawerFooter>
              <Button onClick={() => setOpen(false)}>Relocalise and resume</Button>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Return to dock
              </Button>
            </DrawerFooter>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
```

### Guidelines

**Do**

- Use a bottom drawer for touch-first flows where the controls should sit within thumb reach.
- Cap the content width with a `mx-auto max-w-sm` column so wide screens don't stretch it.
- Put the primary action first in `DrawerFooter`; the buttons stack and fill the width.
- Offer a visible `DrawerClose` as well as the drag, since dragging is not discoverable.

**Don't**

- Don't use a drawer on a desktop-first screen where a Sheet or Dialog fits better.
- Don't make it `dismissible={false}` without giving the reader a button that closes it.
- Don't put a long scrolling form in it; the drag gesture competes with the scroll.
- Don't render it on the server; keep it on the client.

### Accessibility

vaul builds on the Radix Dialog, so the drawer has `role="dialog"`, is labelled by `DrawerTitle`
and described by `DrawerDescription`, traps focus and restores it on close. Dragging is an
enhancement; every drawer needs a button or Escape as well.

Opening the drawer moves focus to its first focusable control, or to the content itself when it has
none, as a Dialog and a Sheet do. vaul leaves this off by default; `Drawer` turns it on. Pass
`autoFocus={false}` on `Drawer` for one whose first field would raise an unwanted on-screen
keyboard on a phone: focus then stays on the trigger, and the reader reaches the drawer with Tab.

| Key | Action |
| --- | --- |
| Enter / Space | Opens the drawer from its trigger. |
| Tab | Moves focus to the next control inside the drawer. |
| Shift+Tab | Moves focus to the previous control. |
| Escape | Closes the drawer, unless it is `dismissible={false}`. |

## Related

- [Sheet](sheet.md): A panel that slides in from an edge of the viewport, sharing Dialog's overlay, focus trap and exit animation. `side` picks the edge, right by default, for work that needs more room than a dialog.
- [Dialog](dialog.md): A modal surface that blocks the page behind it until the reader answers. Radix wires the title and description as its accessible name, and the exit animation stays because nothing is waiting on the trigger.
- [Popover](popover.md): A small surface anchored to its trigger, for a short task like renaming something in place. It has no exit animation, because the trigger can be pressed again on the next frame.
