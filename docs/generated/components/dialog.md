# Dialog

> A modal surface that blocks the page behind it until the reader answers. Radix wires the title and description as its accessible name, and the exit animation stays because nothing is waiting on the trigger.

```tsx
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from "@robomous/ui-core";
```

- **Category:** Overlays
- **Built on:** Radix Dialog
- **Source:** `src/components/dialog.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader must answer or finish a short task before going on, such as confirming a choice or filling in a small form, and the page behind should wait.

## When not to use

For a small task done in place, such as renaming one field, use Popover. For longer work that needs more room, use Sheet; for a permanent delete, use DestructiveActionModal.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Dialog` | `dialog` | — |
| `DialogClose` | `dialog-close` | — |
| `DialogContent` | `dialog-content`, `dialog-close` | — |
| `DialogDescription` | `dialog-description` | — |
| `DialogFooter` | `dialog-footer` | — |
| `DialogHeader` | `dialog-header` | — |
| `DialogOverlay` | `dialog-overlay` | — |
| `DialogPortal` | `dialog-portal` | — |
| `DialogTitle` | `dialog-title` | — |
| `DialogTrigger` | `dialog-trigger` | — |

## API

### Dialog

Accepts everything `React.ComponentProps<typeof DialogPrimitive.Root>` does, plus:

No props of its own.

### DialogClose

Accepts everything `React.ComponentProps<typeof DialogPrimitive.Close>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### DialogContent

Accepts everything `React.ComponentProps<typeof DialogPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `showCloseButton` | `boolean` | `true` | — |
| `className` | `string` | — | — |

### DialogDescription

Accepts everything `React.ComponentProps<typeof DialogPrimitive.Description>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### DialogFooter

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `showCloseButton` | `boolean` | `false` | — |
| `className` | `string` | — | — |

### DialogHeader

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### DialogOverlay

Accepts everything `React.ComponentProps<typeof DialogPrimitive.Overlay>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### DialogPortal

Accepts everything `React.ComponentProps<typeof DialogPrimitive.Portal>` does, plus:

No props of its own.

### DialogTitle

Accepts everything `React.ComponentProps<typeof DialogPrimitive.Title>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### DialogTrigger

Accepts everything `React.ComponentProps<typeof DialogPrimitive.Trigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

## Variants

None.

## State

- `Dialog`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/Dialog`
- **Composes:** `Button`
- **`asChild`:** `DialogClose`, `DialogContent`, `DialogDescription`, `DialogOverlay`, `DialogTitle`, `DialogTrigger`

## Guide

Demo `examples/catalog/src/demos/dialog/overview.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldLabel,
  Input,
  toast,
} from "@robomous/ui-core";
import { LinkIcon, ShareIcon } from "@robomous/ui-core/icons";

const link = "https://app.robomous.example/datasets/pallet-detection";

const people = [
  {
    name: "Hannah Kim",
    initials: "HK",
    role: "Owner",
    photo: "/assets/people/hannah-kim.svg",
  },
  {
    name: "Daniel Okafor",
    initials: "DO",
    role: "Editor",
    photo: "/assets/people/daniel-okafor.svg",
  },
  {
    name: "Mei Tanaka",
    initials: "MT",
    role: "Viewer",
    photo: "/assets/people/mei-tanaka.svg",
  },
];

