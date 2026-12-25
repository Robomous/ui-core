# CodeBlock

> Multi-line source to scan or paste. A filename header with a copy button, line numbers, highlighted, added and removed lines, linkable lines and a language switcher.

```tsx
import { CodeBlock } from "@robomous/ui-core";
import type { CodeBlockVariant } from "@robomous/ui-core";
```

- **Category:** Data display
- **Built on:** native HTML, Radix Select
- **Source:** `src/components/code-block.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader needs to read or copy source longer than one command, such as a config file or a change to code.

## When not to use

For a single command to run, use Snippet. For a key the reader presses, use Kbd.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `CodeBlock` | `code-block` | Multi-line source for the reader to scan or paste: a filename header with a copy button, line numbers, and three ways to point at lines — `highlightLines` for the ones under discussion, `addedLines`/`removedLines` for a change, and `referenceable` to make every line number a link to its line. `variants` turns the header into a language switcher (`switcher="tabs"` for tabs). The removed lines stay in the copy, marked; what lands on the clipboard is the code with the removed lines dropped, so a pasted diff runs. |

Also exported: `CodeBlockVariant`.

## API

### CodeBlock

Accepts everything `Omit<React.ComponentProps<"figure">, "children">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `code` | `string` | `""` | The source to show; with `variants`, each entry carries its own. |
| `language` | `string` | — | Picks the comment syntax for the highlighter: `tsx`, `py`, `bash`, `json`… |
| `filename` | `string` | — | The name shown in the header. Each entry of `variants` can carry its own. |
| `variants` | `CodeBlockVariant[]` | — | One entry per language. An empty list renders the block with no switcher. |
| `switcher` | `"select" \| "tabs"` | `"select"` | `select` puts a picker in the header; `tabs` puts every variant in a row above the block. |
| `showLineNumbers` | `boolean` | `true` | Draws a gutter of line numbers, which `referenceable` and the line props refer to. |
| `highlightLines` | `number[]` | `[]` | 1-based line numbers. Highlight only what is under discussion. |
| `addedLines` | `number[]` | `[]` | 1-based line numbers drawn as added, for a diff. They stay in the copy. |
| `removedLines` | `number[]` | `[]` | 1-based line numbers drawn as removed, for a diff. They are left out of what is copied, so a pasted diff runs. |
| `referenceable` | `boolean` | `false` | Every line number becomes a link to `#<id>-L<n>`; the targeted line highlights. |
| `highlight` | `boolean` | `true` | Colours the code by token. Turn it off for plain text, or when `renderLine` does it. |
| `renderLine` | `(line: string, index: number) => React.ReactNode` | — | Renders a line yourself — for output from a real highlighter. |
| `actions` | `React.ReactNode` | — | Extra controls at the header's trailing edge, ahead of the copy button. |
| `copyLabel` | `string` | `"Copy code"` | The accessible name of the copy button, which holds only an icon. |
| `copiedLabel` | `string` | `"Copied"` | What the polite live region announces after a successful copy. |
| `copyFailedLabel` | `string` | `"Copy failed"` | What the polite live region announces when the copy failed (a rejected write, no clipboard). |
| `languageLabel` | `string` | `"Language"` | The accessible name of the language picker or the tab row of `variants`. |
| `sourceLabel` | `string` | — | The accessible name of the code while it overflows and becomes a scroll region. It defaults to the filename followed by "source", or "Code" without a filename. |
| `lineLabel` | `(line: number) => string` | `(line) => `Line ${line}`` | The accessible name of a line number's link in a `referenceable` block, from the line number. |
| `addedLabel` | `string` | `"Added:"` | The `sr-only` text ahead of an added line, with its punctuation: `Added:`. |
| `removedLabel` | `string` | `"Removed:"` | The `sr-only` text ahead of a removed line, with its punctuation: `Removed:`. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** native HTML, no behaviour library
- **Composes:** `Button`, `Select`

## Guide

Demo `examples/catalog/src/demos/code-block/overview.tsx`:

```tsx
import { CodeBlock } from "@robomous/ui-core";

const code = `const items = ["Item 1", "Item 2", "Item 3"];

// Print each item.
for (const item of items) {
  console.log(item);
}`;

/** A filename header with a copy button and line numbers: the block as most pages use it. */
export default function Overview() {
  return <CodeBlock filename="example.ts" language="ts" code={code} className="w-full max-w-xl" />;
}
```

### Usage

```tsx
import { CodeBlock } from "@robomous/ui-core";

const source = `const stream = await client.detections.stream({ site: "monterrey-dc-2" });`;

export function Example() {
  return <CodeBlock filename="watch-site.ts" language="ts" code={source} />;
}
```

