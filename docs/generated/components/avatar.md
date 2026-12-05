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
| `size` | `"default" \| "sm" \| "lg"` | `"default"` | — |
| `className` | `string` | — | — |

### AvatarImage

Accepts everything `React.ComponentProps<typeof AvatarPrimitive.Image>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### AvatarFallback

Accepts everything `React.ComponentProps<typeof AvatarPrimitive.Fallback>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### AvatarGroup

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### AvatarGroupCount

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### AvatarBadge

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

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
import { Avatar, AvatarFallback, AvatarImage } from "@robomous/ui-core";
import { BotIcon } from "@robomous/ui-core/icons";

const events = [
  {
    initials: "LF",
    image: "/assets/people/lena-fischer.svg",
    name: "Lena Fischer",
    action: "approved batch 0411 of pallet-detection",
    time: "Oct 28, 14:32",
  },
  {
    initials: "SB",
    image: "/assets/people/sofia-brennan.svg",
    name: "Sofia Brennan",
    action: "flagged 14 frames in batch 0412 for relabeling",
    time: "Oct 28, 13:05",
  },
  {
    initials: null,
    image: null,
    name: "Auto-QA",
    action: "found 3 duplicate boxes in batch 0412",
    time: "Oct 28, 10:47",
  },
];

/** An activity feed: each event leads with an avatar, and the automated actor gets an icon where a person's initials would go. */
export default function Overview() {
  return (
    <ul className="flex w-full max-w-md flex-col gap-5">
      {events.map((event) => (
        <li key={event.name} className="flex items-start gap-3">
          <Avatar>
            {event.image && <AvatarImage src={event.image} alt="" />}
            <AvatarFallback>{event.initials ?? <BotIcon className="size-4" />}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-0.5">
            <p className="text-pretty">
              <span className="font-medium">{event.name}</span> {event.action}
            </p>
            <span className="text-muted-foreground tabular-nums">{event.time}</span>
          </div>
        </li>
      ))}
    </ul>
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
import { Avatar, AvatarFallback, AvatarImage } from "@robomous/ui-core";

const sizes = [
  { size: "sm", px: "24px" },
  { size: "default", px: "32px" },
  { size: "lg", px: "40px" },
] as const;

/** Three sizes, carried as data-size so anything nested reads the same scale. */
export default function Sizes() {
  return (
    <div className="flex w-fit items-end gap-8">
      {sizes.map(({ size, px }) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <Avatar size={size}>
            <AvatarImage src="/assets/people/lena-fischer.svg" alt="Lena Fischer" />
            <AvatarFallback>LF</AvatarFallback>
          </Avatar>
          <div className="flex flex-col items-center">
            <span className="font-mono text-xs">{size}</span>
            <span className="text-xs text-muted-foreground tabular-nums">{px}</span>
          </div>
        </div>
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
import { Avatar, AvatarFallback, AvatarImage, Badge, Button } from "@robomous/ui-core";

/** `AvatarImage` fills the circle and crops to cover it; the fallback stays underneath until the image has loaded. */
export default function ImageAvatar() {
  return (
    <div className="flex w-full max-w-sm items-center gap-3 rounded-lg border p-3">
      <Avatar size="lg">
        <AvatarImage src="/assets/people/daniel-okafor.svg" alt="" />
        <AvatarFallback>DO</AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <span className="font-medium">Daniel Okafor</span>
          <Badge variant="quiet">ML engineer</Badge>
        </div>
        <span className="truncate text-muted-foreground">Owns detector-v3.2 and run-0419</span>
      </div>
      <Button variant="outline" size="sm">
        View profile
      </Button>
    </div>
  );
}
```

#### Fallback

When the image fails, `AvatarFallback` takes over. Use initials for a person and an icon for
something with no name to abbreviate, like a robot or an automated check; a plain `?` marks a slot
no one has taken yet. `AvatarFallback` also
takes `delayMs` from Radix, to wait before showing so fast images don't flash initials first.

Demo `examples/catalog/src/demos/avatar/fallback.tsx`:

```tsx
import { Avatar, AvatarFallback, AvatarImage } from "@robomous/ui-core";
import { BotIcon } from "@robomous/ui-core/icons";

/** When the image loads, `AvatarFallback` stays out of sight; when it fails, it takes over: initials for a person, an icon for something that has no name to abbreviate. */
export default function Fallback() {
  return (
    <div className="grid w-full max-w-md grid-cols-4 gap-4">
      <div className="flex flex-col items-center gap-2">
        <Avatar size="lg">
          <AvatarImage src="/assets/robots/atlas.svg" alt="" />
          <AvatarFallback>AT</AvatarFallback>
        </Avatar>
        <span className="text-center text-xs text-balance text-muted-foreground">
          The image, once it loads
        </span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Avatar size="lg">
          <AvatarImage src="/avatars/mei-tanaka.png" alt="" />
          <AvatarFallback>MT</AvatarFallback>
        </Avatar>
        <span className="text-center text-xs text-balance text-muted-foreground">
          Initials for a person
        </span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Avatar size="lg">
          <AvatarImage src="/avatars/rb-07.png" alt="" />
          <AvatarFallback>
            <BotIcon className="size-4" />
          </AvatarFallback>
        </Avatar>
        <span className="text-center text-xs text-balance text-muted-foreground">
          Icon for a robot
        </span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Avatar size="lg">
          <AvatarFallback>?</AvatarFallback>
        </Avatar>
        <span className="text-center text-xs text-balance text-muted-foreground">
          Placeholder for no one yet
        </span>
      </div>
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
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@robomous/ui-core";

const people = [
  {
    initials: "LM",
    image: "/assets/people/lucas-moreau.svg",
    name: "Lucas Moreau",
    status: "Online, annotating batch 0413",
    color: "bg-success",
  },
  {
    initials: "TB",
    image: "/assets/people/tom-becker.svg",
    name: "Tom Becker",
    status: "Reviewing batch 0412",
    color: "bg-warning",
  },
  {
    initials: "MR",
    image: "/assets/people/mateo-ruiz.svg",
    name: "Mateo Ruiz",
    status: "Offline since 18:10",
    color: "bg-muted-foreground",
  },
];

/** `AvatarBadge` sits over the corner and scales with the avatar's size; its colour says the status, and the visible text says it again. */
export default function Badge() {
  return (
    <ul className="flex w-full max-w-xs flex-col divide-y rounded-lg border">
      {people.map((person) => (
        <li key={person.name} className="flex items-center gap-3 px-3 py-2.5">
          <Avatar>
            <AvatarImage src={person.image} alt="" />
            <AvatarFallback>{person.initials}</AvatarFallback>
            <AvatarBadge className={person.color} />
          </Avatar>
          <div className="flex flex-col">
            <span className="font-medium">{person.name}</span>
            <span className="text-muted-foreground">{person.status}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
```

#### Group

`AvatarGroup` overlaps its children and rings each one in the page background. Put an
`AvatarGroupCount` last for the overflow; it matches the size of the avatars beside it. Show three
or four faces, then the count. The group and its count follow the size of the avatars inside it.

Demo `examples/catalog/src/demos/avatar/group.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@robomous/ui-core";

const person = (slug: string) => `/assets/people/${slug}.svg`;

const rows = [
  {
    batch: "Batch 0412",
    size: "lg",
    note: <code>lg</code>,
    annotators: [
      { initials: "SB", slug: "sofia-brennan" },
      { initials: "MT", slug: "mei-tanaka" },
      { initials: "JW", slug: "jonas-weber" },
    ],
  },
  {
    batch: "Batch 0413",
    size: "default",
    note: "default",
    annotators: [
      { initials: "HK", slug: "hannah-kim" },
      { initials: "AB", slug: "aisha-bello" },
      { initials: "RS", slug: "ravi-shah" },
    ],
  },
  {
    batch: "Batch 0414",
    size: "sm",
    note: "sm, for a table cell",
    annotators: [
      { initials: "AD", slug: "amara-diallo" },
      { initials: "MR", slug: "mateo-ruiz" },
      { initials: "LF", slug: "lena-fischer" },
    ],
  },
] as const;

/** `AvatarGroupCount` reads the group's size, so the overflow count lines up with the avatars at every size. */
export default function Group() {
  return (
    <div className="grid w-full max-w-md grid-cols-[auto_1fr] items-center gap-x-4 gap-y-5">
      {rows.map(({ batch, size, note, annotators }) => (
        <div key={batch} className="col-span-2 grid grid-cols-subgrid items-center">
          <AvatarGroup>
            {annotators.map(({ initials, slug }) => (
              <Avatar key={initials} size={size}>
                <AvatarImage src={person(slug)} alt="" />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
            ))}
            <AvatarGroupCount>+4</AvatarGroupCount>
          </AvatarGroup>
          <div className="flex flex-col">
            <span className="font-medium">{batch}</span>
            <span className="text-muted-foreground">
              <span className="tabular-nums">7</span> annotators, {note}
            </span>
          </div>
        </div>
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
- [Badge](badge.md): A small status or count marker with ten variants. The status ones read as a soft surface plus ink, never a stroke.
- [Attachment](attachment.md): An uploaded file as a card. `state` drives every part's styling, from a dashed idle drop target through a shimmering upload to a settled `done`.