/** A dataset header whose Share action opens a short, focused dialog: who has access, and a link. */
export default function Overview() {
  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-xl border bg-card p-2.5 pr-3">
      <img
        src="/assets/frames/dock.svg"
        alt=""
        className="size-14 shrink-0 rounded-lg object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate font-mono text-sm font-medium">pallet-detection</span>
        <span className="text-muted-foreground tabular-nums">
          18,204 frames · 41 batches · Updated Oct 28
        </span>
      </div>
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline">
            <ShareIcon data-icon="inline-start" />
            Share
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share pallet-detection</DialogTitle>
            <DialogDescription>
              Anyone with access can view frames and annotations.
            </DialogDescription>
          </DialogHeader>
          <ul className="flex flex-col gap-3">
            {people.map((person) => (
              <li key={person.name} className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={person.photo} alt="" />
                  <AvatarFallback>{person.initials}</AvatarFallback>
                </Avatar>
                <span className="flex-1 truncate text-sm font-medium">{person.name}</span>
                <Badge variant={person.role === "Owner" ? "secondary" : "quiet"}>
                  {person.role}
                </Badge>
              </li>
            ))}
          </ul>
          <Field>
            <FieldLabel htmlFor="dlg-overview-link">Link</FieldLabel>
            <Input id="dlg-overview-link" readOnly value={link} className="font-mono" />
          </Field>
          <DialogFooter showCloseButton>
            <Button
              onClick={() => {
                void navigator.clipboard?.writeText(link);
                toast.success("Link copied");
              }}
            >
              <LinkIcon data-icon="inline-start" />
              Copy link
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
```

### Usage

```tsx
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@robomous/ui-core";

export function NewDataset() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">New dataset</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New dataset</DialogTitle>
          <DialogDescription>Frames are grouped into batches as they arrive.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button>Create</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

> **Warning: Buttons in the footer don't close it**
>
> A plain `Button` inside `DialogFooter` is only a button. Wrap the ones that should dismiss in
> `DialogClose asChild`, or close from your own handler. `DialogTitle` is required too: Radix
> warns when a dialog has no name.

### Composition

```text
Dialog
├─ DialogTrigger
└─ DialogContent            portals itself and paints DialogOverlay behind it
   ├─ DialogHeader
   │  ├─ DialogTitle
   │  └─ DialogDescription
   ├─ …your content
   ├─ DialogFooter
   │  └─ DialogClose
   └─ (corner close button)  showCloseButton, on by default
```

### Examples

#### Header, body and footer

`DialogHeader` stacks the title over the description and `DialogFooter` is the action row, drawn as
a muted band across the bottom of the surface under a hairline: stacked with the primary action on
top below `sm`, a right-aligned row from `sm` up. Everything between is
free-form, so a field, a summary or a form drops straight in.

Demo `examples/catalog/src/demos/dialog/default.tsx`:

```tsx
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldLabel,
  Input,
} from "@robomous/ui-core";
import { PlusIcon } from "@robomous/ui-core/icons";

const datasets = [
  {
    name: "pallet-detection",
    frames: "18,204 frames",
    frame: "/assets/frames/dock.svg",
  },
  {
    name: "forklift-night",
    frames: "8,730 frames",
    frame: "/assets/frames/aisle-night.svg",
  },
  {
    name: "shelf-inspection-2026",
    frames: "2,118 frames",
    frame: "/assets/frames/aisle-3.svg",
  },
];

/** DialogHeader stacks the title and description; DialogClose turns any button into a dismiss action. */
export default function Default() {
  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-col">
          <span className="text-sm font-medium">Datasets</span>
          <span className="text-muted-foreground">Monterrey DC-2</span>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <PlusIcon data-icon="inline-start" />
              New dataset
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New dataset</DialogTitle>
              <DialogDescription>Frames are grouped into batches as they arrive.</DialogDescription>
            </DialogHeader>
            <Field>
              <FieldLabel htmlFor="dlg-default-name">Name</FieldLabel>
              <Input id="dlg-default-name" placeholder="shelf-inspection-2026" />
            </Field>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button>Create</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <ul className="divide-y border-t">
        {datasets.map((dataset) => (
          <li key={dataset.name} className="flex items-center gap-3 px-4 py-2.5">
            <img
              src={dataset.frame}
              alt=""
              loading="lazy"
              className="size-9 shrink-0 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
            />
            <span className="flex-1 truncate font-mono text-sm font-medium">{dataset.name}</span>
            <span className="text-muted-foreground tabular-nums">{dataset.frames}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

#### A form

A dialog that collects something wraps its content in a `<form>` so Enter submits, and owns `open`
so it can close itself once the work succeeds. Cancel is a `DialogClose`; the submit button is the
only thing that sends.

Demo `examples/catalog/src/demos/dialog/form.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  toast,
} from "@robomous/ui-core";
import { UserPlusIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const members = [
  {
    name: "Sofia Brennan",
    initials: "SB",
    role: "Annotation lead",
    access: "Admin",
    photo: "/assets/people/sofia-brennan.svg",
  },
  {
    name: "Jonas Weber",
    initials: "JW",
    role: "QA analyst",
    access: "Annotator",
    photo: "/assets/people/jonas-weber.svg",
  },
  {
    name: "Amara Diallo",
    initials: "AD",
    role: "Customer success",
    access: "Viewer",
    photo: "/assets/people/amara-diallo.svg",
  },
];

/** Wrap the content in a form, own `open`, and close it yourself once the submit succeeds. */
export default function Form() {
  const [open, setOpen] = useState(false);
  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-col">
          <span className="text-sm font-medium">Team</span>
          <span className="text-muted-foreground tabular-nums">3 people can label and review</span>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <UserPlusIcon data-icon="inline-start" />
              Invite member
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <form
              className="grid gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                const email = new FormData(event.currentTarget).get("email");
                setOpen(false);
                toast.success(`Invite sent to ${email}`);
              }}
            >
              <DialogHeader>
                <DialogTitle>Invite a member</DialogTitle>
                <DialogDescription>They get an email to join your organization.</DialogDescription>
              </DialogHeader>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="dlg-invite-email">Email</FieldLabel>
                  <Input
                    id="dlg-invite-email"
                    name="email"
                    type="email"
                    required
                    placeholder="daniel@robomous.example"
                    aria-describedby="dlg-invite-hint"
                  />
                  <FieldDescription id="dlg-invite-hint">Use their work address.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="dlg-invite-role">Role</FieldLabel>
                  <Select name="role" defaultValue="annotator">
                    <SelectTrigger id="dlg-invite-role" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="annotator">Annotator</SelectItem>
                      <SelectItem value="viewer">Viewer</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </FieldGroup>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button type="submit">Send invite</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <ul className="divide-y border-t">
        {members.map((member) => (
          <li key={member.name} className="flex items-center gap-3 px-4 py-2.5">
            <Avatar>
              <AvatarImage src={member.photo} alt="" />
              <AvatarFallback>{member.initials}</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-medium">{member.name}</span>
              <span className="truncate text-muted-foreground">{member.role}</span>
            </div>
            <Badge variant="quiet">{member.access}</Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

#### Opened from a menu

A menu item can't hold a `DialogTrigger`, because the item disappears the moment it is chosen.
Keep `open` in state, render the `Dialog` beside the menu rather than inside it, and let the
item's `onSelect` set the state. When the dialog closes, focus goes back to the button that opened
the menu, because the item itself is gone.

Demo `examples/catalog/src/demos/dialog/from-menu.tsx`:

```tsx
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Field,
  FieldLabel,
  Input,
} from "@robomous/ui-core";
import { CopyIcon, EllipsisIcon, PencilIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const initial = [
  {
    id: 1,
    name: "pallet-detection",
    frames: "18,204 frames",
    frame: "/assets/frames/dock.svg",
  },
  {
    id: 2,
    name: "forklift-night",
    frames: "8,730 frames",
    frame: "/assets/frames/aisle-night.svg",
  },
  {
    id: 3,
    name: "shelf-inspection-2026",
    frames: "2,118 frames",
    frame: "/assets/frames/aisle-3.svg",
  },
];

/** A menu item cannot hold a trigger, so one dialog lives beside the menus and each item opens it. */
export default function FromMenu() {
  const [datasets, setDatasets] = useState(initial);
  const [targetId, setTargetId] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const target = datasets.find((dataset) => dataset.id === targetId);

  return (
    <div className="w-full max-w-md">
      <ul className="divide-y overflow-hidden rounded-xl border bg-card">
        {datasets.map((dataset) => (
          <li key={dataset.id} className="flex items-center gap-3 py-2.5 pr-2 pl-3">
            <img
              src={dataset.frame}
              alt=""
              loading="lazy"
              className="size-9 shrink-0 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
            />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-mono text-sm font-medium">{dataset.name}</span>
              <span className="text-muted-foreground tabular-nums">{dataset.frames}</span>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${dataset.name}`}>
                  <EllipsisIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem
                  onSelect={() => {
                    setDraft(dataset.name);
                    setTargetId(dataset.id);
                  }}
                >
                  <PencilIcon />
                  Rename
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <CopyIcon />
                  Duplicate
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        ))}
      </ul>
      <Dialog open={target !== undefined} onOpenChange={(open) => !open && setTargetId(null)}>
        <DialogContent>
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              setDatasets((current) =>
                current.map((dataset) =>
                  dataset.id === targetId
                    ? { ...dataset, name: draft.trim() || dataset.name }
                    : dataset,
                ),
              );
              setTargetId(null);
            }}
          >
            <DialogHeader>
              <DialogTitle>Rename dataset</DialogTitle>
              <DialogDescription>
                Runs that use it keep working under the new name.
              </DialogDescription>
            </DialogHeader>
            <Field>
              <FieldLabel htmlFor="dlg-menu-name">Name</FieldLabel>
              <Input
                id="dlg-menu-name"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                className="font-mono"
              />
            </Field>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
