"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "cn";
import { useKeyboardScrollStop } from "@/hooks/use-keyboard-scroll-stop";
import { CopyIconSwap, useCopy } from "@/lib/clipboard";
import { Button } from "./button.js";

const snippetVariants = cva(
  "flex w-fit max-w-full min-w-64 items-center gap-2 rounded-md border py-1 pr-1 pl-3 font-mono text-xs/5",
  {
    variants: {
      /**
       * The snippet's colours. `default` is bordered, `inverted` swaps foreground and background,
       * and `info`, `success`, `warning` and `error` use their status roles.
       */
      variant: {
        default: "border-border bg-background text-foreground",
        inverted: "border-transparent bg-foreground text-background",
        info: "border-transparent bg-info-surface text-info",
        success: "border-transparent bg-success-surface text-success",
        warning: "border-transparent bg-warning-surface text-warning",
        error: "border-transparent bg-destructive/10 text-destructive dark:bg-destructive/20",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

/**
 * A command the reader is meant to run, with its copy button. The `$` prompt
 * is drawn by the component and never copied, so `text` is the bare command;
 * an array is a short multi-line block, copied joined by newlines.
 */
function Snippet({
  className,
  variant = "default",
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  text,
  prompt = true,
  copyText,
  copied,
  onCopy,
  onCopyError,
  copyLabel = "Copy to clipboard",
  copiedLabel = "Copied",
  copyFailedLabel = "Copy failed",
  ...props
}: Omit<React.ComponentProps<"div">, "children" | "onCopy"> &
  VariantProps<typeof snippetVariants> & {
    /** The command to show and copy: a string, or an array of lines for a short block. */
    text: string | string[];
    /**
     * Names the command for assistive technology while it overflows and takes a tab stop (a
     * `region`). Defaults to "Command", or "Snippet" without the prompt. Pass it to tell several
     * snippets on a page apart; it names the scrolling text, not the container.
     */
    "aria-label"?: string;
    /** The id of the element that names the scrolling text. Use it instead of `aria-label`. */
    "aria-labelledby"?: string;
    /** The `$` before each line. Turn it off for anything that is not a shell command. */
    prompt?: boolean;
    /** What lands on the clipboard, when it differs from what is shown. */
    copyText?: string;
    /** Drive the checkmark from outside, for a parent that copies something else. */
    copied?: boolean;
    /** Runs with the copied text once the clipboard accepted it, never when the write failed. */
    onCopy?: (text: string) => void;
    /**
     * Runs when the copy did not happen: the write was rejected, or the browser has no async
     * clipboard (an insecure origin). The button stays unchecked and "Copied" is not announced.
     */
    onCopyError?: (error: unknown) => void;
    /** The copy button's accessible name. Name it by what it copies when a page has several. */
    copyLabel?: string;
    /** What the polite live region announces after a successful copy. */
    copiedLabel?: string;
    /** What the polite live region announces when the copy failed. */
    copyFailedLabel?: string;
  }) {
  const lines = Array.isArray(text) ? text : [text];
  const copy = useCopy({ copied, onCopy, onCopyError });
  const preRef = React.useRef<HTMLPreElement>(null);
  const needsStop = useKeyboardScrollStop(preRef);

  return (
    <div
      data-slot="snippet"
      data-variant={variant}
      className={cn(snippetVariants({ variant }), className)}
      {...props}
    >
      <pre
        ref={preRef}
        // Only text that overflows is a scroll region: it takes a name and a tab stop together,
        // and while it fits it is plain text, since a name on a generic element is not allowed.
        role={needsStop ? "region" : undefined}
        aria-label={
          needsStop && !ariaLabelledby ? (ariaLabel ?? (prompt ? "Command" : "Snippet")) : undefined
        }
        aria-labelledby={needsStop ? ariaLabelledby : undefined}
        tabIndex={needsStop ? 0 : undefined}
        // Stated inline so the overflow the hook reads does not depend on the stylesheet.
        style={{ overflowX: "auto" }}
        className="min-w-0 flex-1 rounded-sm py-1 supports-[animation-timeline:scroll()]:scroll-fade-x font-[inherit] whitespace-pre outline-none focus-visible:mask-none focus-visible:focus-ring"
      >
        {lines.map((line, index) => (
          <div key={index}>
            {prompt && (
              <span aria-hidden className="opacity-60 select-none">
                ${" "}
              </span>
            )}
            {line}
          </div>
        ))}
      </pre>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={copyLabel}
        data-copied={copy.copied || undefined}
        className="shrink-0 self-center text-inherit opacity-70 hover:bg-current/10 hover:text-inherit hover:opacity-100 data-copied:opacity-100"
        onClick={() => copy.copy(copyText ?? lines.join("\n"))}
      >
        <CopyIconSwap copied={copy.copied} />
      </Button>
      <span aria-live="polite" className="sr-only">
        {copy.copied ? copiedLabel : copy.failed ? copyFailedLabel : ""}
      </span>
    </div>
  );
}

export { Snippet, snippetVariants };
