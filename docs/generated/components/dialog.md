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
- **Package:** `@robomous/ui-core@0.7.0`

## When to use

The reader must answer or finish a short task before going on, such as confirming a choice or filling in a small form, and the page behind should wait.

## When not to use

For a small task done in place, such as renaming one field, use Popover. For longer work that needs more room, use Sheet; for a permanent delete, use DestructiveActionModal.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Dialog` | — | The root: holds the open state of a dialog. Renders no element; `dialog` is not in the page. |
| `DialogClose` | `dialog-close` | — |
| `DialogContent` | `dialog-content`, `dialog-close` | — |
| `DialogDescription` | `dialog-description` | — |
| `DialogFooter` | `dialog-footer` | — |
| `DialogHeader` | `dialog-header` | — |
| `DialogOverlay` | `dialog-overlay` | — |
| `DialogPortal` | — | Moves the dialog's overlay and content to the end of the body. Renders no element; `dialog-portal` is not in the page. |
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
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DialogContent

Accepts everything `React.ComponentProps<typeof DialogPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `showCloseButton` | `boolean` | `true` | Shows the close button in the corner. Turn it off when the dialog's own buttons close it. |
| `closeLabel` | `string` | `"Close"` | The accessible name of the corner close button: its text is `sr-only`, the button holds only an icon. |
| `fallbackFocus` | `React.RefObject<HTMLElement \| null> \| (() => HTMLElement \| null \| undefined)` | — | Where focus goes on close when the element that opened the dialog has left the page, as when a confirm removes the row whose button opened it. A ref, or a function called at close time that returns the element. Used only then: while the opener (or the trigger of the menu it sat in) is still there, focus goes back to it. |
| `animated` | `boolean` | `true` | Plays the open and close animation, on the surface and on the scrim behind it. Turn it off for a surface toggled from the keyboard many times a day, such as a command palette: it then appears and leaves on the frame it is opened or closed. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DialogDescription

Accepts everything `React.ComponentProps<typeof DialogPrimitive.Description>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DialogFooter

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `showCloseButton` | `boolean` | `false` | Adds a Close button ahead of the footer's actions. |
| `closeLabel` | `string` | `"Close"` | The text of that Close button. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DialogHeader

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DialogOverlay

Accepts everything `React.ComponentProps<typeof DialogPrimitive.Overlay>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `animated` | `boolean` | `true` | Fades the scrim in and out. Off, it appears and leaves on the frame the dialog opens or closes. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DialogPortal

Accepts everything `React.ComponentProps<typeof DialogPrimitive.Portal>` does, plus:

No props of its own.

### DialogTitle

Accepts everything `React.ComponentProps<typeof DialogPrimitive.Title>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DialogTrigger

Accepts everything `React.ComponentProps<typeof DialogPrimitive.Trigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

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

/** A trigger, a title, a description and the actions that answer it. */
export default function Overview() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Open dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Save changes?</DialogTitle>
          <DialogDescription>You have unsaved edits. Save them before you leave.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Don&apos;t save</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Save</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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
} from "@robomous/ui-core";

/** Between the header and the footer the body is free-form. */
export default function Default() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Open dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share link</DialogTitle>
          <DialogDescription>Anyone with the link can view this page.</DialogDescription>
        </DialogHeader>
        <p className="rounded-md bg-muted px-3 py-2 font-mono text-sm">
          https://example.com/share/8f2a
        </p>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Done</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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
import { useId, useState } from "react";

/** A `<form>` so Enter submits; `open` is owned so the dialog can close itself on submit. */
export default function Form() {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">Edit profile</Button>
      </DialogTrigger>
      <DialogContent>
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            setOpen(false);
          }}
        >
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>Change how your name appears to others.</DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor={id}>Name</FieldLabel>
            <Input id={id} name="name" defaultValue="Alex Morgan" required />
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
} from "@robomous/ui-core";
import { EllipsisIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** The dialog sits beside the menu, not inside it; the item's `onSelect` sets `open`. */
export default function FromMenu() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" aria-label="More actions">
            <EllipsisIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Duplicate</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setOpen(true)}>Archive…</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Archive project?</DialogTitle>
            <DialogDescription>
              It leaves your list. Nothing inside it is deleted.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button onClick={() => setOpen(false)}>Archive</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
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
} from "@robomous/ui-core";
import { useState } from "react";

/** No `DialogTrigger`: a button sets `open`, and focus still returns to it however the dialog closes. */
export default function FromState() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Discard changes
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Discard changes?</DialogTitle>
            <DialogDescription>Your edits go back to the last saved version.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Keep editing</Button>
            </DialogClose>
            <Button variant="destructive" onClick={() => setOpen(false)}>
              Discard
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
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

/** `showCloseButton` on the footer adds a Close action ahead of the destructive one. */
export default function Confirm() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Delete file</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete file?</DialogTitle>
          <DialogDescription>
            It moves to the trash, where you can restore it for 30 days.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter showCloseButton>
          <DialogClose asChild>
            <Button variant="destructive">Delete</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

#### Without the corner button

`showCloseButton={false}` on `DialogContent` removes the corner X for a short acknowledgement that
has its own footer action. Escape and a click on the overlay still dismiss it.

Demo `examples/catalog/src/demos/dialog/no-close-button.tsx`:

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

/** `showCloseButton={false}` removes the corner X; Escape and the overlay still dismiss it. */
export default function NoCloseButton() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Show notice</Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>You&apos;re all set</DialogTitle>
          <DialogDescription>
            Your settings are saved and apply on your next visit.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Got it</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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
is no `DialogTrigger`, or the button that opened the menu when a menu item set it. When the dialog's
own action removed all of those, such as the row whose button opened it, focus goes to
`fallbackFocus` on `DialogContent`: a ref, or a function called as the dialog closes, naming the
next element in the reader's work. Without it, focus is left to the browser. A caller's
`onCloseAutoFocus` that calls `preventDefault()` keeps that choice.

The corner button holds only an icon, so it is named "Close" by `sr-only` text. `closeLabel` on
`DialogContent` changes that word for another language, and on `DialogFooter` it changes the text of
the Close action that `showCloseButton` adds.

The content is capped at the height of the viewport and scrolls as a whole when it is taller, so on
a short screen the title, the last control and the footer can still be reached (WCAG 1.4.10).

| Key | Action |
| --- | --- |
| Enter / Space | Opens the dialog from its trigger. |
| Tab | Moves focus to the next control, wrapping from the last back to the first. |
| Shift+Tab | Moves focus to the previous control. |
| Escape | Closes the dialog and returns focus to whatever opened it. |

## Related

- [DestructiveActionModal](destructive-action-modal.md): Confirms an action that ends something behind a type-to-confirm gate, with the resource drawn as an object and an optional band naming what cannot be undone.
- [Sheet](sheet.md): A panel that slides in from an edge of the viewport, sharing Dialog's overlay, focus trap and exit animation. `side` picks the edge, right by default, for work that needs more room than a dialog.
- [Drawer](drawer.md): A panel that slides in and can be dragged shut, built on vaul rather than Radix. `direction` picks the edge it opens from, and only the bottom drawer gets a drag handle.
- [Popover](popover.md): A small surface anchored to its trigger, for a short task like renaming something in place. It has no exit animation, because the trigger can be pressed again on the next frame.
