# Attachment

> An uploaded file as a card. `state` drives every part's styling, from a dashed idle drop target through a shimmering upload to a settled `done`.

```tsx
import {
  Attachment,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentContent,
  AttachmentTitle,
  AttachmentDescription,
  AttachmentActions,
  AttachmentAction,
  AttachmentTrigger,
} from "@robomous/ui-core";
```

- **Category:** Data display
- **Built on:** Radix Slot
- **Source:** `src/components/attachment.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader adds a file and needs to see its name and where it stands: uploading, processing, failed or done.

## When not to use

For a row in a list that is not a file, use Item. For a bare surface with a header, a body and a footer, use Card.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Attachment` | `attachment` | — |
| `AttachmentGroup` | `attachment-group` | A batch of attachments as one scrolling, snapping row. While the row overflows and holds nothing Tab already reaches (an `AttachmentTrigger` or an action), it takes a tab stop of its own, and the arrow keys scroll it. Name it with `aria-label` or `aria-labelledby`, which make it a `region`. The focus ring replaces the edge fade while the row is focused, because the fade's mask would erase a ring drawn on it. |
| `AttachmentMedia` | `attachment-media` | — |
| `AttachmentContent` | `attachment-content` | — |
| `AttachmentTitle` | `attachment-title` | — |
| `AttachmentDescription` | `attachment-description` | — |
| `AttachmentActions` | `attachment-actions` | — |
| `AttachmentAction` | `attachment-action` | — |
| `AttachmentTrigger` | `attachment-trigger` | — |

## API

### Attachment

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `"default" \| "sm" \| "xs"` | `"default"` | — |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | — |
| `state` | `"idle" \| "uploading" \| "processing" \| "error" \| "done"` | `"done"` | — |
| `className` | `string` | — | — |

### AttachmentGroup

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `"aria-label"` | `string` | — | Names the scrolling row for assistive technology, and makes it a `region`. |
| `"aria-labelledby"` | `string` | — | The id of the element that names the scrolling row. Use it instead of `aria-label`. |
| `className` | `string` | — | — |

### AttachmentMedia

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"icon" \| "image"` | `"icon"` | — |
| `className` | `string` | — | — |

### AttachmentContent

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### AttachmentTitle

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### AttachmentDescription

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### AttachmentActions

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### AttachmentAction

Accepts everything `React.ComponentProps<typeof Button>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `"default" \| "sm" \| "xs" \| "icon" \| "lg" \| "icon-xs" \| "icon-sm" \| "icon-lg"` | `"icon-sm"` | — |
| `className` | `string` | — | — |

### AttachmentTrigger

Accepts everything `React.ComponentProps<"button">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `asChild` | `boolean` | `false` | — |
| `className` | `string` | — | — |

## Variants

- `Attachment` `size`: `default` (default), `sm`, `xs`
- `Attachment` `orientation`: `horizontal` (default), `vertical`
- `AttachmentMedia` `variant`: `icon` (default), `image`

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** `radix-ui/Slot`
- **Composes:** `Button`
- **`asChild`:** `AttachmentAction`, `AttachmentTrigger`

## Guide

Demo `examples/catalog/src/demos/attachment/overview.tsx`:

```tsx
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  Button,
  Spinner,
} from "@robomous/ui-core";
import { FileArchiveIcon, PlusIcon, RotateCcwIcon, XIcon } from "@robomous/ui-core/icons";
import { useEffect, useRef, useState } from "react";

type UploadState = "uploading" | "processing" | "done" | "error";

interface Upload {
  id: string;
  name: string;
  size: string;
  state: UploadState;
}

const NOTE: Record<UploadState, (upload: Upload) => string> = {
  uploading: () => "Uploading…",
  processing: () => "Extracting frames",
  done: (upload) => upload.size,
  error: () => "Upload failed",
};

