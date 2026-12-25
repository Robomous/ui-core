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
| `size` | `"default" \| "sm" \| "xs"` | `"default"` | How much room the attachment takes: the padding and gap tighten from `default` to `sm` to `xs`. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | `horizontal` puts the media beside the text; `vertical` stacks them in a narrow column. |
| `state` | `"idle" \| "uploading" \| "processing" \| "error" \| "done"` | `"done"` | Where the file is in its life. It sets `data-state` and the look: the text shimmers while `uploading` or `processing`, and the description turns destructive in `error`. It is not announced by itself, so say the status in words as well. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### AttachmentGroup

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `"aria-label"` | `string` | — | Names the scrolling row for assistive technology, and makes it a `region`. |
| `"aria-labelledby"` | `string` | — | The id of the element that names the scrolling row. Use it instead of `aria-label`. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### AttachmentMedia

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"icon" \| "image"` | `"icon"` | What the media holds. `icon` is a glyph on a tile; `image` fills the tile with a picture, dimmed while the attachment is uploading, processing or in error. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### AttachmentContent

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### AttachmentTitle

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### AttachmentDescription

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### AttachmentActions

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### AttachmentAction

Accepts everything `React.ComponentProps<typeof Button>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `"default" \| "sm" \| "xs" \| "icon" \| "lg" \| "icon-xs" \| "icon-sm" \| "icon-lg"` | `"icon-sm"` | The button's height and padding. `icon` and the `icon-*` steps are square, for a button that holds only an icon and needs an `aria-label`. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### AttachmentTrigger

Accepts everything `React.ComponentProps<"button">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `asChild` | `boolean` | `false` | Renders the child element in place of the `<button>`, merging the part's props onto it, so it can be a link or any other element. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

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
} from "@robomous/ui-core";
import { FileTextIcon, XIcon } from "@robomous/ui-core/icons";

/** A file card: media, a title and a description, with one action. */
export default function Overview() {
  return (
    <Attachment state="done" className="w-full max-w-sm">
      <AttachmentMedia>
        <FileTextIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>report.pdf</AttachmentTitle>
        <AttachmentDescription>2.4 MB</AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction aria-label="Remove report.pdf">
          <XIcon />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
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
import { FileTextIcon } from "@robomous/ui-core/icons";

const states = [
  { state: "idle", title: "Drop a file", note: undefined },
  { state: "uploading", title: "report.pdf", note: "Uploading…" },
  { state: "processing", title: "report.pdf", note: "Processing" },
  { state: "error", title: "report.pdf", note: "Upload failed" },
  { state: "done", title: "report.pdf", note: "2.4 MB" },
] as const;

/** Every part styles off `state`: `idle`, `uploading`, `processing`, `error` and `done`. */
export default function States() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      {states.map(({ state, title, note }) => (
        <Attachment key={state} state={state} className="w-full">
          <AttachmentMedia>
            {state === "uploading" ? <Spinner /> : <FileTextIcon />}
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{title}</AttachmentTitle>
            {note ? <AttachmentDescription>{note}</AttachmentDescription> : null}
          </AttachmentContent>
        </Attachment>
      ))}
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
import { DownloadIcon, FileTextIcon, Trash2Icon } from "@robomous/ui-core/icons";

/** `AttachmentActions` holds the card's own controls, lifted above the trigger layer so each stays its own hit target. */
export default function Actions() {
  return (
    <Attachment className="w-full max-w-sm">
      <AttachmentMedia>
        <FileTextIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>report.pdf</AttachmentTitle>
        <AttachmentDescription>2.4 MB</AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction aria-label="Download report.pdf">
          <DownloadIcon />
        </AttachmentAction>
        <AttachmentAction aria-label="Delete report.pdf">
          <Trash2Icon />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  );
}
```

#### Sizes

`default`, `sm` and `xs` step the padding and the media tile down together; `xs` also tightens the
tile's corner, while every size keeps a control's corner outside. Use `xs` for chips in a message
composer and `default` in a form.

Demo `examples/catalog/src/demos/attachment/sizes.tsx`:

```tsx
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@robomous/ui-core";
import { FileTextIcon } from "@robomous/ui-core/icons";

/** `default`, `sm` and `xs` step the padding, media and corner radius down together. */
export default function Sizes() {
  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-3">
      {(["default", "sm", "xs"] as const).map((size) => (
        <Attachment key={size} size={size}>
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>report.pdf</AttachmentTitle>
            <AttachmentDescription>2.4 MB</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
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
import { FileTextIcon, XIcon } from "@robomous/ui-core/icons";

/** `vertical` stacks the media above the content and floats `AttachmentActions` over its corner. */
export default function Orientation() {
  return (
    <div className="flex flex-wrap items-start gap-4">
      {(["horizontal", "vertical"] as const).map((orientation) => (
        <Attachment key={orientation} orientation={orientation}>
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>report.pdf</AttachmentTitle>
            <AttachmentDescription>2.4 MB</AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction
              variant={orientation === "vertical" ? "secondary" : undefined}
              aria-label="Remove report.pdf"
            >
              <XIcon />
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>
      ))}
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

const images = [
  { name: "image-1.jpg", state: "done", note: "1.8 MB", src: "/assets/frames/floor.svg" },
  { name: "image-2.jpg", state: "uploading", note: "Uploading…", src: "/assets/frames/aisle.svg" },
] as const;

/** `variant="image"` fills the media slot with a thumbnail, dimmed while `uploading`; give the remove button `variant="secondary"`. */
export default function ImageMedia() {
  return (
    <div className="flex w-fit gap-3">
      {images.map(({ name, state, note, src }) => (
        <Attachment key={name} state={state} orientation="vertical" className="w-32">
          <AttachmentMedia variant="image">
            <img src={src} alt="" loading="lazy" />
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
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
  cn,
} from "@robomous/ui-core";
import { FileTextIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const FILES = [
  { id: "1", title: "report.pdf", size: "2.4 MB" },
  { id: "2", title: "notes.pdf", size: "1.1 MB" },
];

/** `AttachmentTrigger` covers the whole card and renders `type="button"`, so the card is the hit target. */
export default function Trigger() {
  const [selected, setSelected] = useState(FILES[0].id);

  return (
    <div className="grid w-full max-w-md grid-cols-1 gap-3 sm:grid-cols-2">
      {FILES.map((file) => (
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
            <FileTextIcon />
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
} from "@robomous/ui-core";
import { FileTextIcon } from "@robomous/ui-core/icons";

const files = ["report.pdf", "notes.pdf", "invoice.pdf", "summary.pdf", "contract.pdf"];

/** `AttachmentGroup` lays a batch out as one scrolling, snapping row, with a fade at the edge that still has more. */
export default function Group() {
  return (
    <AttachmentGroup aria-label="Files to upload" className="w-full max-w-md">
      {files.map((name) => (
        <Attachment key={name}>
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{name}</AttachmentTitle>
            <AttachmentDescription>2.4 MB</AttachmentDescription>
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
- [Progress](progress.md): A progress indicator that fills by `value` over `max` and feeds `aria-valuenow`. A `label` names it and brings the overall percent; `stages` names the steps, each with its own percent; `type` draws it as a bar, segments or a ring. The value moves on a spring that keeps up with bursts.
