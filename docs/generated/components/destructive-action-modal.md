# DestructiveActionModal

> Confirms an action that ends something behind a type-to-confirm gate, with the resource drawn as an object and an optional band naming what cannot be undone.

```tsx
import { DestructiveActionModal } from "@robomous/ui-core";
```

- **Category:** Overlays
- **Built on:** Radix Dialog
- **Source:** `src/components/destructive-action-modal.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

An action ends or removes something, such as deleting a dataset or revoking a key, and the reader must type a phrase to confirm it.

## When not to use

For a routine confirmation, such as discarding a draft, use Dialog.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `DestructiveActionModal` | `destructive-action-modal`, `destructive-action-modal-band` | A confirmation for an action that ends something: delete, revoke, rotate, disconnect. Submit stays disabled until the reader types `verificationPhrase` exactly — the friction is the feature. `irreversibleDescription` adds the tinted band that names what cannot be undone; leave it out for an action that can be rolled back, and the gate stays while the band goes. `resource` draws what is about to go as an object before the gate: its name in mono, the environment it lives in and counts of what goes with it, so the reader recognises it before typing its name. The caller owns `open`: `onConfirm` runs the action, and the caller closes the modal once it settles, or keeps it open with `error` so the reader can retry without losing their place. It is a Dialog with `role="alertdialog"`: a confirmation that interrupts the reader and wants an answer. The typed input, not the least destructive button, takes focus on open, and an outside click still dismisses it (except while `loading`). The gate always reopens empty, however the modal closed. |

## API

### DestructiveActionModal

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Whether the modal is open, when you control it. Pair it with `onOpenChange`; the caller closes it after `onConfirm`. |
| `defaultOpen` | `boolean` | — | Whether the modal starts open, when you do not control it. |
| `onOpenChange` | `(open: boolean) => void` | — | Runs when the modal asks to open or close: from its trigger, Escape, a click outside or Cancel. |
| `trigger` | `React.ReactNode` | — | The element that opens the modal, usually a destructive Button. |
| `title` (required) | `React.ReactNode` | — | Title Case, Verb + Noun, a statement: `Delete Project`, never a question. |
| `description` (required) | `React.ReactNode` | — | The consequence, naming the resource: `<b>atlas-07</b> and its telemetry will be deleted.` |
| `irreversibleDescription` | `React.ReactNode` | — | What cannot be undone, ending in "cannot be undone." Omit it for reversible actions. |
| `resource` | `{ name?: React.ReactNode; detail?: React.ReactNode; environment?: string; counts?: { label: React.ReactNode; value: React.ReactNode }[]; icon?: React.ReactNode; }` | — | The resource the action ends, drawn as an object between the description and the gate, and named by its `name` for assistive technology. `name` is drawn in mono and defaults to `verificationPhrase`; `detail` is one muted line under it (`Warehouse North · Monterrey`); `environment` is a warning badge for where it lives (`prod`), so leave it out where the environment adds no risk; `counts` lists what goes with it, two to four of them (`[{ label: "Robots", value: 12 }]`); `icon` is a decorative lucide icon for its kind. Omit `resource` and the modal draws none. |
| `verificationPhrase` (required) | `string` | — | The exact text that unlocks submit: the resource's own name when there is one. |
| `verificationLabel` | `string` | — | What the phrase is, for the prompt: `project name` reads `type the project name my-project`. |
| `confirmLabel` (required) | `React.ReactNode` | — | Matches the title: `Delete Project`. Never `Confirm` or `OK`. |
| `cancelLabel` | `React.ReactNode` | `"Cancel"` | The cancel button's label. |
| `onConfirm` (required) | `() => void` | — | Runs when the reader confirms with the phrase typed right. It does not close the modal: do that when the action is done. |
| `loading` | `boolean` | `false` | Blocks the action while it is in flight: both buttons and the input go `aria-disabled` (still focusable, so focus never leaves the modal), the primary spins, and Escape and an outside click wait. |
| `error` | `string \| globalThis.Error \| null` | — | The failure, verbatim, under the input, announced as an alert. The modal stays open for a retry, and focus returns to the input when it arrives. |
| `fallbackFocus` | `React.RefObject<HTMLElement \| null> \| (() => HTMLElement \| null \| undefined)` | — | Where focus goes on close when the confirmed action removed the element that opened the modal, such as the row whose Revoke button opened it: usually the next row's action, or the list's heading once it is empty. A ref, or a function called at close time that returns the element. Cancel, Escape and an outside click still return focus to the opener, which is still there. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `DestructiveActionModal`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.

## Composition

- **Behaviour from:** native HTML, no behaviour library
- **Composes:** `Badge`, `Button`, `Dialog`, `Input`, `Spinner`

## Guide

Demo `examples/catalog/src/demos/destructive-action-modal/overview.tsx`:

```tsx
import { Button, DestructiveActionModal } from "@robomous/ui-core";
import { WarehouseIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** The resource is drawn as an object before the gate: its name, where it lives and what goes with it. The reader types the name to unlock the confirm button. */
export default function Overview() {
  const [open, setOpen] = useState(false);

  return (
    <DestructiveActionModal
      open={open}
      onOpenChange={setOpen}
      trigger={<Button variant="destructive">Delete Project</Button>}
      title="Delete Project"
      description="The project and everything in it are deleted for everyone on the team."
      resource={{
        icon: <WarehouseIcon />,
        detail: "Warehouse North · Monterrey",
        environment: "prod",
        counts: [
          { label: "Robots", value: 12 },
          { label: "Flows", value: 34 },
          { label: "Telemetry", value: "30 d" },
        ],
      }}
      irreversibleDescription="Deleting a project cannot be undone."
      verificationPhrase="warehouse-north"
      verificationLabel="project name"
      confirmLabel="Delete Project"
      onConfirm={() => setOpen(false)}
    />
  );
}
```

### Usage

```tsx
import { Button, DestructiveActionModal } from "@robomous/ui-core";
import { useState } from "react";

export function DeleteProject() {
  const [open, setOpen] = useState(false);
  return (
    <DestructiveActionModal
      open={open}
      onOpenChange={setOpen}
      trigger={<Button variant="destructive">Delete Project</Button>}
      title="Delete Project"
      description={
        <>
          <b>my-project</b> and everything in it will be permanently deleted.
        </>
      }
      irreversibleDescription="Deleting my-project cannot be undone."
      verificationPhrase="my-project"
      verificationLabel="project name"
      confirmLabel="Delete Project"
      onConfirm={() => setOpen(false)}
    />
  );
}
```

> **Warning: You close it, not the modal**
>
> `onConfirm` only runs the action. Own `open` and set it to `false` once the request settles; a
> modal left uncontrolled has no way to close itself after a confirm.

### Composition

```text
DestructiveActionModal            props, not children
├─ trigger                        optional; wrapped in DialogTrigger
└─ Dialog
   └─ DialogContent
      ├─ title + description
      ├─ resource                 only with resource: name, environment, counts
      ├─ band                     only with irreversibleDescription
      ├─ prompt + Input           submit unlocks when it matches verificationPhrase
      └─ Cancel / confirm buttons
```

### Examples

#### The resource

`resource` draws what the action ends as an object between the description and the gate, so the
reader recognises it before typing its name. Its `name` is drawn in Geist Mono and defaults to
`verificationPhrase`; `detail` is one muted line under it; `environment` is a warning badge for
where it lives, such as `prod` (leave it out where the environment adds no risk); `counts` lists
what goes with it, two to four of them; `icon` is a lucide icon for its kind. The phrase to type is
shown in mono in the prompt, and the modal is never wider than Tailwind's `md` container (28rem),
on any screen.

```tsx
<DestructiveActionModal
  // …
  resource={{
    icon: <WarehouseIcon />,
    detail: "Warehouse North · Monterrey",
    environment: "prod",
    counts: [
      { label: "Robots", value: 12 },
      { label: "Flows", value: 34 },
    ],
  }}
  verificationPhrase="warehouse-north"
/>
```

The overview above shows it. Without `resource`, name the resource in `description` instead.

#### From a row

When every row in a list has its own destructive action, render one modal and drive it from state.
Leave out `trigger`, remember which row was chosen, and let `verificationPhrase` follow it, so the
reader types the name of the key in front of them.

Confirming removes the row, and with it the button that opened the modal, so there is nothing for
focus to go back to. Name where the reader goes on from there with `fallbackFocus`: the next row's
action, the row above when the last one went, and something that stays, like the empty state's
action or the list's heading (with `tabIndex={-1}`), when none is left. Pass a ref, or a function;
the function runs as the modal closes, after the row has gone, so it can look at the list as it is
now. Cancel, Escape and an outside click remove nothing, and still return focus to the row's own
button.

```tsx
const listRef = useRef<HTMLUListElement>(null);
const removedAt = useRef(0);

<DestructiveActionModal
  // …
  onConfirm={() => {
    removedAt.current = keys.indexOf(target);
    setKeys((current) => current.filter((key) => key !== target));
    setOpen(false);
  }}
  fallbackFocus={() => {
    const buttons = listRef.current?.querySelectorAll("button");
    return buttons?.[Math.min(removedAt.current, buttons.length - 1)];
  }}
/>;
```

Demo `examples/catalog/src/demos/destructive-action-modal/from-row.tsx`:

```tsx
import { Button, DestructiveActionModal } from "@robomous/ui-core";
import { useRef, useState } from "react";

const initialKeys = ["production", "staging", "development"];

/**
 * One modal serves every row: no `trigger`, `open` in state, and the phrase follows the chosen key.
 * Revoking removes the row that opened it, so `fallbackFocus` sends focus to the row that took its
 * place, the one above when it was the last, or Restore keys once the list is empty.
 */
export default function FromRow() {
  const [keys, setKeys] = useState(initialKeys);
  const [target, setTarget] = useState(initialKeys[0]);
  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const removedAt = useRef(0);

  return (
    <>
      <ul ref={listRef} className="w-full max-w-sm divide-y rounded-lg border">
        {keys.map((key) => (
          <li key={key} className="flex items-center justify-between gap-3 py-2 pr-2 pl-3">
            <span className="font-mono text-sm">{key}</span>
            <Button
              variant="outline"
              size="sm"
              aria-label={`Revoke ${key}`}
              onClick={() => {
                setTarget(key);
                setOpen(true);
              }}
            >
              Revoke
            </Button>
          </li>
        ))}
        {keys.length === 0 && (
          <li className="flex items-center justify-between gap-3 py-2 pr-2 pl-3">
            <span className="text-muted-foreground">No active keys.</span>
            <Button variant="outline" size="sm" onClick={() => setKeys(initialKeys)}>
              Restore keys
            </Button>
          </li>
        )}
      </ul>
      <DestructiveActionModal
        open={open}
        onOpenChange={setOpen}
        title="Revoke API Key"
        description={
          <>
            Requests signed with <b>{target}</b> start failing at once.
          </>
        }
        irreversibleDescription={`Revoking ${target} cannot be undone.`}
        verificationPhrase={target}
        verificationLabel="key name"
        confirmLabel="Revoke API Key"
        onConfirm={() => {
          removedAt.current = keys.indexOf(target);
          setKeys((current) => current.filter((key) => key !== target));
          setOpen(false);
        }}
        fallbackFocus={() => {
          const buttons = listRef.current?.querySelectorAll("button");
          return buttons?.[Math.min(removedAt.current, buttons.length - 1)];
        }}
      />
    </>
  );
}
```

#### From a button

A single button can drive the modal too. With no `trigger`, focus still goes back to that button
when the modal closes, whether the reader pressed Escape, Cancel, clicked outside or confirmed and
the caller set `open` to `false`.

Demo `examples/catalog/src/demos/destructive-action-modal/from-button.tsx`:

```tsx
import { Button, DestructiveActionModal } from "@robomous/ui-core";
import { useState } from "react";

/** No `trigger`: a button of your own sets `open`, and focus returns to it when the modal closes, confirm included. */
export default function FromButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Restart
      </Button>
      <DestructiveActionModal
        open={open}
        onOpenChange={setOpen}
        title="Restart Server"
        description={
          <>
            <b>my-server</b> is unavailable for about a minute while it restarts.
          </>
        }
        verificationPhrase="my-server"
        verificationLabel="server name"
        confirmLabel="Restart Server"
        onConfirm={() => setOpen(false)}
      />
    </>
  );
}
```

#### Reversible

Leave out `irreversibleDescription` for an action that can be rolled back. The typed gate stays,
because pausing everything still deserves a pause, but the red band goes. With no resource
name to type, fall back to a lowercase verb phrase.

Demo `examples/catalog/src/demos/destructive-action-modal/reversible.tsx`:

```tsx
import { Button, DestructiveActionModal } from "@robomous/ui-core";
import { useState } from "react";

