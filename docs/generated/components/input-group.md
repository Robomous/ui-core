# InputGroup

> Wraps a control with addons on any of its four edges (icons, text or buttons) in one outlined box, or an opt-in filled piece, with one focus ring.

```tsx
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupCopyButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
} from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** native HTML
- **Source:** `src/components/input-group.tsx`
- **Package:** `@robomous/ui-core@0.7.0`

## When to use

One field needs an icon, a unit, a shortcut or a button inside it, and the parts should read as one control.

## When not to use

For a plain text field, use Input. For a search field, use SearchInput.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `InputGroup` | `input-group` | The field that holds a control and its addons, `outline` (the default) or `filled`. A click on the field around the pieces focuses the control, after the caller's own `onClick`; `event.preventDefault()` there keeps focus where it is. |
| `InputGroupAddon` | `input-group-addon` | A part of an `InputGroup`: where it sits (`align`) and how it relates to the value (`variant`). In an `outline` group, the default, it is flat on the box and a `segment` is closed off by a 1px divider; in a `filled` group a `segment` is an inset pill. |
| `InputGroupButton` | — | A `Button` sized to sit inside the group. Its `size` is its own scale, not `Button`'s: `xs` and `sm` are text sizes, and `icon-xs` (24px) and `icon-sm` (28px) are square, one step larger than `Button`'s `icon-xs` (20px) and `icon-sm` (24px) so the target stays easy to hit in a 28px-tall group. In an `outline` group, the default, it is a flat button. In an inline addon of a `filled` group it takes the full height inside the fill, and the default `ghost` is an inset pill, raised off the fill like a `segment`; another `variant` keeps its own surface. An icon-only button needs an `aria-label`. |
| `InputGroupCopyButton` | `input-group-copy-button` | The copy button of a read-only value: `InputGroupButton` with the copy behaviour of `Snippet`. Put it in an `InputGroupAddon` with `align="inline-end"`. It writes `value` to the clipboard, swaps its icon for a check, and says "Copied" (or "Copy failed", when the write was refused or the browser has no async clipboard) in a polite live region. Its accessible name stays `copyLabel` throughout, so the change is announced once, by the region. |
| `InputGroupText` | `input-group-text` | — |
| `InputGroupInput` | `input-group-control` | — |
| `InputGroupTextarea` | `input-group-control` | — |

## API

### InputGroup

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"filled" \| "outline"` | `"outline"` | The look of the field. `outline` (the default) is the bordered box of `Input`, the surface every field shares, with the addons flat on it and a 1px divider beside a `segment`; the text fields built on the group (`SearchInput`, `NumberStepper`, `Combobox`, `Command`, `Composer`) use it. `filled` is the opt-in compound field: a `muted` fill held by a 1px `--input` line, with no border, where what is not the value sits as an inset pill. Use it only when the addons should read as pieces of their own, off the value. A control inside either one paints no border, fill or ring of its own. |
| `size` | `"default" \| "lg"` | `"default"` | The height of a single-line group: `default` is 28px, like `Input`; `lg` is 32px, like `Button`'s `lg`. The control and the pills fill what the 2px inset leaves. A group with a block addon or a textarea takes its height from its content and ignores this. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### InputGroupAddon

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `align` | `"inline-start" \| "inline-end" \| "block-start" \| "block-end"` | `"inline-start"` | Where the addon sits: before or after the control on its row (`inline-start`, `inline-end`), or on a row of its own above or below it (`block-start`, `block-end`). |
| `variant` | `"default" \| "segment"` | `"default"` | How the addon relates to the value. `default` sits on the fill beside it, in the same field: an icon, a key hint, a counter. `segment` is a piece of its own, for a unit, a prefix or a suffix that is not part of the value, with 10px of padding. In a `filled` group it is an inset pill, raised off the fill; in an `outline` group, the default, it is flat and closed off from the control by a 1px divider. Either way its text is `muted-foreground`. Use it on inline addons; an icon that belongs to the value (a magnifier) stays `default`. A button inside a segment is the pill itself. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### InputGroupButton

