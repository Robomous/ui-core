# Snippet

> A command for the reader to run, its `$` prompt drawn and never copied, with a copy button that confirms.

```tsx
import { Snippet, snippetVariants } from "@robomous/ui-core";
```

- **Category:** Data display
- **Built on:** native HTML
- **Source:** `src/components/snippet.tsx`
- **Package:** `@robomous/ui-core@0.7.0`

## When to use

The reader copies one command to run, such as an install line, and the `$` prompt should stay out of the copy.

## When not to use

For a script or anything longer than a command, use CodeBlock. For a keystroke, use Kbd.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Snippet` | `snippet` | A command the reader is meant to run, with its copy button. The `$` prompt is drawn by the component and never copied, so `text` is the bare command; an array is a short multi-line block, copied joined by newlines. |

Also exported: `snippetVariants`.

## API

### Snippet

Accepts everything `Omit<React.ComponentProps<"div">, "children" | "onCopy">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "inverted" \| "info" \| "success" \| "warning" \| "error"` | `"default"` | The snippet's colours. `default` is bordered on the page colour, `inverted` is a soft surface one step toward `muted` in light and in dark (it was the foreground colour as a fill before 0.7), and `info`, `success`, `warning` and `error` use their status roles. |
| `text` (required) | `string \| string[]` | — | The command to show and copy: a string, or an array of lines for a short block. |
| `overflow` | `"scroll" \| "truncate-middle"` | `"scroll"` | What a command wider than the snippet does. `scroll` keeps one line and scrolls it sideways, under an edge fade. `truncate-middle` cuts each line in the middle, so its start and its end both show, and an expand button opens the whole command in place. |
| `"aria-label"` | `string` | — | Names the command for assistive technology while it overflows and takes a tab stop (a `region`). Defaults to "Command", or "Snippet" without the prompt. Pass it to tell several snippets on a page apart; it names the scrolling text, not the container. Only `overflow="scroll"` scrolls, so only it uses this. |
| `"aria-labelledby"` | `string` | — | The id of the element that names the scrolling text. Use it instead of `aria-label`. |
| `prompt` | `boolean` | `true` | The `$` before each line. Turn it off for anything that is not a shell command. |
| `copyText` | `string` | — | What lands on the clipboard, when it differs from what is shown. |
| `copied` | `boolean` | — | Drive the checkmark from outside, for a parent that copies something else. |
| `onCopy` | `(text: string) => void` | — | Runs with the copied text once the clipboard accepted it, never when the write failed. |
| `onCopyError` | `(error: unknown) => void` | — | Runs when the copy did not happen: the write was rejected, or the browser has no async clipboard (an insecure origin). The button stays unchecked and "Copied" is not announced. |
| `copyLabel` | `string` | `"Copy to clipboard"` | The copy button's accessible name. Name it by what it copies when a page has several. |
| `copiedLabel` | `string` | `"Copied"` | What the polite live region announces after a successful copy. |
| `copyFailedLabel` | `string` | `"Copy failed"` | What the polite live region announces when the copy failed. |
| `expandLabel` | `string` | `"Show the full command"` | The expand button's name (`overflow="truncate-middle"`). It does not change when the command opens: `aria-expanded` says which state it is in. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

- `Snippet` `variant`: `default` (default), `inverted`, `info`, `success`, `warning`, `error`

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** native HTML, no behaviour library
- **Composes:** `Button`

## Guide

Demo `examples/catalog/src/demos/snippet/overview.tsx`:

```tsx
import { Snippet } from "@robomous/ui-core";

/** One command per snippet: the `$` prompt is drawn, never copied, and the copy button confirms. */
export default function Overview() {
  return (
    <Snippet
      className="w-full max-w-lg"
      text="pnpm add @robomous/ui-core --save-exact --filter ./packages/app"
    />
  );
}
```

### Usage

```tsx
import { Snippet } from "@robomous/ui-core";

export function InstallStep() {
  return <Snippet text="pnpm add @robomous/ui-core" />;
}
```

> **Warning: Pass the bare command**
>
> The component draws the `$` itself and leaves it out of the copy, so `text="$ robomous login"`
> would show two prompts. Write `text="robomous login"`.

### Composition

```text
Snippet
```

### Examples

#### Variants

The default is a bordered line on the page surface. `inverted` is a soft surface, a step toward
`muted` in light and in dark, for the one command a page is about; it was the foreground colour as
a fill in 0.6, and the value is unchanged. `info`, `success`, `warning` and `error` paint the snippet with
that role's surface and ink, for a command with consequences: a dry run, a deploy, a mass update, a
deletion. The colour only reinforces; say what the command does in the text around it.

Demo `examples/catalog/src/demos/snippet/variants.tsx`:

```tsx
import { Snippet } from "@robomous/ui-core";