> **Note: The highlighter is small on purpose**
>
> `language` only picks the comment syntax (`#` for `py`, `bash`, `yaml`…, `//` otherwise) for a
> built-in highlighter that colours one line at a time: comments, strings, numbers, keywords, calls
> and JSX tags. A string that spans lines is coloured on its first line only. For exact
> highlighting, set `highlight={false}` and return your own markup from `renderLine`.

### Composition

```text
CodeBlock
```

### Examples

#### Language switcher

Pass `variants` to put a picker in the header, one entry per language. Each variant carries its own
`code`, and optionally its own `language` and `filename`, so the header name changes with the
language. Use it for the same task shown in several SDKs.

Demo `examples/catalog/src/demos/code-block/language-switcher.tsx`:

```tsx
import { CodeBlock } from "@robomous/ui-core";

const variants = [
  {
    label: "TypeScript",
    language: "ts",
    filename: "example.ts",
    code: `const greeting: string = "Hello";
console.log(greeting);`,
  },
  {
    label: "Python",
    language: "py",
    filename: "example.py",
    code: `greeting = "Hello"
print(greeting)`,
  },
  {
    label: "Shell",
    language: "bash",
    filename: "example.sh",
    code: `greeting="Hello"
echo "$greeting"`,
  },
];

/** `variants` puts a language picker in the header; each variant can carry its own filename. */
export default function LanguageSwitcher() {
  return <CodeBlock variants={variants} className="w-full max-w-xl" />;
}
```

#### Tabs

`switcher="tabs"` puts the variants in a row above the block, where every option is visible at once.
Use tabs for two to four short alternatives, like package managers; keep the picker for longer lists.

Demo `examples/catalog/src/demos/code-block/language-tabs.tsx`:

```tsx
import { CodeBlock } from "@robomous/ui-core";

const variants = [
  { label: "pnpm", language: "bash", code: "pnpm add example-package" },
  { label: "npm", language: "bash", code: "npm install example-package" },
  { label: "yarn", language: "bash", code: "yarn add example-package" },
];

/** `switcher="tabs"` lays the variants out as tabs above the block, best for two to four short alternatives. */
export default function LanguageTabs() {
  return <CodeBlock variants={variants} switcher="tabs" className="w-full max-w-xl" />;
}
```

#### Highlighted lines

`highlightLines` takes 1-based line numbers and marks them with a tinted band and an accent edge.
Highlight the lines the surrounding text is explaining, and nothing else.

Demo `examples/catalog/src/demos/code-block/highlighted-lines.tsx`:

```tsx
import { CodeBlock } from "@robomous/ui-core";

const code = `const items = ["Item 1", "Item 2", "Item 3"];

for (const item of items) {
  console.log(item);
}`;

/** `highlightLines` points at the lines the prose is talking about, and only those. */
export default function HighlightedLines() {
  return (
    <CodeBlock
      filename="example.ts"
      language="ts"
      code={code}
      highlightLines={[3, 4]}
      className="w-full max-w-xl"
    />
  );
}
```

#### Added and removed lines

`addedLines` and `removedLines` mark a change with `+` and `-` in the gutter, and a screen reader
hears "Added" or "Removed" before each line. The copy button drops the removed lines, so a pasted
change runs without hand-editing.

Demo `examples/catalog/src/demos/code-block/added-removed.tsx`:

```tsx
import { CodeBlock } from "@robomous/ui-core";

const code = `export default {
  name: "Example",
  size: 10,
  size: 20,
  enabled: true,
};`;

/** `addedLines` and `removedLines` mark a change; the copy drops the removed lines so a paste runs. */
export default function AddedRemoved() {
  return (
    <CodeBlock
      filename="config.ts"
      language="ts"
      code={code}
      removedLines={[3]}
      addedLines={[4]}
      className="w-full max-w-xl"
    />
  );
}
```

#### Referenced lines

With `referenceable`, every line number becomes a link to `#<id>-L<n>`; the targeted line lights up
and the URL can be shared. Give the block a stable `id`, or the generated one changes between
renders. Each row is 24px tall instead of 20px, so every number is a target of at least 24 by 24px
that overlaps no neighbour. Press a number below.

Demo `examples/catalog/src/demos/code-block/referenced-lines.tsx`:

```tsx
import { CodeBlock } from "@robomous/ui-core";

const code = `name: example
version: 1
options:
  verbose: true
  retries: 3
  timeout: 30
  description: An example configuration file`;

/** `referenceable` makes every line number a link; the line it targets lights up. */
export default function ReferencedLines() {
  return (
    <CodeBlock
      id="example-config"
      filename="config.yaml"
      language="yaml"
      code={code}
      referenceable
      className="w-full max-w-xl"
    />
  );
}
```

