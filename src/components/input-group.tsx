"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "cn";
import { CopyIconSwap, useCopy } from "@/lib/clipboard";
import { Button } from "./button.js";
import { Input } from "./input.js";
import { Textarea } from "./textarea.js";

const inputGroupVariants = cva(
  "group/input-group relative flex w-full min-w-0 items-center rounded-md border border-input bg-input/20 transition-colors outline-none in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-data-[align=block-end]:rounded-md has-data-[align=block-start]:rounded-md has-[[data-slot=input-group-control]:focus-visible]:border-ring-soft has-[[data-slot=input-group-control]:focus-visible]:focus-ring-soft has-[[data-slot=input-group-control][readonly]:focus-visible]:ring-0 has-[[data-slot][aria-invalid=true]]:border-destructive has-[[data-slot][aria-invalid=true]]:has-[[data-slot=input-group-control]:focus-visible]:ring-destructive/30 has-[textarea]:rounded-md has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>textarea]:h-auto dark:bg-input/30 has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]:not([data-variant=segment])]:[&>input]:pr-1.5 has-[>[data-align=inline-start]:not([data-variant=segment])]:[&>input]:pl-1.5",
  {
    variants: {
      /**
       * The height of a single-line group: `default` is 28px, like `Input`; `lg` is 32px, like
       * `Button`'s `lg`, and the control fills it. A group with a block addon or a textarea takes
       * its height from its content and ignores this.
       */
      size: {
        default: "h-7",
        lg: "h-8 [&>input]:h-full",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

function InputGroup({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupVariants>) {
  return (
    <div
      data-slot="input-group"
      data-size={size}
      role="group"
      className={cn(inputGroupVariants({ size }), className)}
      {...props}
    />
  );
}

const inputGroupAddonVariants = cva(
  "flex h-auto cursor-text items-center justify-center gap-1 py-2 text-xs/relaxed font-medium text-muted-foreground select-none group-data-disabled/input-group:[&>svg]:opacity-50 **:data-[slot=kbd]:rounded-[calc(var(--radius-sm)-2px)] **:data-[slot=kbd]:bg-muted-foreground/10 **:data-[slot=kbd]:px-1 **:data-[slot=kbd]:text-[0.625rem] [&>svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      /**
       * Where the addon sits: before or after the control on its row (`inline-start`,
       * `inline-end`), or on a row of its own above or below it (`block-start`, `block-end`).
       */
      align: {
        "inline-start": "order-first pl-2 has-[>button]:ml-[-0.275rem] has-[>kbd]:ml-[-0.275rem]",
        "inline-end": "order-last pr-2 has-[>button]:mr-[-0.275rem] has-[>kbd]:mr-[-0.275rem]",
        "block-start":
          "order-first w-full justify-start px-2 pt-2 group-has-[>input]/input-group:pt-2 [.border-b]:pb-2",
        "block-end":
          "order-last w-full justify-start px-2 pb-2 group-has-[>input]/input-group:pb-2 [.border-t]:pt-2",
      },
      /**
       * How the addon relates to the value. `default` sits beside it, in the same field. `segment`
       * is a segment of its own, for a unit, a prefix or a suffix that is not part of the value:
       * a full-height divider, a muted tint and 10px of padding. Use it on inline addons; an icon
       * that belongs to the value (a magnifier) stays `default`.
       */
      variant: {
        default: "",
        segment:
          "self-stretch bg-muted/70 px-2.5 py-0 group-has-[[data-slot][aria-invalid=true]]/input-group:border-destructive/45 has-[>button]:mx-0 has-[>kbd]:mx-0",
      },
    },
    compoundVariants: [
      {
        align: "inline-start",
        variant: "segment",
        class: "rounded-s-[calc(var(--radius-md)-1px)] border-e border-input",
      },
      {
        align: "inline-end",
        variant: "segment",
        class: "rounded-e-[calc(var(--radius-md)-1px)] border-s border-input",
      },
    ],
    defaultVariants: {
      align: "inline-start",
      variant: "default",
    },
  },
);

/** What an addon click leaves alone instead of moving focus to the control. */
const INTERACTIVE = "button, a[href], input, select, textarea, [role=button]";

function InputGroupAddon({
  className,
  align = "inline-start",
  variant = "default",
  onClick,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      data-variant={variant}
      className={cn(inputGroupAddonVariants({ align, variant }), className)}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        // A press on a button, a link or a field inside the addon is that control's own.
        if ((event.target as HTMLElement).closest(INTERACTIVE)) return;
        // The control is an `InputGroupInput` or `InputGroupTextarea`; a bare `<input>`
        // (Command's) has no such slot, so it is the fallback.
        const group = event.currentTarget.parentElement;
        const control =
          group?.querySelector<HTMLElement>("[data-slot=input-group-control]") ??
          group?.querySelector<HTMLElement>("input, textarea");
        control?.focus();
      }}
    />
  );
}

const inputGroupButtonVariants = cva(
  "flex items-center gap-2 rounded-md text-xs/relaxed shadow-none",
  {
    variants: {
      /**
       * The button's own scale, not `Button`'s. `xs` and `sm` are text sizes; `icon-xs` (24px) and
       * `icon-sm` (28px) are square, one step larger than `Button`'s icon sizes so the target stays
       * easy to hit in the group.
       */
      size: {
        xs: "h-5 gap-1 rounded-[calc(var(--radius-sm)-2px)] px-1 [&>svg:not([class*='size-'])]:size-3",
        sm: "gap-1",
        "icon-xs": "size-6 p-0 has-[>svg]:p-0",
        "icon-sm": "size-7 p-0 has-[>svg]:p-0",
      },
    },
    defaultVariants: {
      size: "xs",
    },
  },
);

/**
 * A `Button` sized to sit inside the group. Its `size` is its own scale, not `Button`'s: `xs`
 * and `sm` are text sizes, and `icon-xs` (24px) and `icon-sm` (28px) are square, one step
 * larger than `Button`'s `icon-xs` (20px) and `icon-sm` (24px) so the target stays easy to hit
 * in a 28px-tall group. An icon-only button needs an `aria-label`.
 */
function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size" | "type"> &
  VariantProps<typeof inputGroupButtonVariants> & {
    /** `button` unless asked, so a button inside a form does not submit it. */
    type?: "button" | "submit" | "reset";
  }) {
  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      className={cn(inputGroupButtonVariants({ size }), className)}
      {...props}
    />
  );
}