/** A batch uploader: each file moves through `uploading`, `processing` and `done`, and one `state` prop restyles the whole card. */
export default function Overview() {
  const nextId = useRef(42);
  const [uploads, setUploads] = useState<Upload[]>([
    { id: "batch-0041", name: "batch-0041.zip", size: "311.9 MB", state: "done" },
    { id: "frames-02", name: "frames-02.tar", size: "1.2 GB", state: "error" },
  ]);

  // Advance the first file that is still in flight, one step at a time.
  useEffect(() => {
    const active = uploads.find((u) => u.state === "uploading" || u.state === "processing");
    if (!active) return;
    const timer = setTimeout(() => {
      setUploads((current) =>
        current.map((u) =>
          u.id === active.id ? { ...u, state: u.state === "uploading" ? "processing" : "done" } : u,
        ),
      );
    }, 1600);
    return () => clearTimeout(timer);
  }, [uploads]);

  function add() {
    const n = String(nextId.current++).padStart(4, "0");
    setUploads((current) => [
      ...current,
      { id: `batch-${n}`, name: `batch-${n}.zip`, size: "284.3 MB", state: "uploading" },
    ]);
  }

  function setState(id: string, state: UploadState) {
    setUploads((current) => current.map((u) => (u.id === id ? { ...u, state } : u)));
  }

  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-3">
      <div className="flex w-full flex-col gap-2">
        {uploads.map((upload) => (
          <Attachment key={upload.id} state={upload.state} className="w-full">
            <AttachmentMedia>
              {upload.state === "uploading" ? <Spinner /> : <FileArchiveIcon />}
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>{upload.name}</AttachmentTitle>
              <AttachmentDescription>{NOTE[upload.state](upload)}</AttachmentDescription>
            </AttachmentContent>
            <AttachmentActions>
              {upload.state === "error" ? (
                <AttachmentAction
                  aria-label={`Retry ${upload.name}`}
                  onClick={() => setState(upload.id, "uploading")}
                >
                  <RotateCcwIcon />
                </AttachmentAction>
              ) : null}
              <AttachmentAction
                aria-label={`Remove ${upload.name}`}
                onClick={() => setUploads((current) => current.filter((u) => u.id !== upload.id))}
              >
                <XIcon />
              </AttachmentAction>
            </AttachmentActions>
          </Attachment>
        ))}
      </div>
      <Button variant="outline" size="sm" onClick={add}>
        <PlusIcon data-icon="inline-start" />
        Add batch
      </Button>
    </div>
  );
}
```

### Usage

```tsx
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@robomous/ui-core";
import { FileArchiveIcon } from "@robomous/ui-core/icons";

export function BatchFile() {
  return (
    <Attachment state="done">
      <AttachmentMedia>
        <FileArchiveIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>batch-0041.zip</AttachmentTitle>
        <AttachmentDescription>311.9 MB</AttachmentDescription>
      </AttachmentContent>
    </Attachment>
  );
}
```

> **Note: Set state to the truth**
>
> `state` is the one prop every part reads: pass the value the file is actually in, and the border,
> the media tint and the title follow. `Attachment` only styles the state; showing a `Spinner` while
> `uploading` is yours to render in the media slot.

### Composition

```text
Attachment
├─ AttachmentMedia          icon or image
├─ AttachmentContent
│  ├─ AttachmentTitle
│  └─ AttachmentDescription
├─ AttachmentActions
│  └─ AttachmentAction
└─ AttachmentTrigger        optional: covers the whole card

AttachmentGroup             a scrolling row of Attachments
```

### Examples

#### States

`idle` is a dashed drop target; `uploading` and `processing` shimmer the title; `error` tints the
border, media and description in the destructive colour; `done` is the settled default. Use
`processing` for work that continues after the bytes arrive, like extracting a zip.

Demo `examples/catalog/src/demos/attachment/states.tsx`:

```tsx
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  Spinner,
} from "@robomous/ui-core";
import { FileArchiveIcon } from "@robomous/ui-core/icons";

