# Snippet

> A command for the reader to run, its `$` prompt drawn and never copied, with a copy button that confirms.

```tsx
import { Snippet, snippetVariants } from "@robomous/ui-core";
```

- **Category:** Data display
- **Built on:** native HTML
- **Source:** `src/components/snippet.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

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
| `variant` | `"default" \| "inverted" \| "info" \| "success" \| "warning" \| "error"` | `"default"` | — |
| `text` (required) | `string \| string[]` | — | — |
| `"aria-label"` | `string` | — | Names the command for assistive technology while it overflows and takes a tab stop (a `region`). Defaults to "Command", or "Snippet" without the prompt. Pass it to tell several snippets on a page apart; it names the scrolling text, not the container. |
| `"aria-labelledby"` | `string` | — | The id of the element that names the scrolling text. Use it instead of `aria-label`. |
| `prompt` | `boolean` | `true` | The `$` before each line. Turn it off for anything that is not a shell command. |
| `copyText` | `string` | — | What lands on the clipboard, when it differs from what is shown. |
| `copied` | `boolean` | — | Drive the checkmark from outside, for a parent that copies something else. |
| `onCopy` | `(text: string) => void` | — | Runs with the copied text once the clipboard accepted it, never when the write failed. |
| `onCopyError` | `(error: unknown) => void` | — | Runs when the copy did not happen: the write was rejected, or the browser has no async clipboard (an insecure origin). The button stays unchecked and "Copied" is not announced. |
| `copyLabel` | `string` | `"Copy to clipboard"` | The copy button's accessible name. Name it by what it copies when a page has several. |
| `copiedLabel` | `string` | `"Copied"` | What the polite live region announces after a successful copy. |
| `copyFailedLabel` | `string` | `"Copy failed"` | What the polite live region announces when the copy failed. |
| `className` | `string` | — | — |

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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Snippet,
} from "@robomous/ui-core";

const steps = [
  { label: "Install the CLI", command: "pnpm add -g @robomous/cli" },
  { label: "Sign in to your workspace", command: "robomous login" },
  { label: "Register the robot", command: "robomous robots register rb-07 --site monterrey-dc-2" },
];

/** Setup steps as a card: one command per snippet, so each is read, copied and run on its own. */
export default function Overview() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Connect a robot</CardTitle>
        <CardDescription>Run these on the machine that will stream telemetry.</CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="flex flex-col gap-4">
          {steps.map((step, index) => (
            <li key={step.command} className="flex flex-col gap-1.5">
              <span className="text-muted-foreground">
                <span className="tabular-nums">{index + 1}.</span> {step.label}
              </span>
              <Snippet className="w-full" text={step.command} />
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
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

The default is a bordered line on the page surface. `inverted` flips to the foreground colour for
the one command a page is about. `info`, `success`, `warning` and `error` paint the snippet with
that role's surface and ink, for a command with consequences: a dry run, a resume, a mass update, a
deletion. The colour only reinforces; say what the command does in the text around it.

Demo `examples/catalog/src/demos/snippet/variants.tsx`:

```tsx
import { Snippet } from "@robomous/ui-core";

const rows = [
  { variant: "default", text: "robomous models list --site monterrey-dc-2" },
  { variant: "inverted", text: "robomous login" },
  { variant: "info", text: "robomous models deploy detector-v3.2 --dry-run" },
  { variant: "success", text: "robomous fleet resume monterrey-dc-2" },
  { variant: "warning", text: "robomous fleet flash --all --firmware 4.2.1" },
  { variant: "error", text: "robomous datasets delete pallet-detection --force" },
] as const;

/** The default is a bordered line; `inverted` sets one command apart; status variants carry a role's colour for a command with a warning attached. */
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

#### Multi-line

An array of strings is a short block of commands that belong together. Each line gets its own
prompt and the copy button joins them with newlines, so one click pastes the whole sequence. Past
three or four lines, or for anything with logic, switch to a [CodeBlock](/components/code-block).

Demo `examples/catalog/src/demos/snippet/multi-line.tsx`:

```tsx
import { Snippet } from "@robomous/ui-core";

/** An array is a short block of commands that belong together: one prompt per line, copied joined by newlines. */
export default function MultiLine() {
  return (
    <div className="flex w-full max-w-md flex-col gap-1.5">
      <span className="text-muted-foreground">Flash firmware 4.2.1 to rb-07</span>
      <Snippet
        text={[
          "robomous fleet use monterrey-dc-2",
          "robomous fleet flash --firmware 4.2.1 --robot rb-07",
        ]}
        className="w-full"
      />
    </div>
  );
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
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <span className="text-muted-foreground">Inference endpoint</span>
        <Snippet
          className="w-full"
          prompt={false}
          text="https://api.robomous.ai/v1/models/detector-v3.2"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-muted-foreground">Export location</span>
        <Snippet
          className="w-full"
          prompt={false}
          text="s3://vision-exports/pallet-detection/0412/"
        />
      </div>
    </div>
  );
}
```