const rows = [
  { variant: "default", text: "npm install" },
  { variant: "inverted", text: "npm run build" },
  { variant: "info", text: "npm run build --dry-run" },
  { variant: "success", text: "npm run deploy" },
  { variant: "warning", text: "npm update --latest" },
  { variant: "error", text: "npm uninstall --save @robomous/ui-core" },
] as const;

/** The default is a bordered line; `inverted` sets one command apart; status variants carry a role's colour. */
export default function Variants() {
  return (
    <div className="grid w-full max-w-xl grid-cols-[4.5rem_1fr] items-center gap-x-4 gap-y-3">
      {rows.map(({ variant, text }) => (
        <div key={variant} className="contents">
          <span className="font-mono text-xs text-muted-foreground">{variant}</span>
          <Snippet
            className="w-full"
            variant={variant}
            text={text}
            copyLabel={`Copy the ${variant} command`}
          />
        </div>
      ))}
    </div>
  );
}
```

#### Long commands

A command wider than the snippet scrolls sideways by default, with no scrollbar: its edge fades
while there is more beyond it, and a trackpad, a finger or the keyboard scrolls it (a browser
without scroll-driven animations fades the end edge while the command overflows). Keyboard focus
drops the fade, so the focused command shows whole. `overflow="truncate-middle"` cuts each
line in the middle instead, so the start (the program) and the end (the flags that do the damage)
both show, and an expand button opens the whole command in place. The box grows with a short height
animation, and reduced motion skips it. A command that fits gets no button. Prefer it when the
reader has to check the end of a command before running it; keep the scroll for a command that is
read once, from the start.

Demo `examples/catalog/src/demos/snippet/truncate-middle.tsx`:

```tsx
import { Snippet } from "@robomous/ui-core";

const DEPLOY =
  "robomous deploy --project warehouse-north --env prod --flow pick-route-v3 --robots AMR-01,AMR-02,AMR-03,AMR-04,AMR-07,AMR-11 --zone B-14 --max-speed 1.4 --dry-run=false --confirm";

/** A long command is cut in the middle, so its start and its end both show; the button opens it in place. */
export default function TruncateMiddle() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Snippet overflow="truncate-middle" text={DEPLOY} copyLabel="Copy the deploy command" />
      <Snippet
        overflow="truncate-middle"
        variant="inverted"
        text={[
          "robomous flows pull pick-route-v3 --env staging --out ./flows/pick-route-v3.yaml",
          "robomous deploy --project warehouse-north --env prod --flow pick-route-v3 --confirm",
        ]}
        copyLabel="Copy the deploy sequence"
      />
      <Snippet overflow="truncate-middle" text="robomous login --org warehouse-north" />
    </div>
  );
}
```

#### Multi-line

An array of strings is a short block of commands that belong together. Each line gets its own
prompt and the copy button joins them with newlines, so one click pastes the whole sequence. Past
three or four lines, or for anything with logic, switch to a [CodeBlock](/components/code-block).

Demo `examples/catalog/src/demos/snippet/multi-line.tsx`:

```tsx
import { Snippet } from "@robomous/ui-core";

/** An array is a short block of commands that belong together: one prompt per line, copied joined by newlines. */
export default function MultiLine() {
  return <Snippet className="w-full max-w-md" text={["npm install", "npm run build"]} />;
}
```

#### No prompt

`prompt={false}` removes the `$` for anything that isn't a shell command, such as a URL, a path or
a token, so what is shown is exactly what is copied.

Demo `examples/catalog/src/demos/snippet/no-prompt.tsx`:

```tsx
import { Snippet } from "@robomous/ui-core";

/** `prompt={false}` for what is not a shell command: a URL, an identifier, a token. */
export default function NoPrompt() {
  return <Snippet className="w-full max-w-md" prompt={false} text="https://example.com/api/v1" />;
}
```

#### Copy more than is shown

`copyText` replaces what lands on the clipboard. Use it when the readable form and the runnable
form differ, like a long `docker run` with flags, and keep the visible text honest about what the
command does.

Demo `examples/catalog/src/demos/snippet/copy-text.tsx`:

```tsx
import { Snippet } from "@robomous/ui-core";

/** `copyText` puts something other than the visible text on the clipboard. */
export default function CopyText() {
  return (
    <Snippet
      className="w-full max-w-md"
      text="npm run build"
      copyText="npm run build --silent --production"
    />
  );
}
```

#### Copy callback

`onCopy` receives the copied text once the clipboard accepted it, for analytics or a toast. It
does not run when the copy failed. The button already swaps to a check for two seconds, so add a
toast only when the reader's eyes are elsewhere.

Demo `examples/catalog/src/demos/snippet/callback.tsx`:

```tsx
import { Snippet } from "@robomous/ui-core";
import { useState } from "react";