/** Every part styles off `state`: dashed and quiet while idle, a spinner mid-upload, a shimmering title while processing, and a plain settled `done`. */
export default function States() {
  return (
    <div className="grid w-full max-w-md grid-cols-[5.5rem_1fr] items-center gap-x-4 gap-y-3">
      <span className="font-mono text-xs text-muted-foreground">idle</span>
      <Attachment state="idle" className="w-full">
        <AttachmentMedia>
          <FileArchiveIcon />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>Drop a batch</AttachmentTitle>
        </AttachmentContent>
      </Attachment>
      <span className="font-mono text-xs text-muted-foreground">uploading</span>
      <Attachment state="uploading" className="w-full">
        <AttachmentMedia>
          <Spinner />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>frames-03.tar</AttachmentTitle>
          <AttachmentDescription>1.2 GB</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
      <span className="font-mono text-xs text-muted-foreground">processing</span>
      <Attachment state="processing" className="w-full">
        <AttachmentMedia>
          <FileArchiveIcon />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>batch-0044.zip</AttachmentTitle>
          <AttachmentDescription>Extracting frames</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
      <span className="font-mono text-xs text-muted-foreground">error</span>
      <Attachment state="error" className="w-full">
        <AttachmentMedia>
          <FileArchiveIcon />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>frames-02.tar</AttachmentTitle>
          <AttachmentDescription>Upload failed</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
      <span className="font-mono text-xs text-muted-foreground">done</span>
      <Attachment state="done" className="w-full">
        <AttachmentMedia>
          <FileArchiveIcon />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>batch-0041.zip</AttachmentTitle>
          <AttachmentDescription>311.9 MB</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
    </div>
  );
}
```

#### Actions

`AttachmentActions` holds the card's own controls in a ghost, icon-sized `AttachmentAction`. They sit
above the trigger layer, so each stays its own hit target. Name every one with an `aria-label`,
including the file, since several cards will repeat the same icon.

Demo `examples/catalog/src/demos/attachment/actions.tsx`:

```tsx
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@robomous/ui-core";
import { DownloadIcon, FileArchiveIcon, FileJsonIcon, Trash2Icon } from "@robomous/ui-core/icons";

const exports = [
  { name: "coco-export-0412.json", note: "18.2 MB, exported 4 min ago", icon: FileJsonIcon },
  { name: "yolo-export-0412.zip", note: "42.7 MB, exported 4 min ago", icon: FileArchiveIcon },
];

/** `AttachmentActions` holds the card's own controls, lifted above the trigger layer so each stays its own hit target. */
export default function Actions() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      {exports.map(({ name, note, icon: Icon }) => (
        <Attachment key={name} className="w-full">
          <AttachmentMedia>
            <Icon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{name}</AttachmentTitle>
            <AttachmentDescription>{note}</AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction aria-label={`Download ${name}`}>
              <DownloadIcon />
            </AttachmentAction>
            <AttachmentAction aria-label={`Delete ${name}`}>
              <Trash2Icon />
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>
      ))}
    </div>
  );
}
```

#### Sizes

`default`, `sm` and `xs` step the padding and the media tile down together; `xs` also tightens the
corner radius. Use `xs` for chips in a message composer and `default` in a form.

Demo `examples/catalog/src/demos/attachment/sizes.tsx`:

```tsx
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@robomous/ui-core";
import { BoxIcon } from "@robomous/ui-core/icons";

/** `default`, `sm` and `xs` step the padding, media and corner radius down together, for one card in a form, a list and a composer. */
export default function Sizes() {
  return (
    <div className="grid w-full max-w-md grid-cols-[4.5rem_1fr] items-center gap-x-4 gap-y-4">
      {(["default", "sm", "xs"] as const).map((size) => (
        <div key={size} className="contents">
          <span className="font-mono text-xs text-muted-foreground">{size}</span>
          <Attachment size={size}>
            <AttachmentMedia>
              <BoxIcon />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>detector-v3.2.pt</AttachmentTitle>
              <AttachmentDescription>86.4 MB</AttachmentDescription>
            </AttachmentContent>
          </Attachment>
        </div>
      ))}
    </div>
  );
}
```

#### Orientation

`horizontal` is the default row. `vertical` stacks the media above the content and floats
`AttachmentActions` over the media's corner, the shape a grid of files wants.

Demo `examples/catalog/src/demos/attachment/orientation.tsx`:

```tsx
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@robomous/ui-core";
import { FileCodeIcon, XIcon } from "@robomous/ui-core/icons";

