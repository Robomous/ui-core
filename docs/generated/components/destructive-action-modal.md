# DestructiveActionModal

> Confirms an action that ends something behind a type-to-confirm gate, with an optional band naming what cannot be undone.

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
| `DestructiveActionModal` | `destructive-action-modal`, `destructive-action-modal-band` | A confirmation for an action that ends something: delete, revoke, rotate, disconnect. Submit stays disabled until the reader types `verificationPhrase` exactly — the friction is the feature. `irreversibleDescription` adds the tinted band that names what cannot be undone; leave it out for an action that can be rolled back, and the gate stays while the band goes. The caller owns `open`: `onConfirm` runs the action, and the caller closes the modal once it settles, or keeps it open with `error` so the reader can retry without losing their place. It is a Dialog with `role="alertdialog"`: a confirmation that interrupts the reader and wants an answer. The typed input, not the least destructive button, takes focus on open, and an outside click still dismisses it (except while `loading`). The gate always reopens empty, however the modal closed. |

## API

### DestructiveActionModal

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | — | — |
| `defaultOpen` | `boolean` | — | — |
| `onOpenChange` | `(open: boolean) => void` | — | — |
| `trigger` | `React.ReactNode` | — | The element that opens the modal, usually a destructive Button. |
| `title` (required) | `React.ReactNode` | — | Title Case, Verb + Noun, a statement: `Delete Project`, never a question. |
| `description` (required) | `React.ReactNode` | — | The consequence, naming the resource: `<b>atlas-07</b> and its telemetry will be deleted.` |
| `irreversibleDescription` | `React.ReactNode` | — | What cannot be undone, ending in "cannot be undone." Omit it for reversible actions. |
| `verificationPhrase` (required) | `string` | — | The exact text that unlocks submit: the resource's own name when there is one. |
| `verificationLabel` | `string` | — | What the phrase is, for the prompt: `project name` reads `type the project name "…"`. |
| `confirmLabel` (required) | `React.ReactNode` | — | Matches the title: `Delete Project`. Never `Confirm` or `OK`. |
| `cancelLabel` | `React.ReactNode` | `"Cancel"` | — |
| `onConfirm` (required) | `() => void` | — | — |
| `loading` | `boolean` | `false` | Blocks the action while it is in flight: both buttons and the input go `aria-disabled` (still focusable, so focus never leaves the modal), the primary spins, and Escape and an outside click wait. |
| `error` | `string \| globalThis.Error \| null` | — | The failure, verbatim, under the input, announced as an alert. The modal stays open for a retry, and focus returns to the input when it arrives. |
| `className` | `string` | — | — |

## Variants

None.

## State

- `DestructiveActionModal`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.

## Composition

- **Behaviour from:** native HTML, no behaviour library
- **Composes:** `Button`, `Dialog`, `Input`, `Spinner`

## Guide

Demo `examples/catalog/src/demos/destructive-action-modal/overview.tsx`:

```tsx
import { Button, DestructiveActionModal, toast } from "@robomous/ui-core";
import { useState } from "react";

/** A danger zone in dataset settings: the trigger sits in context, the modal asks for the name. */
export default function Overview() {
  const [open, setOpen] = useState(false);
  return (
    <div className="w-full max-w-lg overflow-hidden rounded-xl border border-destructive/25 bg-card">
      <div className="flex items-center gap-3 border-b border-destructive/25 bg-destructive/5 px-4 py-2.5">
        <img
          src="/assets/frames/dock.svg"
          alt=""
          className="size-10 shrink-0 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <div className="flex flex-col">
          <span className="font-mono text-sm font-medium">pallet-detection</span>
          <span className="text-muted-foreground tabular-nums">
            18,204 frames · 41 batches · 3 models trained
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium">Delete this dataset</span>
          <span className="text-pretty text-muted-foreground">
            Removes every frame, batch and annotation in it.
          </span>
        </div>
        <DestructiveActionModal
          open={open}
          onOpenChange={setOpen}
          trigger={<Button variant="destructive">Delete Dataset</Button>}
          title="Delete Dataset"
          description={
            <>
              <b>pallet-detection</b> and its 41 batches, 18,204 frames and every annotation on them
              will be permanently deleted.
            </>
          }
          irreversibleDescription="Deleting pallet-detection cannot be undone."
          verificationPhrase="pallet-detection"
          verificationLabel="dataset name"
          confirmLabel="Delete Dataset"
          onConfirm={() => {
            setOpen(false);
            toast.success("pallet-detection deleted");
          }}
        />
      </div>
    </div>
  );
}
```

### Usage