Accepts everything `Omit<React.ComponentProps<typeof Button>, "size" | "type">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `"xs" \| "sm" \| "icon-xs" \| "icon-sm"` | `"xs"` | The button's own scale, not `Button`'s. `xs` and `sm` are text sizes; `icon-xs` (24px) and `icon-sm` (28px) are square, one step larger than `Button`'s icon sizes so the target stays easy to hit in the group. |
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | `button` unless asked, so a button inside a form does not submit it. |
| `variant` | `"link" \| "default" \| "destructive" \| "outline" \| "secondary" \| "ghost"` | `"ghost"` | The button's emphasis. `default` is the one high-emphasis action, lit from inside (a top light and a bottom shade, no outer shadow); `secondary`, `outline` and `ghost` step down from it, `destructive` is for an action that removes something (a soft tint of `destructive` with `destructive` ink, focused with a destructive edge and ring), and `link` reads as text. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### InputGroupCopyButton

Accepts everything `Omit< React.ComponentProps<typeof InputGroupButton>, "children" | "aria-label" | "onCopy" | "value" >` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` (required) | `string` | — | The text that lands on the clipboard: the value the input shows. |
| `onCopy` | `(text: string) => void` | — | Runs with the copied text once the clipboard accepted it, never when the write failed. |
| `onCopyError` | `(error: unknown) => void` | — | Runs when the copy did not happen: the write was rejected, or the browser has no async clipboard (an insecure origin). The button stays unchecked and "Copied" is not announced. |
| `copyLabel` | `string` | `"Copy to clipboard"` | The button's accessible name. Name it by what it copies when a page has several. |
| `copiedLabel` | `string` | `"Copied"` | What the polite live region announces after a successful copy. |
| `copyFailedLabel` | `string` | `"Copy failed"` | What the polite live region announces when the copy failed. |
| `size` | `"sm" \| "xs" \| "icon-xs" \| "icon-sm"` | `"icon-xs"` | The button's own scale, not `Button`'s. `xs` and `sm` are text sizes; `icon-xs` (24px) and `icon-sm` (28px) are square, one step larger than `Button`'s icon sizes so the target stays easy to hit in the group. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### InputGroupText

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### InputGroupInput

Accepts everything `React.ComponentProps<"input">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### InputGroupTextarea

Accepts everything `React.ComponentProps<"textarea">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

- `InputGroup` `variant`: `filled`, `outline` (default)
- `InputGroup` `size`: `default` (default), `lg`
- `InputGroupAddon` `align`: `inline-start` (default), `inline-end`, `block-start`, `block-end`
- `InputGroupAddon` `variant`: `default` (default), `segment`
- `InputGroupButton` `size`: `xs` (default), `sm`, `icon-xs`, `icon-sm`

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** native HTML, no behaviour library
- **Composes:** `Button`, `Input`, `Textarea`
- **`asChild`:** `InputGroupButton`, `InputGroupCopyButton`

## Guide

Demo `examples/catalog/src/demos/input-group/overview.tsx`:

```tsx
import {
  Field,
  FieldDescription,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@robomous/ui-core";

/** A prefix and a suffix that are not part of the value are segments of their own: flat, in `muted-foreground`, closed off from the value by a 1px divider. */
export default function Overview() {
  return (
    <Field className="w-full max-w-md">
      <FieldLabel htmlFor="ig-subdomain">Subdomain</FieldLabel>
      <InputGroup size="lg">
        <InputGroupAddon variant="segment">
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          id="ig-subdomain"
          defaultValue="almacen-norte"
          spellCheck={false}
          aria-describedby="ig-subdomain-hint"
        />
        <InputGroupAddon align="inline-end" variant="segment">
          <InputGroupText>.robomous.app</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      <FieldDescription id="ig-subdomain-hint">
        Lowercase letters, numbers and hyphens.
      </FieldDescription>
    </Field>
  );
}
```

### Usage