/** A reversible action keeps the typed gate and drops the band: the friction is still warranted. */
export default function Reversible() {
  const [open, setOpen] = useState(false);

  return (
    <DestructiveActionModal
      open={open}
      onOpenChange={setOpen}
      trigger={<Button variant="destructive">Pause Sync</Button>}
      title="Pause Sync"
      description="Syncing stops until you resume it from settings."
      verificationPhrase="pause sync"
      confirmLabel="Pause Sync"
      onConfirm={() => setOpen(false)}
    />
  );
}
```

#### Loading

`loading` blocks the action while the request is in flight and spins on the primary. The input and
both buttons turn `aria-disabled` rather than `disabled`, so they stay focusable and focus never
drops to the page behind; typing, Cancel and a second submit do nothing. Escape and an outside
click wait too, so the reader cannot walk away from a commitment half made. Close the modal when
the request settles.

Demo `examples/catalog/src/demos/destructive-action-modal/loading.tsx`:

```tsx
import { Button, DestructiveActionModal } from "@robomous/ui-core";
import { useState } from "react";

/** `loading` holds both buttons and spins on the primary while the request is in flight. */
export default function Loading() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  function revoke() {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setOpen(false);
    }, 1800);
  }

  return (
    <DestructiveActionModal
      open={open}
      onOpenChange={setOpen}
      trigger={<Button variant="destructive">Revoke API Key</Button>}
      title="Revoke API Key"
      description={
        <>
          Requests signed with <b>production</b> start failing at once.
        </>
      }
      irreversibleDescription="Revoking production cannot be undone."
      verificationPhrase="production"
      verificationLabel="key name"
      confirmLabel="Revoke API Key"
      loading={loading}
      onConfirm={revoke}
    />
  );
}
```

#### With an error

`error` shows the failure verbatim under the input, announced as an alert, and keeps the modal open,
so the reader can try again without retyping. Focus returns to the input when the error arrives,
including after `loading`. Pass a string or an `Error`; clear it when the modal closes.

Demo `examples/catalog/src/demos/destructive-action-modal/with-error.tsx`:

```tsx
import { Button, DestructiveActionModal } from "@robomous/ui-core";
import { useState } from "react";