#### Without a header

Without `filename` (or `variants`, or `actions`) the header goes and the copy button floats in the
corner, which suits a short, anonymous example. `showLineNumbers={false}` with `highlight={false}`
fits plain output, where a gutter and colour would be noise.

Demo `examples/catalog/src/demos/code-block/no-filename.tsx`:

```tsx
import { CodeBlock } from "@robomous/ui-core";

const config = `{
  "name": "example",
  "version": 1
}`;

const output = `Item 1  done
Item 2  pending
Item 3  failed`;

/** Without `filename` the header goes and the copy button floats in the corner; `showLineNumbers={false}` and `highlight={false}` suit plain output. */
export default function NoFilename() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <CodeBlock language="json" code={config} />
      <CodeBlock code={output} highlight={false} showLineNumbers={false} />
    </div>
  );
}
```

#### Header actions

`actions` adds your own controls to the header's trailing edge, ahead of the copy button. Use it
for one extra verb that belongs to the code, like running a query.

Demo `examples/catalog/src/demos/code-block/actions.tsx`:

```tsx
import { Button, CodeBlock } from "@robomous/ui-core";
import { PlayIcon } from "@robomous/ui-core/icons";

const code = `SELECT name, role
FROM users
ORDER BY name;`;

/** `actions` adds controls to the header, ahead of the copy button. */
export default function Actions() {
  return (
    <CodeBlock
      filename="query.sql"
      code={code}
      className="w-full max-w-xl"
      actions={
        <Button variant="ghost" size="sm">
          <PlayIcon data-icon="inline-start" />
          Run
        </Button>
      }
    />
  );
}
```

### Guidelines

**Do**

- Show a `filename` when the code has a destination, like `fleet.config.ts`.
- Highlight only the lines the prose refers to.
- Mark changes with `addedLines` and `removedLines` so the copy stays runnable.
- Use `Snippet` for a single command and `CodeBlock` for anything longer than a command.

**Don't**

- Don't write `// added` comments to mark changes; they break copy and paste.
- Don't highlight every line; a block that is all highlighted reads like none.
- Don't rely on `language` for exact colouring; it only selects the comment syntax.
- Don't use more than four tabs; switch to the picker instead.

### Accessibility

A line wider than the block scrolls with no scrollbar: the edge fades while there is more beyond
it, and a trackpad, a finger or the keyboard scrolls it (a browser without scroll-driven animations
fades the end edge while a line overflows). Keyboard focus drops the fade, so the focused code shows
whole. While a line is wider than the block, the `<pre>` is a scroll region: a `region` named
`<filename> source` (or "Code") and a tab stop, so a keyboard user can scroll the line into view with
the arrow keys. While the code fits it is plain text with no role, name or tab stop, and a block
with `referenceable` never takes a stop of its own, because its line-number links already are tab
stops. The copy button is named "Copy code" and swaps to a check for a moment after copying; a
polite live region says "Copied", or "Copy failed" when the browser refused the write or has no
clipboard. `copiedLabel` and `copyFailedLabel` change those words. The other words the block draws
are props too, for another language: `copyLabel` (the copy button's name), `languageLabel` (the
picker or tab row, "Language"), `sourceLabel` (the scroll region, in place of `<filename> source`
or "Code"), `lineLabel` (a function from a line number to the name of its link, "Line 3") and
`addedLabel` and `removedLabel` (the `sr-only` "Added:" and "Removed:" ahead of a diff line, with
their punctuation). With `switcher="tabs"` the row is
a `tablist`: one tab stop, the arrow keys select as they move (a key held with Alt, Ctrl, Cmd or
Shift is left to the browser), and the code becomes the `tabpanel` labelled by, and controlled only
by, the selected tab; a tab panel is always a tab stop. The labels need not be unique, and an empty
`variants` list renders no switcher. The header is a `figcaption`, the first child of the `figure`;
with tabs, the tab row sits inside it, above the filename.

| Key | Action |
| --- | --- |
| Tab | Moves focus to the language switcher, the copy button and the code itself, which takes a stop only while it scrolls. |
| Arrow keys | Scroll the focused code horizontally or vertically. |
| ArrowLeft / ArrowRight | In the tabs switcher, selects the previous or next language. |
| Home / End | In the tabs switcher, selects the first or last language. |
| Enter / Space | Copies the code from the focused copy button. |

## Related

- [Snippet](snippet.md): A command for the reader to run, its `$` prompt drawn and never copied, with a copy button that confirms.
- [Kbd](kbd.md): A real `<kbd>` for a single keystroke, with `KbdGroup` holding several keys together as one chord.
- [Tabs](tabs.md): Switches between panels that share one region, one visible at a time. Two `TabsList` looks and either orientation.