```tsx
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@robomous/ui-core";
import { SearchIcon } from "@robomous/ui-core/icons";

export function FrameSearch() {
  return (
    <InputGroup>
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupInput placeholder="Search frames by class or ID" aria-label="Search frames" />
      <InputGroupAddon align="inline-end">
        <InputGroupButton>Search</InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}
```

> **Note: The focus belongs to the group**
>
> The group is the surface `Input` has: a 1px `--input` border on the faint tint, a control's
> corner, with flat addons. Use `InputGroupInput` and `InputGroupTextarea`, not a bare `Input`:
> they drop their own border, fill and ring, so the group draws one focus ring, around the whole
> piece, and its border takes the focus edge, when the control inside has focus. Clicking the
> field, or an addon that isn't a button, a link or a field, focuses the `InputGroupInput` or
> `InputGroupTextarea`, after running the part's own `onClick`. Call `event.preventDefault()` there
> to keep focus where it is.

### Composition

```text
InputGroup  variant="outline" | "filled"   size="default" | "lg"
├─ InputGroupAddon  align="inline-start" | "inline-end" | "block-start" | "block-end"
│                   variant="default" | "segment"
│  ├─ InputGroupButton
│  ├─ InputGroupCopyButton
│  └─ InputGroupText
├─ InputGroupInput
└─ InputGroupTextarea
```

### Examples

#### Icon and button

An icon at `inline-start` says what the field is for; a button at `inline-end` acts on it. Inline
addons sit in the row with the input, which keeps the group's single-line height. Put the button
in a `<form>` with `type="submit"` so Enter does the same as a click.

Demo `examples/catalog/src/demos/input-group/with-addons.tsx`:

```tsx
import {
  Field,
  FieldDescription,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@robomous/ui-core";
import { SearchIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** An icon at `inline-start`, the control, and a button at `inline-end`; Enter submits as well as the button. */
export default function WithAddons() {
  const [submitted, setSubmitted] = useState("");

  return (
    <form
      className="w-full max-w-sm"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(String(new FormData(event.currentTarget).get("query") ?? ""));
      }}
    >
      <Field>
        <FieldLabel htmlFor="ig-query">Search</FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            id="ig-query"
            name="query"
            placeholder="Search"
            aria-describedby="ig-query-hint"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton type="submit">Search</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription id="ig-query-hint" role="status">
          {submitted ? `Submitted “${submitted}”.` : "Press Enter or the button to submit."}
        </FieldDescription>
      </Field>
    </form>
  );
}
```

#### Units and suffixes

`InputGroupText` is plain, non-interactive copy: a unit, a prefix, a currency. Putting it in an
addon, instead of in the label, lets the reader see the value and its unit in one glance. A
numeric input (`type="number"`, or an `inputMode` of `numeric` or `decimal`) already sets its digits in
tabular figures. The addon can sit before the value as well, as the `https://`
prefix does.

Demo `examples/catalog/src/demos/input-group/units-text.tsx`:

```tsx
import {
  Field,
  FieldGroup,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@robomous/ui-core";

/** `InputGroupText` is plain, non-interactive copy: a unit after the value or a prefix before it. */
export default function UnitsText() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="ig-weight">Weight</FieldLabel>
        <InputGroup>
          <InputGroupInput id="ig-weight" type="number" defaultValue={20} />
          <InputGroupAddon align="inline-end">
            <InputGroupText>kg</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Field>
      <Field>
        <FieldLabel htmlFor="ig-site">Website</FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput id="ig-site" placeholder="example.com" />
        </InputGroup>
      </Field>
    </FieldGroup>
  );
}
```

#### Segments

`variant="segment"` makes an inline addon a piece of its own: flat, in `muted-foreground`, with 10px
of padding on each side and a 1px `--input` divider between it and the value (`border-inline-end`
for the start addon, `border-inline-start` for the end one). Use it for what is not part of the
value, a unit (`kg`), a prefix (`https://`) or a suffix (`.robomous.app`), so the reader sees where
the value starts and ends. An icon that belongs to the value, such as a magnifier, stays a default
addon, with no divider.