```

#### Opened from state

When a button of your own sets `open`, there is no `DialogTrigger` for Radix to return to. The
dialog remembers what had focus when it opened and hands focus back to it on close, whether the
reader pressed Escape, the corner X, a `DialogClose` or a confirm that sets `open` to `false`.

Demo `examples/catalog/src/demos/dialog/from-state.tsx`:

```tsx
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  toast,
} from "@robomous/ui-core";
import { useState } from "react";

/** No `DialogTrigger`: a button sets `open`, and focus still returns to it however the dialog closes. */
export default function FromState() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-xl border bg-card px-3 py-2.5">
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-mono text-sm font-medium">pallet-detection</span>
        <span className="truncate text-muted-foreground tabular-nums">
          12 annotations not yet saved
        </span>
      </div>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Discard changes
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Discard 12 annotations?</DialogTitle>
            <DialogDescription>
              They go back to the last saved version of pallet-detection. Saved annotations are not
              touched.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Keep editing</Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                setOpen(false);
                toast("Changes discarded");
              }}
            >
              Discard
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
```

#### Confirming a removal

`showCloseButton` on `DialogFooter` adds a plain Close action ahead of your own buttons, so the
`destructive` one keeps the trailing edge. Use this for a quick, recoverable-enough confirmation;
reach for [DestructiveActionModal](/components/destructive-action-modal) when the reader should
have to type before it goes.

Demo `examples/catalog/src/demos/dialog/confirm.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  toast,
} from "@robomous/ui-core";