/** `vertical` stacks the media above the content and floats `AttachmentActions` over its corner, the shape a thumbnail grid wants. */
export default function Orientation() {
  return (
    <div className="flex w-fit items-start gap-10">
      <div className="flex flex-col items-start gap-2">
        <span className="font-mono text-xs text-muted-foreground">horizontal</span>
        <Attachment orientation="horizontal">
          <AttachmentMedia>
            <FileCodeIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>coco-export.json</AttachmentTitle>
            <AttachmentDescription>18.2 MB</AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction aria-label="Remove coco-export.json">
              <XIcon />
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>
      </div>
      <div className="flex flex-col items-start gap-2">
        <span className="font-mono text-xs text-muted-foreground">vertical</span>
        <Attachment orientation="vertical">
          <AttachmentMedia>
            <FileCodeIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>yolo-labels.zip</AttachmentTitle>
            <AttachmentDescription>6.4 MB</AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction variant="secondary" aria-label="Remove yolo-labels.zip">
              <XIcon />
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>
      </div>
    </div>
  );
}
```

#### Image media

`variant="image"` fills the media slot with a thumbnail instead of an icon, cropped to a square. It
renders dimmed while the state is `uploading` or `processing`, and at full strength once it is
`idle` or `done`. Over a thumbnail, give the remove button a surface with `variant="secondary"` so it
stays legible on any image.

Demo `examples/catalog/src/demos/attachment/image-media.tsx`:

```tsx
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@robomous/ui-core";
import { XIcon } from "@robomous/ui-core/icons";

const frames = [
  {
    name: "dock-a.jpg",
    note: "2.1 MB",
    src: "/assets/frames/dock.svg",
    alt: "Dock A: four roll-up doors, staged pallets and two workers",
    state: "done",
  },
  {
    name: "aisle-14.jpg",
    note: "1.8 MB",
    src: "/assets/frames/aisle.svg",
    alt: "Aisle 14: a forklift and a worker in a yellow vest between the racks",
    state: "done",
  },
  {
    name: "bay-b11.jpg",
    note: "Uploading…",
    src: "/assets/frames/floor.svg",
    alt: "Bay B11 from above: pallet slots and a forklift in the travel lane",
    state: "uploading",
  },
] as const;

/** `variant="image"` fills the media slot with a thumbnail; vertical cards in a row make a gallery of the frames about to be attached. */
export default function ImageMedia() {
  return (
    <div className="flex w-fit gap-3">
      {frames.map(({ name, note, src, alt, state }) => (
        <Attachment key={name} state={state} orientation="vertical" className="w-32">
          <AttachmentMedia variant="image">
            <img
              src={src}
              alt={alt}
              loading="lazy"
              className="outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
            />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{name}</AttachmentTitle>
            <AttachmentDescription>{note}</AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction variant="secondary" aria-label={`Remove ${name}`}>
              <XIcon />
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>
      ))}
    </div>
  );
}
```

#### Trigger

`AttachmentTrigger` is an invisible button laid over the whole card, with `type="button"` by default,
so the card is one hit target and the actions still sit above it. Give it a name with `sr-only` text.
`asChild` hands the behaviour to another element, such as a link, the way `Button` does.

Demo `examples/catalog/src/demos/attachment/trigger.tsx`:

```tsx
import { useState } from "react";
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
  cn,
} from "@robomous/ui-core";
import { CircuitBoardIcon } from "@robomous/ui-core/icons";

const FIRMWARE = [
  { id: "fw-2-4-1", title: "fw-2.4.1.bin", size: "12.6 MB" },
  { id: "fw-2-5-0", title: "fw-2.5.0-rc1.bin", size: "13.1 MB" },
];

