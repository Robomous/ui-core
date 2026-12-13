# Composer

> A text composer for a note, a comment or a message. A textarea and a footer that never wraps but folds by its own width, optional Markdown formatting behind an "Aa" toggle, a count that is always visible, and a send button.

```tsx
import {
  Composer,
  ComposerCount,
  ComposerFooter,
  ComposerFormatting,
  ComposerSubmit,
  ComposerTextarea,
} from "@robomous/ui-core";
import type { ComposerFormat } from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** native HTML, Radix Toggle, Radix Dropdown Menu
- **Source:** `src/components/composer.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader writes a note, a comment or a message and sends it from the field, with a character limit to watch and perhaps a little Markdown.

## When not to use

For free text that is part of a larger form with its own submit, use Textarea. For a single line with actions inside its border, use InputGroup.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Composer` | `composer` | A text composer for a note, a comment or a message: a textarea and a footer that is one row at any width. Built from `InputGroup`, `Button`, `Toggle` and `DropdownMenu`; the parts read the text, the limit and the formatting state from here. The footer folds by the composer's own width, not the window's: under 380px the formatting tools collapse into one menu, and under 300px the send button keeps only its icon. The count is a ring and a `current / max` figure, always visible. Put it in a `Field` with a `FieldLabel` whose `htmlFor` is the `ComposerTextarea`'s `id`. |
| `ComposerCount` | `composer-count` | The count: a ring that fills with the text and a `current / max` figure in tabular numbers, both always visible. Muted while there is room, warning in the last tenth (at most the last 20 characters), destructive at the limit. When the limit refuses text the ring pulses once (not under reduced motion). A polite live region speaks as the count enters the last stretch, reaches the limit, or refuses text, never on every keystroke; the textarea is described by `countLabel`. Needs `maxLength` on `Composer`. |
| `ComposerFooter` | `composer-footer` | The composer's footer: one row at any width, under a 1px line of `--input`, the textarea's own edge. It never wraps; it folds by its own width, which it exposes as the `composer` container: under 380px `ComposerFormatting` becomes one menu and under 300px `ComposerSubmit` keeps only its icon. `ComposerFormatting` sits at the start and everything after it at the end. |
| `ComposerFormatting` | `composer-formatting`, `composer-toolbar` | The formatting control: an "Aa" toggle that shows or hides five Markdown tools (bold, italic, code, list, link) in a toolbar, one tab stop with the arrow keys between the tools. Under 380px of footer the toggle and the tools fold into one menu. A tool formats the textarea's selection and keeps it; mounting this part also turns on the ⌘/Ctrl shortcuts. |
| `ComposerSubmit` | `composer-submit` | The send button: an icon and a label, and only the icon under 300px of footer (the label stays its accessible name). A press calls `onSubmit` on `Composer` with the text. `type="button"` unless asked. |
| `ComposerTextarea` | `composer-textarea` | The composer's textarea: it grows with the text from 72px to 240px, then scrolls. The text, the limit and `disabled` come from `Composer`; pass `id` for the `FieldLabel` and anything a `<textarea>` takes. With `ComposerFormatting` mounted, ⌘/Ctrl+B, I, E and K format the selection. |

Also exported: `ComposerFormat`.

## API

### Composer

Accepts everything `Omit<React.ComponentProps<"div">, "defaultValue" | "onSubmit">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | — | The text, to control it. Pair it with `onValueChange`. |
| `defaultValue` | `string` | — | The text an uncontrolled composer starts with. |
| `onValueChange` | `(value: string) => void` | — | Runs with the new text on every change: typing, a format and a submit that clears. |
| `maxLength` | `number` | — | The most characters the text may hold. The textarea refuses what does not fit, the count shows it, and a refused key pulses the ring and is announced. |
| `formatting` | `boolean` | — | Whether the formatting tools are shown beside the "Aa" toggle, to control it. |
| `defaultFormatting` | `boolean` | `false` | Whether the formatting tools start shown, when `formatting` is not controlled. |
| `onFormattingChange` | `(formatting: boolean) => void` | — | Runs when the reader shows or hides the formatting tools. |
| `onSubmit` | `(value: string) => boolean \| void` | — | Runs with the text when `ComposerSubmit` is pressed. An uncontrolled composer clears afterwards unless this returns `false`, which keeps the text (to show a validation error). |
| `disabled` | `boolean` | `false` | Disables the textarea and every control in the footer. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ComposerCount

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `countLabel` | `(length: number, max: number) => string` | `(length, max) => `${length} of ${max} characters`` | What describes the textarea: how many characters it holds of how many. |
| `nearLimitLabel` | `(remaining: number) => string` | `(remaining) => remaining === 1 ? "1 character left" : `${remaining} characters left`` | What is announced as the count enters the last stretch. |
| `limitLabel` | `(max: number) => string` | `(max) => `Character limit of ${max} reached`` | What is announced when the text reaches the limit. |
| `refusedLabel` | `(lost: number, max: number) => string` | `(lost, max) => lost > 1 ? `Limit of ${max} characters: ${lost} characters did not fit` : `Limit of ${max} characters`` | What is announced when the limit refuses typed or pasted text. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ComposerFooter

