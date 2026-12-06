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
| `code` | `string` | `""` | — |
| `language` | `string` | — | Picks the comment syntax for the highlighter: `tsx`, `py`, `bash`, `json`… |
| `filename` | `string` | — | — |
| `variants` | `CodeBlockVariant[]` | — | One entry per language. An empty list renders the block with no switcher. |
| `switcher` | `"select" \| "tabs"` | `"select"` | `select` puts a picker in the header; `tabs` puts every variant in a row above the block. |
| `showLineNumbers` | `boolean` | `true` | — |
| `highlightLines` | `number[]` | `[]` | 1-based line numbers. Highlight only what is under discussion. |
| `addedLines` | `number[]` | `[]` | — |
| `removedLines` | `number[]` | `[]` | — |
| `referenceable` | `boolean` | `false` | Every line number becomes a link to `#<id>-L<n>`; the targeted line highlights. |
| `highlight` | `boolean` | `true` | — |
| `renderLine` | `(line: string, index: number) => React.ReactNode` | — | Renders a line yourself — for output from a real highlighter. |
| `actions` | `React.ReactNode` | — | Extra controls at the header's trailing edge, ahead of the copy button. |
| `copiedLabel` | `string` | `"Copied"` | What the polite live region announces after a successful copy. |
| `copyFailedLabel` | `string` | `"Copy failed"` | What the polite live region announces when the copy failed (a rejected write, no clipboard). |
| `className` | `string` | — | — |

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

const code = `from robomous import Models, Datasets

# Fine-tune the detector on the latest reviewed batch.
dataset = Datasets.open("pallet-detection")
run = Models.train(
    "detector-v3.2",
    dataset=dataset.batches.latest(status="approved"),
    epochs=60,
    gpu="a10g",
)

print(run.id, run.state)`;

/** A filename header with a copy button and line numbers: the block as most pages use it. */
export default function Overview() {
  return <CodeBlock filename="finetune.py" language="py" code={code} className="w-full max-w-xl" />;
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
    label: "Python",
    language: "py",
    filename: "deploy.py",
    code: `from robomous import Models

endpoint = Models.deploy("detector-v3.2", gpu="a10g", replicas=2)
print(endpoint.url)`,
  },
  {
    label: "TypeScript",
    language: "ts",
    filename: "deploy.ts",
    code: `import { models } from "@robomous/sdk";

const endpoint = await models.deploy("detector-v3.2", { gpu: "a10g", replicas: 2 });
console.log(endpoint.url);`,
  },
  {
    label: "cURL",
    language: "bash",
    filename: "deploy.sh",
    code: `curl -X POST https://api.robomous.ai/v1/models/detector-v3.2/deploy \\
  -H "Authorization: Bearer $ROBOMOUS_TOKEN" \\
  -d '{"gpu": "a10g", "replicas": 2}'`,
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
  { label: "pnpm", language: "bash", code: "pnpm add @robomous/sdk @robomous/ui-core" },
  { label: "npm", language: "bash", code: "npm install @robomous/sdk @robomous/ui-core" },
  { label: "yarn", language: "bash", code: "yarn add @robomous/sdk @robomous/ui-core" },
];

/** `switcher="tabs"` lays the variants out as tabs above the block, best for two to four short alternatives like package managers. */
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

const code = `from robomous import VisionSet

dataset = VisionSet.open("pallet-detection")
batch = dataset.batches.get("0412")

for frame in batch.frames(status="needs_review"):
    frame.assign(reviewer="maria.lopez")`;

/** `highlightLines` points at the lines the prose is talking about, and only those. */
export default function HighlightedLines() {
  return (
    <CodeBlock
      filename="assign_review.py"
      language="py"
      code={code}
      highlightLines={[6, 7]}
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

const code = `export default defineFleet({
  site: "monterrey-dc-2",
  maxSpeed: 1.2,
  maxSpeed: 0.8,
  lowBattery: 0.15,
  lowBattery: 0.2,
  telemetry: { interval: "5s" },
});`;

/** `addedLines` and `removedLines` mark a change; the copy drops the removed lines so a paste runs. */
export default function AddedRemoved() {
  return (
    <CodeBlock
      filename="fleet.config.ts"
      language="ts"
      code={code}
      removedLines={[3, 5]}
      addedLines={[4, 6]}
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

const code = `epochs: 120
batch_size: 32
learning_rate: 0.0004
augment:
  mosaic: true
  hsv: [0.015, 0.7, 0.4]
early_stop:
  metric: map50
  patience: 12`;

/** `referenceable` makes every line number a link; the line it targets lights up. */
export default function ReferencedLines() {
  return (
    <CodeBlock
      id="train-config"
      filename="detector-v3.2/train.yaml"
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
  "robot": "rb-07",
  "mission": "restock-aisle-14",
  "waypoints": 6,
  "returnToDockAt": 0.2
}`;

const output = `rb-07  Atlas    docked      battery 82%
rb-12  Kestrel  on-mission  battery 47%
rb-19  Orca     charging    battery 19%`;

/** Without `filename` the header goes and the copy button floats in the corner; `showLineNumbers={false}` and `highlight={false}` suit plain output. */
export default function NoFilename() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="text-xs text-muted-foreground">Anonymous example</span>
        <CodeBlock language="json" code={config} />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-xs text-muted-foreground">Plain output</span>
        <CodeBlock code={output} highlight={false} showLineNumbers={false} />
      </div>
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

const code = `SELECT camera, count(*) AS detections
FROM detections
WHERE site = 'monterrey-dc-2' AND ts > now() - interval '1 hour'
GROUP BY camera
ORDER BY detections DESC;`;

/** `actions` adds controls to the header, ahead of the copy button. */
export default function Actions() {
  return (
    <CodeBlock
      filename="busiest-cameras.sql"
      code={code}
      className="w-full max-w-xl"
      actions={
        <Button variant="ghost" size="sm">
          <PlayIcon data-icon="inline-start" />
          Run query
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

While a line is wider than the block, the `<pre>` is a scroll region: a `region` named
`<filename> source` (or "Code") and a tab stop, so a keyboard user can scroll the line into view with
the arrow keys. While the code fits it is plain text with no role, name or tab stop, and a block
with `referenceable` never takes a stop of its own, because its line-number links already are tab
stops. The copy button is named "Copy code" and swaps to a check for a moment after copying; a
polite live region says "Copied", or "Copy failed" when the browser refused the write or has no
clipboard. `copiedLabel` and `copyFailedLabel` change those words. With `switcher="tabs"` the row is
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
