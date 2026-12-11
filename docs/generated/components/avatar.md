# Avatar

> A person or thing reduced to a circle, in three sizes carried as `data-size`. `AvatarFallback` stands in for a missing or still-loading image, so render it every time.

```tsx
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarBadge,
} from "@robomous/ui-core";
```

- **Category:** Data display
- **Built on:** Radix Avatar
- **Source:** `src/components/avatar.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A person or a thing needs a small identity next to its name, such as the author of a comment or a row in a member list.

## When not to use

For a status or a count with no picture, use Badge. For a row with a title, a description and actions, use Item.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Avatar` | `avatar` | — |
| `AvatarImage` | `avatar-image` | — |
| `AvatarFallback` | `avatar-fallback` | — |
| `AvatarGroup` | `avatar-group` | — |
| `AvatarGroupCount` | `avatar-group-count` | — |
| `AvatarBadge` | `avatar-badge` | — |

## API

### Avatar

Accepts everything `React.ComponentProps<typeof AvatarPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `"default" \| "sm" \| "lg"` | `"default"` | The avatar's diameter: `sm` (24px), `default` (32px) or `lg` (40px). Its status badge follows. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### AvatarImage

Accepts everything `React.ComponentProps<typeof AvatarPrimitive.Image>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### AvatarFallback

Accepts everything `React.ComponentProps<typeof AvatarPrimitive.Fallback>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### AvatarGroup

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### AvatarGroupCount

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### AvatarBadge

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** `radix-ui/Avatar`
- **`asChild`:** `Avatar`, `AvatarImage`, `AvatarFallback`

## Guide

Demo `examples/catalog/src/demos/avatar/overview.tsx`:

```tsx
import { Avatar, AvatarFallback } from "@robomous/ui-core";

/** An `Avatar` with its `AvatarFallback`: initials stand in until, or unless, an image loads. */
export default function Overview() {
  return (
    <div className="flex items-center gap-3">
      <Avatar>
        <AvatarFallback>AM</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>SR</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>JL</AvatarFallback>
      </Avatar>
    </div>
  );
}
```

### Usage

```tsx
import { Avatar, AvatarFallback, AvatarImage } from "@robomous/ui-core";

export function Reviewer() {
  return (
    <Avatar>
      <AvatarImage src="/users/maria-lopez.png" alt="" />
      <AvatarFallback>ML</AvatarFallback>
    </Avatar>
  );
}
```

> **Note: Always render the fallback**
>
> Without `AvatarFallback` a missing or slow image leaves an empty circle. Pass `alt=""` on the image
> when the person's name is already printed beside it, so it isn't announced twice.

### Composition

```text
Avatar
├─ AvatarImage
├─ AvatarFallback
└─ AvatarBadge        optional: status dot over the corner

AvatarGroup
├─ Avatar
└─ AvatarGroupCount
```

### Examples

#### Sizes

`sm` (24px), the default (32px) and `lg` (40px). The size is carried as `data-size` on the root, so
the badge and the group's overflow count read it and scale to match. Use `sm` in table cells and
dense lists, `lg` for a profile header.

Demo `examples/catalog/src/demos/avatar/sizes.tsx`:

```tsx
import { Avatar, AvatarFallback } from "@robomous/ui-core";

/** `sm`, `default` and `lg`, carried as `data-size` so anything nested reads the same scale. */
export default function Sizes() {
  return (
    <div className="flex items-center gap-3">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Avatar key={size} size={size}>
          <AvatarFallback>AM</AvatarFallback>
        </Avatar>
      ))}
    </div>
  );
}
```

#### Image

`AvatarImage` fills the circle and crops to cover it. The fallback renders until the image has
loaded, then steps aside, so the circle is never empty while a picture is on its way.

Demo `examples/catalog/src/demos/avatar/image.tsx`:

```tsx
import { Avatar, AvatarFallback, AvatarImage } from "@robomous/ui-core";