/** `AttachmentTrigger` covers the whole card and renders `type="button"`, so the card is the hit target without any part of it becoming a link. */
export default function Trigger() {
  const [selected, setSelected] = useState(FIRMWARE[0].id);

  return (
    <div className="grid w-full max-w-md grid-cols-1 gap-3 sm:grid-cols-2">
      {FIRMWARE.map((file) => (
        <Attachment
          key={file.id}
          className={cn("w-full", selected === file.id && "border-primary ring-1 ring-primary")}
        >
          <AttachmentTrigger
            aria-pressed={selected === file.id}
            onClick={() => setSelected(file.id)}
          >
            <span className="sr-only">Select {file.title}</span>
          </AttachmentTrigger>
          <AttachmentMedia>
            <CircuitBoardIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{file.title}</AttachmentTitle>
            <AttachmentDescription>{file.size}</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ))}
    </div>
  );
}
```

#### Group

`AttachmentGroup` lays a batch out as one horizontally scrolling, snapping row instead of wrapping
it, with the edge fading where more files wait. Use it where height is scarce, like above a
composer. Name the row with `aria-label` (or `aria-labelledby`), as the demo does: it becomes a
`region` that a keyboard user can find and scroll.

Demo `examples/catalog/src/demos/attachment/group.tsx`:

```tsx
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  Spinner,
} from "@robomous/ui-core";
import { FileSpreadsheetIcon } from "@robomous/ui-core/icons";

const files = [
  { name: "rb-07-telemetry.csv", note: "4.2 MB", state: "done" },
  { name: "rb-12-telemetry.csv", note: "9.8 MB", state: "uploading" },
  { name: "rb-03-telemetry.csv", note: "Upload failed", state: "error" },
  { name: "rb-15-telemetry.csv", note: "6.1 MB", state: "done" },
  { name: "rb-21-telemetry.csv", note: "3.7 MB", state: "done" },
] as const;

/** `AttachmentGroup` lays a batch out as one scrolling, snapping row instead of wrapping it, with a fade at the edge that still has more. */
export default function Group() {
  return (
    <AttachmentGroup aria-label="Files to upload" className="w-full max-w-md">
      {files.map((file) => (
        <Attachment key={file.name} state={file.state}>
          <AttachmentMedia>
            {file.state === "uploading" ? <Spinner /> : <FileSpreadsheetIcon />}
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{file.name}</AttachmentTitle>
            <AttachmentDescription>{file.note}</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ))}
    </AttachmentGroup>
  );
}
```

### Guidelines

**Do**

- Put the file size or the failure reason in `AttachmentDescription`, so the state has words.
- Show a `Spinner` in the media slot while `uploading`, and offer a retry on `error`.
- Label every `AttachmentAction` with the verb and the file name.
- Use `AttachmentTrigger` when the whole card selects or opens the file.

**Don't**

- Don't rely on the border or colour alone to convey `error`; say it in the description.
- Don't put a link or button inside `AttachmentContent`; use `AttachmentActions`.
- Don't use `idle` for a file that exists; it is for the empty drop target.
- Don't mix `AttachmentTrigger` with another full-card handler.

### Accessibility

`Attachment` is a `div` with no role: the state is visual, so write it into the description
("Upload failed") for everyone. `AttachmentTrigger` and `AttachmentAction` are real buttons with a
focus ring on `:focus-visible`, and the card shows a ring while one of them has focus.

`AttachmentGroup` scrolls sideways, so a keyboard needs to reach it. While the row overflows and
holds nothing Tab already reaches, it takes a tab stop of its own and shows a focus ring, which
replaces the edge fade for as long as it has focus. A row of attachments with an
`AttachmentTrigger` or an action needs no extra stop: Tab brings each card into view. Name the row
with `aria-label` or `aria-labelledby`; the name makes it a `region`, so a screen reader says what
the row holds. Without a name the row is still focusable but announces nothing about its content.

| Key | Action |
| --- | --- |
| Tab | Moves between the trigger and each action in the card, and onto a scrolling group. |
| Enter / Space | Activates the focused trigger or action. |
| Arrow Left / Arrow Right | Scrolls a focused, overflowing `AttachmentGroup`. |

## Related

- [Item](item.md): A row with its own media, title, description and actions, for a list where each entry is more than one line of text.
- [Card](card.md): A bounded surface for a header, a body and a footer, all sharing one spacing scale that a single `size` prop tightens at once.
- [Progress](progress.md): A determinate progress bar. `value` fills it by its share of `max` (100 unless you say otherwise) and feeds `aria-valuenow`; completion is an amount, not a polarity, so there is no variant.