/** `onCopy` runs after the clipboard accepted the text. */
export default function Callback() {
  const [count, setCount] = useState(0);

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Snippet className="w-full" text="npm install" onCopy={() => setCount((n) => n + 1)} />
      <p className="text-muted-foreground tabular-nums">Copied {count} times</p>
    </div>
  );
}
```

#### Name the button, handle a failed copy

A page with several snippets has several copy buttons, and a screen reader lists them by name, so
give each one a `copyLabel` that says what it copies. `copiedLabel` and `copyFailedLabel` set what
the live region announces, for a page in another language.

The copy can fail: the browser refuses the write, or it has no async clipboard, as on a page served
over plain HTTP. Then the button does not check, the live region says "Copy failed" rather than
"Copied", and `onCopyError` receives the error, so you can tell the reader to copy by hand.

Demo `examples/catalog/src/demos/snippet/labels-and-errors.tsx`:

```tsx
import { Snippet } from "@robomous/ui-core";
import { useState } from "react";

/** `copyLabel` names the button by what it copies; `onCopyError` runs when the clipboard refused. */
export default function LabelsAndErrors() {
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Snippet
        className="w-full"
        text="npm install"
        copyLabel="Copy the install command"
        onCopyError={() => setFailed(true)}
      />
      {failed ? (
        <p className="text-destructive">Could not copy. Select the command and copy it by hand.</p>
      ) : null}
    </div>
  );
}
```

#### Controlled copied state

`copied` drives the checkmark from outside, so a parent that copies something else can borrow it. When
you pass `copied`, you also own the reset: clear it yourself after a moment.

Demo `examples/catalog/src/demos/snippet/controlled.tsx`:

```tsx
import { Button, Snippet } from "@robomous/ui-core";
import { useRef, useState } from "react";

/** `copied` drives the checkmark from outside, so a button that copies something else can borrow it; the parent owns the reset. */
export default function Controlled() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function flash() {
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Snippet
        className="w-full"
        prompt={false}
        text="example-token"
        copied={copied}
        onCopy={flash}
      />
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => {
          void navigator.clipboard?.writeText("TOKEN=example-token");
          flash();
        }}
      >
        Copy as .env line
      </Button>
    </div>
  );
}
```

### Guidelines

**Do**

- Show one command per snippet, with a line of text above saying what it does.
- Write the bare command in `text` and let the component draw the `$`.
- Set `prompt={false}` for URLs, paths and tokens.
- Keep `error` for commands that delete or overwrite data.

**Don't**

- Don't put a long script in a `Snippet`; use a `CodeBlock`.
- Don't include the `$` in `text`; it would appear twice.
- Don't use `copyText` to copy something the reader can't see on screen.
- Don't rely on the variant colour alone to warn about a destructive command.
- Don't cut a command in the middle when the reader must read it from the start; let it scroll.

### Accessibility

The text is in a `<pre>`, so spacing is preserved and long lines scroll inside the snippet (or are cut in the middle, with `overflow="truncate-middle"`). The
`$` is `aria-hidden`, so it is never read out. The copy button is named "Copy to clipboard" unless
`copyLabel` says otherwise, and a polite live region announces "Copied" after a copy that worked
and "Copy failed" after one that did not.

A command wider than the snippet scrolls inside it. While it does, the text takes a tab stop of its
own, so a keyboard can scroll it (WCAG 2.1.1), and becomes a `region` named "Command" ("Snippet"
without the prompt). Pass `aria-label`, or `aria-labelledby`, to tell several snippets on a page
apart; the name goes on the scrolling text, not on the container around it and the button. A
command that fits is plain text with no stop and no role. The focus ring replaces the edge fade
while the text is focused.

With `overflow="truncate-middle"` nothing scrolls, so the text takes no tab stop. The whole command
stays in the page, so a screen reader reads all of it and a selection copies all of it, cut or not.
The expand button keeps one name, "Show the full command" (`expandLabel`), and `aria-expanded`
carries whether it is open, as in the APG disclosure pattern. It has `aria-controls` for the text it
opens and exists only while a line is cut, except that it stays while it has focus, so collapsing a
command the container now holds whole does not drop focus to the page. The copy button and its "Copied" and "Copy failed" announcements work the same
in both modes.

| Key | Action |
| --- | --- |
| Tab | Moves focus to the command while it overflows, then to the copy button. |
| ArrowLeft / ArrowRight | Scrolls a focused, overflowing command sideways. |
| Enter / Space | Copies the command, or expands and collapses it on the expand button. |

## Related

- [CodeBlock](code-block.md): Multi-line source to scan or paste. A filename header with a copy button, line numbers, highlighted, added and removed lines, linkable lines and a language switcher.
- [Kbd](kbd.md): A real `<kbd>` for a single keystroke, with `KbdGroup` holding several keys together as one chord.
- [InputGroup](input-group.md): Wraps a control with addons on any of its four edges (icons, text or buttons) in one outlined box, or an opt-in filled piece, with one focus ring.