/** `AvatarImage` fills the circle and crops to cover it; the fallback stays underneath until the image has loaded. */
export default function ImageAvatar() {
  return (
    <Avatar size="lg">
      <AvatarImage src="/assets/people/lena-fischer.svg" alt="" />
      <AvatarFallback>AM</AvatarFallback>
    </Avatar>
  );
}
```

#### Fallback

When the image fails, `AvatarFallback` takes over. Use initials for a person and an icon for
something with no name to abbreviate; a plain `?` marks a slot no one has taken yet. `AvatarFallback` also
takes `delayMs` from Radix, to wait before showing so fast images don't flash initials first.

Demo `examples/catalog/src/demos/avatar/fallback.tsx`:

```tsx
import { Avatar, AvatarFallback, AvatarImage } from "@robomous/ui-core";
import { UserIcon } from "@robomous/ui-core/icons";

/** When the image fails, `AvatarFallback` takes over: initials, an icon, or a `?` placeholder. */
export default function Fallback() {
  return (
    <div className="flex items-center gap-3">
      <Avatar size="lg">
        <AvatarImage src="/avatars/missing.png" alt="" />
        <AvatarFallback>AM</AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarImage src="/avatars/missing.png" alt="" />
        <AvatarFallback>
          <UserIcon className="size-4" />
        </AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarFallback>?</AvatarFallback>
      </Avatar>
    </div>
  );
}
```

#### Status badge

`AvatarBadge` sits over the bottom-right corner, scales with the avatar's `data-size` (and hides
its icon at `sm`), and takes the primary colour by default. Give it a semantic colour such as
`bg-success`, and say the status in text too, because a coloured dot alone fails colour-blind readers.

Demo `examples/catalog/src/demos/avatar/badge.tsx`:

```tsx
import { Avatar, AvatarBadge, AvatarFallback } from "@robomous/ui-core";

const statuses = [
  { initials: "AM", label: "Online", color: "bg-success" },
  { initials: "SR", label: "Busy", color: "bg-warning" },
  { initials: "JL", label: "Offline", color: "bg-muted-foreground" },
];

/** `AvatarBadge` sits over the corner and scales with the avatar's size; its colour says the status, and the text says it again. */
export default function Badge() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      {statuses.map(({ initials, label, color }) => (
        <div key={label} className="flex items-center gap-2">
          <Avatar>
            <AvatarFallback>{initials}</AvatarFallback>
            <AvatarBadge className={color} />
          </Avatar>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}
```

#### Group

`AvatarGroup` overlaps its children and rings each one in the page background. Put an
`AvatarGroupCount` last for the overflow; it matches the size of the avatars beside it. Show three
or four faces, then the count. The group and its count follow the size of the avatars inside it.

Demo `examples/catalog/src/demos/avatar/group.tsx`:

```tsx
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@robomous/ui-core";

const initials = ["AM", "SR", "JL"];

/** `AvatarGroupCount` reads the group's size, so the overflow count lines up with the avatars at every size. */
export default function Group() {
  return (
    <div className="flex flex-col items-start gap-4">
      {(["sm", "default", "lg"] as const).map((size) => (
        <AvatarGroup key={size}>
          {initials.map((value) => (
            <Avatar key={value} size={size}>
              <AvatarFallback>{value}</AvatarFallback>
            </Avatar>
          ))}
          <AvatarGroupCount>+4</AvatarGroupCount>
        </AvatarGroup>
      ))}
    </div>
  );
}
```

### Guidelines

**Do**

- Use two-letter initials in the fallback, drawn from the person's name.
- Give a group an `AvatarGroupCount` rather than rendering every member.
- Pair a status badge with a text label that says the same thing.
- Keep `alt=""` on the image when the name is printed next to it.

**Don't**

- Don't omit `AvatarFallback`, even when you expect the image to load.
- Don't use `size="sm"` for the only identity on screen; it is for repeated rows.
- Don't convey status with colour alone.
- Don't stretch an avatar with `w-` and `h-` classes; use `size` so the badge and count follow.

### Accessibility

Radix renders the image only once it has loaded, and the fallback is plain text inside a `span`, so
initials are read as text: with a name nearby, hide them from assistive technology with
`aria-hidden`, or leave them if the avatar stands alone. An `AvatarBadge` has no label of its own,
so give status a visible or screen-reader text next to the avatar.

## Related

- [Item](item.md): A row with its own media, title, description and actions, for a list where each entry is more than one line of text.
- [Badge](badge.md): A small status or count marker with eleven variants. The status ones read as a soft surface plus ink, never a stroke; `count` takes the colour of the control it ends.
- [Attachment](attachment.md): An uploaded file as a card. `state` drives every part's styling, from a dashed idle drop target through a shimmering upload to a settled `done`.