/**
 * The copy button of a read-only value: `InputGroupButton` with the copy behaviour of `Snippet`.
 * Put it in an `InputGroupAddon` with `align="inline-end"`. It writes `value` to the clipboard,
 * swaps its icon for a check, and says "Copied" (or "Copy failed", when the write was refused or
 * the browser has no async clipboard) in a polite live region. Its accessible name stays
 * `copyLabel` throughout, so the change is announced once, by the region.
 */
function InputGroupCopyButton({
  className,
  size = "icon-xs",
  value,
  onCopy,
  onCopyError,
  copyLabel = "Copy to clipboard",
  copiedLabel = "Copied",
  copyFailedLabel = "Copy failed",
  onClick,
  ...props
}: Omit<
  React.ComponentProps<typeof InputGroupButton>,
  "children" | "aria-label" | "onCopy" | "value"
> & {
  /** The text that lands on the clipboard: the value the input shows. */
  value: string;
  /** Runs with the copied text once the clipboard accepted it, never when the write failed. */
  onCopy?: (text: string) => void;
  /**
   * Runs when the copy did not happen: the write was rejected, or the browser has no async
   * clipboard (an insecure origin). The button stays unchecked and "Copied" is not announced.
   */
  onCopyError?: (error: unknown) => void;
  /** The button's accessible name. Name it by what it copies when a page has several. */
  copyLabel?: string;
  /** What the polite live region announces after a successful copy. */
  copiedLabel?: string;
  /** What the polite live region announces when the copy failed. */
  copyFailedLabel?: string;
}) {
  const copy = useCopy({ onCopy, onCopyError });

  return (
    <>
      <InputGroupButton
        data-slot="input-group-copy-button"
        data-copied={copy.copied || undefined}
        size={size}
        aria-label={copyLabel}
        className={cn("text-muted-foreground data-copied:text-foreground", className)}
        {...props}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) void copy.copy(value);
        }}
      >
        <CopyIconSwap copied={copy.copied} />
      </InputGroupButton>
      <span aria-live="polite" className="sr-only">
        {copy.copied ? copiedLabel : copy.failed ? copyFailedLabel : ""}
      </span>
    </>
  );
}

function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="input-group-text"
      className={cn(
        "flex items-center gap-2 text-xs/relaxed text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

function InputGroupInput({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <Input
      data-slot="input-group-control"
      className={cn(
        "flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent",
        className,
      )}
      {...props}
    />
  );
}

function InputGroupTextarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <Textarea
      data-slot="input-group-control"
      className={cn(
        "flex-1 resize-none rounded-none border-0 bg-transparent py-2 shadow-none ring-0 focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent",
        className,
      )}
      {...props}
    />
  );
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupCopyButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
};