#### Copy more than is shown

`copyText` replaces what lands on the clipboard. Use it when the readable form and the runnable
form differ, like a long `docker run` with flags, and keep the visible text honest about what the
command does.

Demo `examples/catalog/src/demos/snippet/copy-text.tsx`:

```tsx
import { Snippet } from "@robomous/ui-core";

/** `copyText` puts something other than the visible text on the clipboard, so a long command can read short and still run complete. */
export default function CopyText() {
  return (
    <div className="flex w-full max-w-md flex-col gap-1.5">
      <span className="text-muted-foreground">Start the edge agent</span>
      <Snippet
        className="w-full"
        text="docker run robomous/edge-agent"
        copyText="docker run --rm -e ROBOMOUS_TOKEN -p 8080:8080 robomous/edge-agent:4.2.1"
      />
      <span className="text-xs text-muted-foreground">
        Copying adds the cleanup, token and port flags.
      </span>
    </div>
  );
}
```

#### Copy callback

`onCopy` receives the copied text once the clipboard accepted it, for analytics or a toast. It
does not run when the copy failed. The button already swaps to a check for two seconds, so add a
toast only when the reader's eyes are elsewhere.

Demo `examples/catalog/src/demos/snippet/callback.tsx`:

```tsx
import { Snippet, toast } from "@robomous/ui-core";

/** `onCopy` runs after the copy, for a confirmation the reader cannot miss. */
export default function Callback() {
  return (
    <div className="flex w-full max-w-md flex-col gap-1.5">
      <span className="text-muted-foreground">Pull the reviewed batch</span>
      <Snippet
        className="w-full"
        text="robomous datasets pull pallet-detection --batch 0412"
        onCopy={() => toast.success("Copied pull command")}
      />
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
import { Snippet, toast } from "@robomous/ui-core";

/** `copyLabel` names each button by what it copies; `onCopyError` runs when the clipboard refused, so the reader is told. */
export default function LabelsAndErrors() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Snippet
        className="w-full"
        text="robomous login"
        copyLabel="Copy the login command"
        onCopyError={() => toast.error("Could not copy. Select the command and copy it by hand.")}
      />
      <Snippet
        className="w-full"
        text="robomous fleet status --site monterrey-dc-2"
        copyLabel="Copy the status command"
        onCopyError={() => toast.error("Could not copy. Select the command and copy it by hand.")}
      />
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

const token = "rk_live_4f9c2e71b0d8";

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
      <div className="flex flex-col gap-1.5">
        <span className="text-muted-foreground">API token</span>
        <Snippet className="w-full" prompt={false} text={token} copied={copied} onCopy={flash} />
      </div>
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => {
          void navigator.clipboard?.writeText(`ROBOMOUS_TOKEN=${token}`);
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

### Accessibility

The text is in a `<pre>`, so spacing is preserved and long lines scroll inside the snippet. The
`$` is `aria-hidden`, so it is never read out. The copy button is named "Copy to clipboard" unless
`copyLabel` says otherwise, and a polite live region announces "Copied" after a copy that worked
and "Copy failed" after one that did not.

A command wider than the snippet scrolls inside it. While it does, the text takes a tab stop of its
own, so a keyboard can scroll it (WCAG 2.1.1), and becomes a `region` named "Command" ("Snippet"
without the prompt). Pass `aria-label`, or `aria-labelledby`, to tell several snippets on a page
apart; the name goes on the scrolling text, not on the container around it and the button. A
command that fits is plain text with no stop and no role. The focus ring replaces the edge fade
while the text is focused.

| Key | Action |
| --- | --- |
| Tab | Moves focus to the command while it overflows, then to the copy button. |
| ArrowLeft / ArrowRight | Scrolls a focused, overflowing command sideways. |
| Enter / Space | Copies the command. |

## Related

- [CodeBlock](code-block.md): Multi-line source to scan or paste. A filename header with a copy button, line numbers, highlighted, added and removed lines, linkable lines and a language switcher.
- [Kbd](kbd.md): A real `<kbd>` for a single keystroke, with `KbdGroup` holding several keys together as one chord.
- [InputGroup](input-group.md): Wraps a control with addons on any of its four edges (icons, text or buttons) in a single bordered box with one focus ring.