Accepts everything `React.ComponentProps<typeof InputGroupAddon>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ComposerFormatting

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `"Formatting"` | The accessible name of the toolbar and of the menu that replaces it when narrow. |
| `toggleLabel` | `string` | `"Markdown formatting"` | The accessible name of the "Aa" toggle, whose pressed state says whether the tools show. |
| `formatLabels` | `Partial<Record<ComposerFormat, string>>` | — | The names of the tools, each defaulting to its English name. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ComposerSubmit

Accepts everything `Omit<React.ComponentProps<typeof Button>, "type">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `React.ReactNode` | `<SendIcon />` | The icon before the label, and all that shows when the footer is narrow. |
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | `button` unless asked, so a composer inside a form does not submit it twice. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ComposerTextarea

Accepts everything `Omit<React.ComponentProps<"textarea">, "value" | "defaultValue" | "maxLength" | "disabled">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `Composer`: controlled with `formatting`, uncontrolled with `defaultFormatting`; `onFormattingChange` reports changes.
- `Composer`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.

## Composition

- **Behaviour from:** native HTML, no behaviour library
- **Composes:** `Button`, `DropdownMenu`, `InputGroup`, `Toggle`
- **`asChild`:** `ComposerSubmit`

## Guide

Demo `examples/catalog/src/demos/composer/overview.tsx`:

```tsx
import {
  Composer,
  ComposerCount,
  ComposerFooter,
  ComposerFormatting,
  ComposerSubmit,
  ComposerTextarea,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

/** A textarea, the "Aa" formatting toggle, the count that is always there, and send. */
export default function Overview() {
  return (
    <Field className="w-full max-w-md">
      <FieldLabel htmlFor="composer-overview">Incident note</FieldLabel>
      <Composer maxLength={280}>
        <ComposerTextarea
          id="composer-overview"
          placeholder="What happened, where, and what was done."
        />
        <ComposerFooter>
          <ComposerFormatting />
          <ComposerCount />
          <ComposerSubmit>Post note</ComposerSubmit>
        </ComposerFooter>
      </Composer>
    </Field>
  );
}
```

### Usage

```tsx
import {
  Composer,
  ComposerCount,
  ComposerFooter,
  ComposerFormatting,
  ComposerSubmit,
  ComposerTextarea,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

export function IncidentNote({ onPost }: { onPost: (text: string) => void }) {
  return (
    <Field>
      <FieldLabel htmlFor="incident-note">Incident note</FieldLabel>
      <Composer maxLength={280} onSubmit={onPost}>
        <ComposerTextarea id="incident-note" placeholder="What happened, where, and what was done." />
        <ComposerFooter>
          <ComposerFormatting />
          <ComposerCount />
          <ComposerSubmit>Post note</ComposerSubmit>
        </ComposerFooter>
      </Composer>
    </Field>
  );
}
```

> **Note: The text, the limit and the formatting live on the root**
>
> `value` and `defaultValue`, `maxLength`, `formatting` and `defaultFormatting`, `onSubmit` and
> `disabled` go on `Composer`; the parts read them from there. An uncontrolled composer clears after
> `onSubmit` unless it returns `false`.

### Composition

```text
Composer                     InputGroup, outline: a Textarea's edge, focus, hover and invalid state
├─ ComposerTextarea          grows from 72px to 240px, then scrolls
└─ ComposerFooter            one row under a 1px line; the `composer` container
   ├─ ComposerFormatting     "Aa" toggle and the tools; one menu under 380px
   ├─ ComposerCount          ring and current / max, always visible
   └─ ComposerSubmit         icon and label; the icon alone under 300px
```

A Composer reads as a `Textarea` with its actions inside it: the same 1px edge and faint tint, the
same radius, the same focus (the edge darkens and a ring attaches to it) and the same faint veil on
hover, and an invalid one keeps its destructive edge and 3px ring. The footer is separated from the
text by a 1px line of that edge.

Every part is optional except the textarea. Leave out `ComposerFormatting` for plain text (the
shortcuts go with it), and `ComposerCount` when there is no `maxLength`.

### Examples

#### Formatting

The "Aa" toggle shows or hides five Markdown tools: bold, italic, code, list and link. Each wraps
the selection (or a placeholder) and keeps it selected, and pressed again on the same selection
unwraps it; the list prefixes every selected line. The tools are one tab stop with the arrow keys
between them. A pointer press leaves the writer in the textarea; a tool pressed from the keyboard
keeps focus on the tool. A format goes through the browser's own editing, so ⌘Z or Ctrl+Z undoes
it and nothing typed before it. With `ComposerFormatting` mounted, B, I, E and K with ⌘ on a Mac
(Ctrl elsewhere, where Ctrl+B, E and K stay the Mac text field's own caret keys) format from the
keyboard whether the tools show or not, by the physical key, so any layout works. Start them
shown with `defaultFormatting`, or control them with `formatting` and `onFormattingChange`.

Demo `examples/catalog/src/demos/composer/formatting.tsx`:

```tsx
import {
  Composer,
  ComposerCount,
  ComposerFooter,
  ComposerFormatting,
  ComposerSubmit,
  ComposerTextarea,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

const NOTE = `AMR-07 stopped in aisle A-14 at 03:12 with error **E-LIDAR-04**.
- Remote restart had no effect
- Battery at 64%`;

/** With the toggle pressed, five Markdown tools sit beside it; each formats the selection. */
export default function Formatting() {
  return (
    <Field className="w-full max-w-md">
      <FieldLabel htmlFor="composer-formatting">Incident note</FieldLabel>
      <Composer maxLength={280} defaultValue={NOTE} defaultFormatting>
        <ComposerTextarea id="composer-formatting" />
        <ComposerFooter>
          <ComposerFormatting />
          <ComposerCount />
          <ComposerSubmit>Post note</ComposerSubmit>
        </ComposerFooter>
      </Composer>
    </Field>
  );
}
```

#### The count

The ring and the `current / max` figure are always there, in tabular numbers, so the writer never
has to guess how much room is left. Muted while there is room, they turn warning in the last tenth
of the limit (at most the last 20 characters) and destructive at the limit; the figure says the
same in numbers, so the state is never colour alone. When the limit refuses a key or a paste, the
ring pulses once and the refusal is announced. Under reduced motion it does not pulse.

Demo `examples/catalog/src/demos/composer/count.tsx`:

```tsx
import {
  Composer,
  ComposerCount,
  ComposerFooter,
  ComposerSubmit,
  ComposerTextarea,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

const LIMIT = 120;
const TEXT =
  "Front sensor to be checked before the night shift; the robot stays out of service until then and the wave is reassigned.";

const STATES = [
  { id: "composer-count-room", label: "Plenty of room", length: 40 },
  { id: "composer-count-near", label: "The last stretch", length: 108 },
  { id: "composer-count-limit", label: "At the limit", length: LIMIT },
];

/** The ring and the figure are always there; warning in the last stretch, destructive at the limit. */
export default function Count() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      {STATES.map(({ id, label, length }) => (
        <Field key={id}>
          <FieldLabel htmlFor={id}>{label}</FieldLabel>
          <Composer maxLength={LIMIT} defaultValue={TEXT.padEnd(LIMIT, ".").slice(0, length)}>
            <ComposerTextarea id={id} />
            <ComposerFooter>
              <ComposerCount />
              <ComposerSubmit>Send</ComposerSubmit>
            </ComposerFooter>
          </Composer>
        </Field>
      ))}
    </div>
  );
}
```

#### Narrow

The footer never wraps. It folds by the composer's own width, through a container query, so a
composer in a side panel folds while one in the page does not. Under 380px the toggle and the tools
become one "Formatting" menu; under 300px the send button keeps only its icon, and its label stays
its accessible name.

Demo `examples/catalog/src/demos/composer/narrow.tsx`:

```tsx
import {
  Composer,
  ComposerCount,
  ComposerFooter,
  ComposerFormatting,
  ComposerSubmit,
  ComposerTextarea,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

const WIDTHS = [
  { id: "composer-narrow-340", label: "340px: formatting in a menu", width: 340 },
  { id: "composer-narrow-280", label: "280px: send keeps only its icon", width: 280 },
];

/** The footer folds by the composer's own width, never by the window's, and never wraps. */
export default function Narrow() {
  return (
    <div className="flex w-full flex-col gap-6">
      {WIDTHS.map(({ id, label, width }) => (
        <Field key={id} className="max-w-full" style={{ width }}>
          <FieldLabel htmlFor={id}>{label}</FieldLabel>
          <Composer maxLength={280} defaultValue="Robot back in service at 04:05.">
            <ComposerTextarea id={id} />
            <ComposerFooter>
              <ComposerFormatting />
              <ComposerCount />
              <ComposerSubmit>Post note</ComposerSubmit>
            </ComposerFooter>
          </Composer>
        </Field>
      ))}
    </div>
  );
}
```

#### Invalid

Validation is yours. Return `false` from `onSubmit` to keep the text, put `aria-invalid` and your
error's id in `aria-describedby` on `ComposerTextarea`, and the composer's border turns
destructive. The textarea keeps the count's description beside yours.

Demo `examples/catalog/src/demos/composer/invalid.tsx`:

```tsx
import { useState } from "react";
import {
  Composer,
  ComposerCount,
  ComposerFooter,
  ComposerSubmit,
  ComposerTextarea,
  Field,
  FieldError,
  FieldLabel,
} from "@robomous/ui-core";

const MIN = 20;

/**
 * Validation is the call site's: `onSubmit` returns `false` to keep the text, and the textarea
 * carries `aria-invalid` and `aria-describedby` for the error, beside the count's own description.
 */
export default function Invalid() {
  const [error, setError] = useState<string | null>(null);

  return (
    <Field className="w-full max-w-md" data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor="composer-invalid">Incident note</FieldLabel>
      <Composer
        maxLength={280}
        defaultValue="Stopped."
        onValueChange={() => setError(null)}
        onSubmit={(text) => {
          if (text.trim().length < MIN) {
            setError(`Write at least ${MIN} characters.`);
            return false;
          }
          setError(null);
        }}
      >
        <ComposerTextarea
          id="composer-invalid"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "composer-invalid-error" : undefined}
        />
        <ComposerFooter>
          <ComposerCount />
          <ComposerSubmit>Post note</ComposerSubmit>
        </ComposerFooter>
      </Composer>
      {error ? <FieldError id="composer-invalid-error">{error}</FieldError> : null}
    </Field>
  );
}
```

#### Disabled

`disabled` on `Composer` reaches the textarea, the toggle, the tools, the menu and the send button.

Demo `examples/catalog/src/demos/composer/disabled.tsx`:

```tsx
import {
  Composer,
  ComposerCount,
  ComposerFooter,
  ComposerFormatting,
  ComposerSubmit,
  ComposerTextarea,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

/** `disabled` on the composer reaches the textarea and every control in the footer. */
export default function Disabled() {
  return (
    <Field className="w-full max-w-md" data-disabled>
      <FieldLabel htmlFor="composer-disabled">Incident note</FieldLabel>
      <Composer maxLength={280} defaultValue="The incident is closed." disabled>
        <ComposerTextarea id="composer-disabled" />
        <ComposerFooter>
          <ComposerFormatting />
          <ComposerCount />
          <ComposerSubmit>Post note</ComposerSubmit>
        </ComposerFooter>
      </Composer>
    </Field>
  );
}
```

#### In a thread

A thread of notes under an incident: each post appends a note and the composer clears itself.

Demo `examples/catalog/src/demos/composer/thread.tsx`:

```tsx
import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Composer,
  ComposerCount,
  ComposerFooter,
  ComposerFormatting,
  ComposerSubmit,
  ComposerTextarea,
  Field,
  FieldDescription,
  FieldLabel,
} from "@robomous/ui-core";

/** A thread of notes on an incident: each post appends a note and clears the composer. */
export default function Thread() {
  const [notes, setNotes] = useState<string[]>([
    "AMR-07 stopped in aisle A-14 at 03:12 with error E-LIDAR-04.",
  ]);

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>INC-0931 · AMR-07 stopped in A-14</CardTitle>
        <CardDescription>north-warehouse · night restock · production</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ul className="flex flex-col gap-2 text-xs">
          {notes.map((note, index) => (
            <li key={index} className="rounded-md bg-muted px-3 py-2 whitespace-pre-wrap">
              {note}
            </li>
          ))}
        </ul>
        <Field>
          <FieldLabel htmlFor="composer-thread">Add a note</FieldLabel>
          <Composer
            maxLength={280}
            onSubmit={(text) => {
              if (text.trim() === "") return false;
              setNotes((previous) => [...previous, text]);
            }}
          >
            <ComposerTextarea id="composer-thread" aria-describedby="composer-thread-hint" />
            <ComposerFooter>
              <ComposerFormatting />
              <ComposerCount />
              <ComposerSubmit>Post note</ComposerSubmit>
            </ComposerFooter>
          </Composer>
          <FieldDescription id="composer-thread-hint">
            Notes are sent to #ops-north-warehouse.
          </FieldDescription>
        </Field>
      </CardContent>
    </Card>
  );
}
```

### Guidelines

**Do**

- Name it with a `Field` and a `FieldLabel` whose `htmlFor` is the textarea's `id`.
- Set `maxLength` when the destination has a limit, and keep `ComposerCount` beside it.
- Name the send button for what it does: Post note, Send reply.
- Validate in `onSubmit` and return `false` to keep the text while you show the error.

**Don't**

- Don't put it in a form with its own submit button; use Textarea there.
- Don't add buttons to the footer beyond what fits at 300px; it folds, it does not wrap.
- Don't hide the count near a limit; the writer needs it before the limit stops them.
- Don't rely on the Markdown tools for text that is not rendered as Markdown.

### Accessibility

The textarea is a native `<textarea>` named by your `FieldLabel`, and `ComposerCount` adds a
description ("37 of 280 characters") to the `aria-describedby` you pass. The count speaks in a
polite live region only when it enters the last stretch ("12 characters left"), reaches the limit,
or refuses text ("Limit of 280 characters"), never on every keystroke. The "Aa" toggle is a button
with `aria-pressed`; the tools are a WAI-ARIA toolbar (one tab stop, arrows, Home and End), each
with its name and `aria-keyshortcuts`; the narrow menu is a Radix menu that returns focus to the
textarea when it closes, so the format lands on the selection. Every word is a prop:
`formatLabels`, `label` and `toggleLabel` on `ComposerFormatting`; `countLabel`, `nearLimitLabel`,
`limitLabel` and `refusedLabel` on `ComposerCount`; the label of `ComposerSubmit` is its children.

| Key | Action |
| --- | --- |
| Cmd+B (Mac) / Ctrl+B | Bold, on the selection or a placeholder. Again on the same selection, unwraps it. |
| Cmd+I (Mac) / Ctrl+I | Italic. |
| Cmd+E (Mac) / Ctrl+E | Code. |
| Cmd+K (Mac) / Ctrl+K | Link. |
| Cmd+Z / Ctrl+Z | Undoes the last format, as the browser undoes typing. |
| Tab | From the textarea to the toggle, the toolbar (one stop) and send. |
| ArrowLeft / ArrowRight | Between the tools in the toolbar in reading order, wrapping at the ends. |
| Home / End | To the first or the last tool. |

## Related

- [Textarea](textarea.md): A native multi-line text control that grows with what is typed through `field-sizing-content`, instead of scrolling inside a fixed height.
- [InputGroup](input-group.md): Wraps a control with addons on any of its four edges (icons, text or buttons) in one outlined box, or an opt-in filled piece, with one focus ring.
- [Field](field.md): Gives a control its structure (label, description, error and layout) while the accessible wiring stays with the call site that knows the ids.
- [Toggle](toggle.md): A single pressable button whose state lives in `aria-pressed`, not in a changing label. Two variants, three sizes.
- [DropdownMenu](dropdown-menu.md): A menu of actions opened from a trigger, sized to its items rather than the trigger. Neither the menu nor a submenu plays an exit animation, so the trigger can open the next one on the very next frame.