```tsx
import { Button, DestructiveActionModal } from "@robomous/ui-core";
import { useState } from "react";

export function DeleteDataset() {
  const [open, setOpen] = useState(false);
  return (
    <DestructiveActionModal
      open={open}
      onOpenChange={setOpen}
      trigger={<Button variant="destructive">Delete Dataset</Button>}
      title="Delete Dataset"
      description={
        <>
          <b>pallet-detection</b> and its frames will be permanently deleted.
        </>
      }
      irreversibleDescription="Deleting pallet-detection cannot be undone."
      verificationPhrase="pallet-detection"
      verificationLabel="dataset name"
      confirmLabel="Delete Dataset"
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
      ├─ band                     only with irreversibleDescription
      ├─ prompt + Input           submit unlocks when it matches verificationPhrase
      └─ Cancel / confirm buttons
```

### Examples

#### From a row

When every row in a list has its own destructive action, render one modal and drive it from state.
Leave out `trigger`, remember which row was chosen, and let `verificationPhrase` follow it, so the
reader types the name of the key in front of them.

Demo `examples/catalog/src/demos/destructive-action-modal/from-row.tsx`:

```tsx
import { Badge, Button, DestructiveActionModal } from "@robomous/ui-core";
import { KeyRoundIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const initialKeys = [
  { name: "ci-deploy", token: "rk_live_…9f2c", lastUsed: "Last used 3 hours ago", scope: "Write" },
  {
    name: "notebook-eu",
    token: "rk_live_…41ab",
    lastUsed: "Last used yesterday",
    scope: "Read",
  },
  {
    name: "edge-gateway",
    token: "rk_live_…c07d",
    lastUsed: "Last used 12 days ago",
    scope: "Read",
  },
];

/** One modal serves every row: no `trigger`, `open` in state, and the phrase follows the chosen key. */
export default function FromRow() {
  const [keys, setKeys] = useState(initialKeys);
  const [target, setTarget] = useState(initialKeys[0]);
  const [open, setOpen] = useState(false);

  return (
    <div className="w-full max-w-md">
      <ul className="divide-y overflow-hidden rounded-xl border bg-card">
        {keys.map((key) => (
          <li key={key.name} className="flex items-center gap-3 py-2.5 pr-2.5 pl-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
              <KeyRoundIcon className="size-4" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="flex items-center gap-2">
                <span className="truncate font-mono text-sm font-medium">{key.name}</span>
                <Badge variant="quiet">{key.scope}</Badge>
              </span>
              <span className="truncate text-muted-foreground">
                <span className="font-mono">{key.token}</span> · {key.lastUsed}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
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
          <li className="flex items-center justify-between px-3 py-3">
            <span className="text-muted-foreground">No active keys.</span>
            <Button variant="outline" size="sm" onClick={() => setKeys(initialKeys)}>
              Create key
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
            Requests signed with <b>{target.name}</b> start failing at once.
          </>
        }
        irreversibleDescription={`Revoking ${target.name} cannot be undone.`}
        verificationPhrase={target.name}
        verificationLabel="key name"
        confirmLabel="Revoke API Key"
        onConfirm={() => {
          setKeys((current) => current.filter((key) => key.name !== target.name));
          setOpen(false);
        }}
      />
    </div>
  );
}
```

#### From a button

A single button can drive the modal too. With no `trigger`, focus still goes back to that button
when the modal closes, whether the reader pressed Escape, Cancel, clicked outside or confirmed and
the caller set `open` to `false`.

Demo `examples/catalog/src/demos/destructive-action-modal/from-button.tsx`:

```tsx
import { Badge, Button, DestructiveActionModal, toast } from "@robomous/ui-core";
import { useState } from "react";

/** No `trigger`: a button of your own sets `open`, and focus returns to it when the modal closes, confirm included. */
export default function FromButton() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-xl border bg-card px-3 py-2.5">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-center gap-2 text-sm font-medium">
          edge-gateway <Badge variant="success">Online</Badge>
        </span>
        <span className="text-muted-foreground tabular-nums">Up 12 days · 6 robots connected</span>
      </div>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Restart
      </Button>
      <DestructiveActionModal
        open={open}
        onOpenChange={setOpen}
        title="Restart Gateway"
        description={
          <>
            The 6 robots on <b>edge-gateway</b> lose their connection for about a minute and
            reconnect on their own.
          </>
        }
        verificationPhrase="edge-gateway"
        verificationLabel="gateway name"
        confirmLabel="Restart Gateway"
        onConfirm={() => {
          setOpen(false);
          toast("edge-gateway restarting");
        }}
      />
    </div>
  );
}
```

#### Reversible

Leave out `irreversibleDescription` for an action that can be rolled back. The typed gate stays,
because stopping a whole fleet still deserves a pause, but the red band goes. With no resource
name to type, fall back to a lowercase verb phrase.

Demo `examples/catalog/src/demos/destructive-action-modal/reversible.tsx`:

```tsx
import { Badge, Button, DestructiveActionModal } from "@robomous/ui-core";
import { useState } from "react";

/** A reversible action keeps the typed gate and drops the band: the friction is still warranted. */
export default function Reversible() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-xl border bg-card p-2.5 pr-3">
      <img
        src="/assets/frames/floor.svg"
        alt=""
        loading="lazy"
        className="size-14 shrink-0 rounded-lg object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-center gap-2 text-sm font-medium">
          Monterrey DC-2 <Badge variant="success">Active</Badge>
        </span>
        <span className="text-muted-foreground tabular-nums">14 robots on missions</span>
      </div>
      <DestructiveActionModal
        open={open}
        onOpenChange={setOpen}
        trigger={<Button variant="destructive">Pause Fleet</Button>}
        title="Pause Fleet"
        description={
          <>
            All 14 robots at <b>Monterrey DC-2</b> finish their current step, stop in place and
            wait. Missions resume when the fleet is unpaused.
          </>
        }
        verificationPhrase="pause monterrey dc-2"
        confirmLabel="Pause Fleet"
        onConfirm={() => setOpen(false)}
      />
    </div>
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
import { Badge, Button, DestructiveActionModal, toast } from "@robomous/ui-core";
import { KeyRoundIcon } from "@robomous/ui-core/icons";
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
      toast.success("ci-deploy revoked");
    }, 1800);
  }

  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-xl border bg-card py-2.5 pr-3 pl-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <KeyRoundIcon className="size-4" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-2">
          <span className="font-mono text-sm font-medium">ci-deploy</span>
          <Badge variant="quiet">Write</Badge>
        </span>
        <span className="truncate text-muted-foreground tabular-nums">
          Used by 3 pipelines · Last used 3 hours ago
        </span>
      </div>
      <DestructiveActionModal
        open={open}
        onOpenChange={setOpen}
        trigger={<Button variant="destructive">Revoke API Key</Button>}
        title="Revoke API Key"
        description={
          <>
            Requests signed with <b>ci-deploy</b> start failing at once. Pipelines that use it need
            a new key.
          </>
        }
        irreversibleDescription="Revoking ci-deploy cannot be undone."
        verificationPhrase="ci-deploy"
        verificationLabel="key name"
        confirmLabel="Revoke API Key"
        loading={loading}
        onConfirm={revoke}
      />
    </div>
  );
}
```

#### With an error

`error` shows the failure verbatim under the input, announced as an alert, and keeps the modal open,
so the reader can try again without retyping. Focus returns to the input when the error arrives,
including after `loading`. Pass a string or an `Error`; clear it when the modal closes.

Demo `examples/catalog/src/demos/destructive-action-modal/with-error.tsx`:

```tsx
import { Avatar, AvatarFallback, Badge, Button, DestructiveActionModal } from "@robomous/ui-core";
import { BotIcon } from "@robomous/ui-core/icons";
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
      setError("Couldn't remove rb-07 while it is on a mission. Try again.");
    }, 1200);
  }

  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-xl border bg-card py-2.5 pr-3 pl-3">
      <Avatar size="lg">
        <AvatarFallback>
          <BotIcon className="size-4" />
        </AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-2 text-sm font-medium">
          <span>
            <span className="font-mono">rb-07</span> Atlas
          </span>
          <Badge variant="warning">On mission</Badge>
        </span>
        <span className="truncate text-muted-foreground tabular-nums">
          Aisle 14 · 64% of route · Battery 71%
        </span>
      </div>
      <DestructiveActionModal
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          setError(null);
        }}
        trigger={<Button variant="destructive">Remove Robot</Button>}
        title="Remove Robot"
        description={
          <>
            <b>rb-07 Atlas</b> leaves the fleet and its telemetry history is deleted.
          </>
        }
        irreversibleDescription="Removing rb-07 cannot be undone."
        verificationPhrase="rb-07"
        verificationLabel="robot ID"
        confirmLabel="Remove Robot"
        loading={loading}
        error={error}
        onConfirm={remove}
      />
    </div>
  );
}
```

### Guidelines

**Do**

- Use it for delete, revoke, rotate, disconnect or pause: actions serious enough to deserve a pause.
- Write `title` as Title Case, Verb + Noun (`Delete Dataset`) and repeat it as `confirmLabel`.
- Make the phrase the resource's own name, and bold that name in `description`.
- End `irreversibleDescription` with "cannot be undone." and name the action and the resource.

**Don't**

- Don't use it for routine confirmations like discarding a draft; a plain Dialog is enough.
- Don't label the button `Confirm` or `OK`; it should say what will happen.
- Don't phrase the title as a question (`Delete this dataset?`).
- Don't add `irreversibleDescription` to an action that can be undone.

### Accessibility

Built on Dialog with `role="alertdialog"`, the pattern for a confirmation that interrupts the
reader and wants an answer. It is labelled by its title and described by its description, traps
focus and restores it to the trigger. Unlike the APG's default of focusing the least destructive
button, the typed input takes focus on open: the gate is the first thing to do, and Cancel is one
Tab away. An outside click still dismisses it, except while `loading`. The input is labelled by the
prompt, which along with the input is marked `translate="no"` so browser translation never rewrites
the phrase to match.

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