const photo = "/assets/people/tom-becker.svg";

/** `showCloseButton` on DialogFooter adds a plain Close action ahead of a destructive one. */
export default function Confirm() {
  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-xl border bg-card px-3 py-2.5">
      <Avatar size="lg">
        <AvatarImage src={photo} alt="" />
        <AvatarFallback>TB</AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium">Tom Becker</span>
        <span className="truncate text-muted-foreground">Fleet technician · Monterrey DC-2</span>
      </div>
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            Remove
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove Tom Becker from Monterrey DC-2?</DialogTitle>
            <DialogDescription>
              He loses access to the site&apos;s robots and datasets right away. You can invite him
              back at any time.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-3 rounded-lg bg-muted px-3 py-2.5">
            <Avatar>
              <AvatarImage src={photo} alt="" />
              <AvatarFallback>TB</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-medium">Tom Becker</span>
              <span className="truncate text-muted-foreground tabular-nums">
                Last active Oct 28, 14:32
              </span>
            </div>
            <Badge variant="quiet">Technician</Badge>
          </div>
          <DialogFooter showCloseButton>
            <DialogClose asChild>
              <Button variant="destructive" onClick={() => toast("Tom Becker removed")}>
                Remove member
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
```

#### Without the corner button

`showCloseButton={false}` on `DialogContent` removes the corner X for a short acknowledgement that
has its own footer action. Escape and a click on the overlay still dismiss it.

Demo `examples/catalog/src/demos/dialog/no-close-button.tsx`:

```tsx
import {
  Badge,
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@robomous/ui-core";
import { ArrowRightIcon } from "@robomous/ui-core/icons";

/** `showCloseButton={false}` drops the corner X; the footer action is now the way out. */
export default function NoCloseButton() {
  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-xl border bg-card p-2.5 pr-3">
      <img
        src="/assets/frames/aisle.svg"
        alt=""
        loading="lazy"
        className="size-14 shrink-0 rounded-lg object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-center gap-2 text-sm font-medium">
          Mission 0413 <Badge variant="quiet">queued</Badge>
        </span>
        <span className="truncate text-muted-foreground">
          <span className="font-mono">rb-07</span> · aisle 14 to dock B
        </span>
      </div>
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            View mission
          </Button>
        </DialogTrigger>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Mission queued</DialogTitle>
            <DialogDescription>It starts once rb-07 leaves its charging dock.</DialogDescription>
          </DialogHeader>
          <dl className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-2.5 rounded-lg bg-muted/60 px-3 py-3">
            <dt className="text-muted-foreground">Robot</dt>
            <dd className="flex items-center gap-2 font-medium">
              <img
                src="/assets/robots/atlas.svg"
                alt=""
                className="size-6 rounded-sm object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
              />
              <span>
                <span className="font-mono">rb-07</span> “Atlas”
              </span>
            </dd>
            <dt className="text-muted-foreground">Route</dt>
            <dd className="flex items-center gap-1.5 font-medium">
              Aisle 14
              <ArrowRightIcon className="size-3 text-muted-foreground" />
              Dock B
            </dd>
            <dt className="text-muted-foreground">Estimated start</dt>
            <dd className="font-medium tabular-nums">Oct 28, 14:40</dd>
            <dt className="text-muted-foreground">Status</dt>
            <dd>
              <Badge variant="quiet">queued</Badge>
            </dd>
          </dl>
          <DialogFooter>
            <DialogClose asChild>
              <Button>Got it</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
```

### Guidelines

**Do**

- Title the dialog with a verb and its object ("Invite a member"), and describe the consequence in one line.
- Put the primary action last in the footer; the stack reverses on small screens so it stays on top.
- Wrap form content in a `<form>` so Enter submits and the browser validates.
- Keep `open` in state when something other than a `DialogTrigger` opens it.

**Don't**

- Don't open a dialog for something a popover can do in place, like renaming one field.
- Don't nest a dialog inside another; replace the content or move to a page.
- Don't skip `DialogTitle`, even visually hidden; it is the dialog's accessible name.
- Don't use a dialog for a long scrolling task; a Sheet or a page has room for it.

### Accessibility

Radix gives the content `role="dialog"`, labels it from `DialogTitle` and describes it from
`DialogDescription`. While it is open, focus is trapped inside and the page behind is inert. On
close, focus returns to whatever opened it: the trigger, or the control that set `open` when there
is no `DialogTrigger`, or the button that opened the menu when a menu item set it. A caller's `onCloseAutoFocus` that calls `preventDefault()` keeps that
choice.

| Key | Action |
| --- | --- |
| Enter / Space | Opens the dialog from its trigger. |
| Tab | Moves focus to the next control, wrapping from the last back to the first. |
| Shift+Tab | Moves focus to the previous control. |
| Escape | Closes the dialog and returns focus to whatever opened it. |

## Related

- [DestructiveActionModal](destructive-action-modal.md): Confirms an action that ends something behind a type-to-confirm gate, with an optional band naming what cannot be undone.
- [Sheet](sheet.md): A panel that slides in from an edge of the viewport, sharing Dialog's overlay, focus trap and exit animation. `side` picks the edge, right by default, for work that needs more room than a dialog.
- [Drawer](drawer.md): A panel that slides in and can be dragged shut, built on vaul rather than Radix. `direction` picks the edge it opens from, and only the bottom drawer gets a drag handle.
- [Popover](popover.md): A small surface anchored to its trigger, for a short task like renaming something in place. It has no exit animation, because the trigger can be pressed again on the next frame.