/**
 * `error` surfaces the failure under the input and keeps the modal open for a retry. Focus stays
 * in the modal while the request runs, and returns to the input when the failure arrives.
 */
export default function WithError() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function remove() {
    setError(null);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setError("Couldn't delete my-project. Try again.");
    }, 1200);
  }

  return (
    <DestructiveActionModal
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setError(null);
      }}
      trigger={<Button variant="destructive">Delete Project</Button>}
      title="Delete Project"
      description={
        <>
          <b>my-project</b> and everything in it will be permanently deleted.
        </>
      }
      irreversibleDescription="Deleting my-project cannot be undone."
      verificationPhrase="my-project"
      verificationLabel="project name"
      confirmLabel="Delete Project"
      loading={loading}
      error={error}
      onConfirm={remove}
    />
  );
}
```

### Guidelines

**Do**

- Use it for delete, revoke, rotate, disconnect or pause: actions serious enough to deserve a pause.
- Write `title` as Title Case, Verb + Noun (`Delete Dataset`) and repeat it as `confirmLabel`.
- Make the phrase the resource's own name, and draw the resource with `resource`, or bold its name in `description`.
- End `irreversibleDescription` with "cannot be undone." and name the action and the resource.
- Pass `fallbackFocus` when the confirm removes the control that opened the modal.

**Don't**

- Don't use it for routine confirmations like discarding a draft; a plain Dialog is enough.
- Don't label the button `Confirm` or `OK`; it should say what will happen.
- Don't phrase the title as a question (`Delete this dataset?`).
- Don't add `irreversibleDescription` to an action that can be undone.

### Accessibility

Built on Dialog with `role="alertdialog"`, the pattern for a confirmation that interrupts the
reader and wants an answer. It is labelled by its title and described by its description, traps
focus and restores it on close to the trigger or the control that set `open`. When the confirmed
action removed that control, focus goes to `fallbackFocus`, as the APG asks of a dialog whose
invoker no longer exists: the next element in the reader's work, never the top of the page.
Unlike the APG's default of focusing the least destructive
button, the typed input takes focus on open: the gate is the first thing to do, and Cancel is one
Tab away. An outside click still dismisses it, except while `loading`. The input is labelled by the
prompt, which along with the input is marked `translate="no"` so browser translation never rewrites
the phrase to match. The resource is a region named by its `name`, its counts a description list,
and its icon decorative.

Nothing is `disabled` while `loading`, so focus stays where it was; a failure moves it to the input,
which `aria-describedby` ties to the error. The gate always reopens empty, whether the reader or the
caller closed the modal.

| Key | Action |
| --- | --- |
| Enter | Submits, but only once the typed text matches the phrase. |
| Tab | Moves between the input and the buttons. |
| Escape | Cancels; ignored while `loading`. The input is empty when it reopens. |

## Related

- [Dialog](dialog.md): A modal surface that blocks the page behind it until the reader answers. Radix wires the title and description as its accessible name, and the exit animation stays because nothing is waiting on the trigger.
- [Alert](alert.md): An in-page notice with a plain `default` and four tonal variants, `info`, `success`, `warning` and `destructive`. A variant colours only the icon, with no fill and no tinted border.
- [Toast](toast.md): A short message about something the reader just did, shown for a moment. `Toaster` follows the `dark` class on `<html>`, and typed toasts carry their status in the icon alone.