`size="lg"` makes a single-line group 32px tall, the height of `Button`'s `lg`, and the control
fills it. The default stays 28px, like `Input`.

Demo `examples/catalog/src/demos/input-group/segments.tsx`:

```tsx
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@robomous/ui-core";

/** A segment at the default 28px and at `size="lg"` (32px), and the whole piece's border destructive when the control is invalid. */
export default function Segments() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="ig-seg-default">Payload</FieldLabel>
        <InputGroup>
          <InputGroupInput id="ig-seg-default" inputMode="decimal" defaultValue="1200" />
          <InputGroupAddon align="inline-end" variant="segment">
            <InputGroupText>kg</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Field>
      <Field>
        <FieldLabel htmlFor="ig-seg-lg">Payload, large</FieldLabel>
        <InputGroup size="lg">
          <InputGroupInput id="ig-seg-lg" inputMode="decimal" defaultValue="1200" />
          <InputGroupAddon align="inline-end" variant="segment">
            <InputGroupText>kg</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor="ig-seg-invalid">Maximum payload</FieldLabel>
        <InputGroup size="lg">
          <InputGroupInput
            id="ig-seg-invalid"
            inputMode="decimal"
            defaultValue="1800"
            aria-invalid
            aria-describedby="ig-seg-invalid-error"
          />
          <InputGroupAddon align="inline-end" variant="segment">
            <InputGroupText>kg</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
        <FieldError id="ig-seg-invalid-error">The Kiva K2 carries up to 1500 kg.</FieldError>
      </Field>
    </FieldGroup>
  );
}
```

#### Invalid and disabled

Set `aria-invalid` on the control and the whole group takes the state: the border turns
destructive, and so does the focus ring, as on an `Input`. The reason goes in a `FieldError` below.
A disabled control dims itself, while the text of a prefix or a suffix stays readable; disable the
group's buttons as well.

Demo `examples/catalog/src/demos/input-group/states.tsx`:

```tsx
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@robomous/ui-core";

/** Invalid turns the whole piece's border, and its focus ring, destructive; disabled dims the control and the prefix stays readable. */
export default function States() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field data-invalid>
        <FieldLabel htmlFor="ig-state-invalid">Site</FieldLabel>
        <InputGroup>
          <InputGroupAddon variant="segment">
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            id="ig-state-invalid"
            defaultValue="almacen norte"
            aria-invalid
            aria-describedby="ig-state-invalid-error"
          />
        </InputGroup>
        <FieldError id="ig-state-invalid-error">A host name has no spaces.</FieldError>
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="ig-state-disabled">Site, locked</FieldLabel>
        <InputGroup>
          <InputGroupAddon variant="segment">
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput id="ig-state-disabled" defaultValue="almacen-norte" disabled />
          <InputGroupAddon align="inline-end">
            <InputGroupButton disabled>Verify</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </Field>
    </FieldGroup>
  );
}
```

#### Filled

`variant="filled"` is an explicit opt-in. It draws the group as a compound field instead of a
text box: a `muted` fill held by a 1px `--input` line, with no border and a 2px inset, where a
`segment` and a `ghost` `InputGroupButton` sit as inset pills, raised off the fill. The focus draws
the field ring and a 1px line of the focus edge inside the piece, since there is no border to
darken. It does not match `Input`, `Select` or `Textarea`, which share one surface, so use it
only where the addons themselves are the point and the field stands apart from a form of text
fields. The default `outline` is the one that sits beside them, and what `SearchInput`,
`NumberStepper`, the `Combobox` input, the `Command` search field and `Composer` use.

Demo `examples/catalog/src/demos/input-group/filled.tsx`:

```tsx
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@robomous/ui-core";
import { SearchIcon } from "@robomous/ui-core/icons";

/** `variant="filled"` is the opt-in compound field: a `muted` fill held by a 1px line, with a segment and a ghost button as inset pills, and a destructive line when invalid. */
export default function Filled() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="ig-filled-search">Search</FieldLabel>
        <InputGroup variant="filled">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput id="ig-filled-search" placeholder="Search frames" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton>Go</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </Field>
      <Field>
        <FieldLabel htmlFor="ig-filled-site">Site</FieldLabel>
        <InputGroup variant="filled">
          <InputGroupAddon variant="segment">
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput id="ig-filled-site" defaultValue="almacen-norte" />
          <InputGroupAddon align="inline-end" variant="segment">
            <InputGroupText>.robomous.app</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor="ig-filled-invalid">Host</FieldLabel>
        <InputGroup variant="filled">
          <InputGroupAddon variant="segment">
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            id="ig-filled-invalid"
            defaultValue="almacen norte"
            aria-invalid
            aria-describedby="ig-filled-invalid-error"
          />
        </InputGroup>
        <FieldError id="ig-filled-invalid-error">A host name has no spaces.</FieldError>
      </Field>
    </FieldGroup>
  );
}
```

#### Copy a value

A read-only value with its action attached is the common case for links, IDs and keys. Put an
`InputGroupCopyButton` in an `inline-end` addon and give it the `value` to copy. It swaps its icon
for a check, says "Copied" in a polite live region (or "Copy failed" when the browser refuses the
write, and `onCopyError` runs), and keeps one accessible name, `copyLabel`, so nothing is announced
twice. Name it by what it copies when a page has several. A read-only input keeps its place in the
tab order and its text stays selectable; on keyboard focus the group's border darkens but no focus ring
is drawn, since there is nothing to edit.

Demo `examples/catalog/src/demos/input-group/copy.tsx`:

```tsx
import {
  Field,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupCopyButton,
  InputGroupInput,
} from "@robomous/ui-core";

const link = "https://example.com/share/4821";

/** A read-only value with its action attached: the button flips to a check once the text is copied. */
export default function Copy() {
  return (
    <Field className="w-full max-w-md">
      <FieldLabel htmlFor="ig-link">Share link</FieldLabel>
      <InputGroup>
        <InputGroupInput id="ig-link" readOnly value={link} />
        <InputGroupAddon align="inline-end">
          <InputGroupCopyButton value={link} copyLabel="Copy share link" />
        </InputGroupAddon>
      </InputGroup>
    </Field>
  );
}
```

#### Reveal a secret

An icon-only toggle changes the input's `type`. The label says what the button will do next
("Show secret key"), because an icon alone doesn't say which state it is in.

Demo `examples/catalog/src/demos/input-group/reveal.tsx`:

```tsx
import {
  Field,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@robomous/ui-core";
import { EyeIcon, EyeOffIcon, KeyRoundIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** A secret stays masked until asked: the toggle swaps the input's `type` and says what it will do next. */
export default function Reveal() {
  const [visible, setVisible] = useState(false);

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="ig-secret">Secret key</FieldLabel>
      <InputGroup>
        <InputGroupAddon>
          <KeyRoundIcon />
        </InputGroupAddon>
        <InputGroupInput
          id="ig-secret"
          type={visible ? "text" : "password"}
          defaultValue="secret-9f2c41d7"
          autoComplete="off"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label={visible ? "Hide secret key" : "Show secret key"}
            onClick={() => setVisible((v) => !v)}
          >
            {visible ? <EyeOffIcon /> : <EyeIcon />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </Field>
  );
}
```

#### Button sizes

`InputGroupButton` defaults to `xs`. In an inline addon a button takes the full height of the
field, so `xs` and `sm` differ in a block addon, where they keep their own height; `icon-xs` and
`icon-sm` keep their width, and need an `aria-label`. They are this component's own scale, one step larger than `Button`'s sizes of the
same name (`icon-xs` is 24px here and 20px on a `Button`; `icon-sm` is 28px and 24px). Each row is
labelled with its `size` value.

Demo `examples/catalog/src/demos/input-group/button-sizes.tsx`:

```tsx
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@robomous/ui-core";
import { PlusIcon } from "@robomous/ui-core/icons";

/** Four sizes, `xs` by default: it fits inside the group's own height without enlarging it. */
export default function ButtonSizes() {
  return (
    <div className="grid w-full max-w-md grid-cols-[4.5rem_1fr] items-center gap-x-4 gap-y-3">
      <span className="font-mono text-muted-foreground">xs</span>
      <InputGroup>
        <InputGroupInput placeholder="Name" aria-label="Name, xs" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="xs">Add</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <span className="font-mono text-muted-foreground">sm</span>
      <InputGroup>
        <InputGroupInput placeholder="Name" aria-label="Name, sm" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="sm">Add</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <span className="font-mono text-muted-foreground">icon-xs</span>
      <InputGroup>
        <InputGroupInput placeholder="Name" aria-label="Name, icon-xs" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-xs" aria-label="Add, icon-xs">
            <PlusIcon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <span className="font-mono text-muted-foreground">icon-sm</span>
      <InputGroup>
        <InputGroupInput placeholder="Name" aria-label="Name, icon-sm" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-sm" aria-label="Add, icon-sm">
            <PlusIcon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
```

#### With a textarea

`block-start` and `block-end` addons sit above and below an `InputGroupTextarea`, as a header and
a footer for the text. The group takes its height from the textarea instead of the fixed
single-line height.

Demo `examples/catalog/src/demos/input-group/with-textarea.tsx`:

```tsx
import { useState } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
} from "@robomous/ui-core";

const LIMIT = 200;

/** `block-start` and `block-end` addons frame an `InputGroupTextarea`; the group grows with the text. */
export default function WithTextarea() {
  const [comment, setComment] = useState("");

  return (
    <InputGroup className="w-full max-w-md">
      <InputGroupAddon align="block-start">
        <InputGroupText>Comment</InputGroupText>
      </InputGroupAddon>
      <InputGroupTextarea
        value={comment}
        maxLength={LIMIT}
        onChange={(event) => setComment(event.target.value)}
        placeholder="Write a comment."
        aria-label="Comment"
      />
      <InputGroupAddon align="block-end">
        <InputGroupText className="tabular-nums">
          {comment.length}/{LIMIT}
        </InputGroupText>
        <InputGroupButton
          variant="default"
          size="sm"
          className="ml-auto"
          disabled={comment.trim() === ""}
        >
          Post
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}
```

### Guidelines

**Do**

- Put the icon first and the action last, as in `inline-start` then `inline-end`.
- Use `InputGroupText` for units, so the unit is not part of the value, and `variant="segment"` when the unit should read as a piece of its own.
- Give an icon-only `InputGroupButton` an `aria-label`.
- Use `block-end` for the actions of a multi-line control.

**Don't**

- Don't put a bare `Input` inside; it would draw a second border.
- Don't use `variant="filled"` for a field that sits beside `Input` and `Select` in a form; it is not the surface they share.
- Don't use `variant="segment"` on an icon that belongs to the value, or on a block addon.
- Don't stack several buttons in one inline addon; the field is left too narrow.
- Don't use the group's button as the only way to submit; Enter should work too.
- Don't rely on the icon addon alone to name the field.

### Accessibility

The group is `role="group"`, so a screen reader knows the addons and the control belong together;
name the control itself with `aria-label` or a `Label`, since the addons don't label it. Buttons in
an addon are real buttons with `type="button"`, in the normal tab order.

| Key | Action |
| --- | --- |
| Tab | Moves focus from the control to the addon buttons, in visual order. |
| Enter / Space | Activates a focused `InputGroupButton`. |

## Related

- [Input](input.md): A native text input, 28px tall, with a focus ring on keyboard focus only. `aria-invalid` reads as the invalid state, never a class of its own.
- [SearchInput](search-input.md): A search field with the magnifier ahead, a clear button once there is text, Escape to clear, an optional ⌘K shortcut and a loading state.
- [Textarea](textarea.md): A native multi-line text control that grows with what is typed through `field-sizing-content`, instead of scrolling inside a fixed height.
- [ButtonGroup](button-group.md): Buttons, text, inputs and separators welded into one control. Every segment carries a `data-slot`, which is what rounds the first and the last of them.
