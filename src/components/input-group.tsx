"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "cn";
import { CopyIconSwap, useCopy } from "@/lib/clipboard";
import { Button } from "./button.js";
import { Input } from "./input.js";
import { Textarea } from "./textarea.js";

/**
 * The filled compound field (#264), which a `ButtonGroup` holding an `Input` shares: a `muted`
 * fill with no border and a 2px inset, so what sits inside reads as pills with no seam between
 * them. Hover deepens the fill. Focus, invalid and disabled belong to the whole piece, never to
 * the control alone. `rounded-lg` is the pills' `rounded-md` plus the inset, so the corners stay
 * concentric.
 */
const inputGroupVariants = cva(
  "group/input-group relative flex w-full min-w-0 items-stretch gap-0.5 rounded-lg bg-muted p-0.5 transition-colors outline-none hover:not-has-[[data-slot][aria-invalid=true]]:not-has-[>input:disabled]:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_4%)] in-data-[slot=combobox-content]:focus-within:ring-0 has-[[data-slot=input-group-control]:focus-visible]:focus-ring-soft has-[[data-slot=input-group-control][readonly]:focus-visible]:focus-edge-soft has-[[data-slot][aria-invalid=true]]:bg-destructive/8 has-[[data-slot][aria-invalid=true]]:has-[[data-slot=input-group-control]:focus-visible]:ring-destructive/30 has-[>input:disabled]:bg-muted/50 has-[>textarea:disabled]:bg-muted/50 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>textarea]:h-auto dark:has-[[data-slot][aria-invalid=true]]:bg-destructive/15 [&>input]:h-auto has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]:not([data-variant=segment])]:[&>input]:pr-1.5 has-[>[data-align=inline-start]:not([data-variant=segment])]:[&>input]:pl-1.5",
  {
    variants: {
      /**
       * The height of a single-line group: `default` is 28px, like `Input`; `lg` is 32px, like
       * `Button`'s `lg`. The control and the pills fill what the 2px inset leaves. A group with a
       * block addon or a textarea takes its height from its content and ignores this.
       */
      size: {
        default: "h-7",
        lg: "h-8",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

/** What a click leaves alone instead of moving focus to the control. */
const INTERACTIVE = "button, a[href], input, select, textarea, [role=button]";

/** Focuses the group's control: an `InputGroupInput` or `InputGroupTextarea`, else a bare one. */
function focusControl(group: Element | null) {
  // A bare `<input>` (Command's) has no such slot, so it is the fallback.
  const control =
    group?.querySelector<HTMLElement>("[data-slot=input-group-control]") ??
    group?.querySelector<HTMLElement>("input, textarea");
  control?.focus();
}

/**
 * The filled field that holds a control and its addons. A click on the fill around the pieces
 * focuses the control, after the caller's own `onClick`; `event.preventDefault()` there keeps
 * focus where it is.
 */
function InputGroup({
  className,
  size = "default",
  onClick,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupVariants>) {
  return (
    <div
      data-slot="input-group"
      data-size={size}
      role="group"
      className={cn(inputGroupVariants({ size }), className)}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        // A press on the fill itself, around the pieces, means the field.
        if (event.defaultPrevented || event.target !== event.currentTarget) return;
        focusControl(event.currentTarget);
      }}
    />
  );
}

/**
 * An inset pill: a raised surface inside the fill, for a prefix, a suffix or an action. Dark mode
 * lifts it above the fill rather than sinking it below.
 */
const INSET_PILL =
  "rounded-md bg-background text-foreground shadow-xs ring-1 ring-foreground/5 dark:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_10%)]";

const inputGroupAddonVariants = cva(
  "flex h-auto cursor-text items-center justify-center gap-1 py-2 text-xs/relaxed font-medium text-muted-foreground select-none group-data-disabled/input-group:[&>svg]:opacity-50 **:data-[slot=kbd]:rounded-[calc(var(--radius-sm)-2px)] **:data-[slot=kbd]:bg-muted-foreground/10 **:data-[slot=kbd]:px-1 **:data-[slot=kbd]:text-[0.625rem] [&>svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      /**
       * Where the addon sits: before or after the control on its row (`inline-start`,
       * `inline-end`), or on a row of its own above or below it (`block-start`, `block-end`).
       */
      align: {
        "inline-start":
          "order-first py-0 pl-2 has-[>button]:pl-0 has-[>kbd]:ml-[-0.275rem] *:data-[slot=button]:h-auto *:data-[slot=button]:self-stretch",
        "inline-end":
          "order-last py-0 pr-2 has-[>button]:pr-0 has-[>kbd]:mr-[-0.275rem] *:data-[slot=button]:h-auto *:data-[slot=button]:self-stretch",
        "block-start":
          "order-first w-full justify-start px-2 pt-2 group-has-[>input]/input-group:pt-2 [.border-b]:pb-2",
        "block-end":
          "order-last w-full justify-start px-2 pb-2 group-has-[>input]/input-group:pb-2 [.border-t]:pt-2",
      },
      /**
       * How the addon relates to the value. `default` sits on the fill beside it, in the same
       * field: an icon, a key hint, a counter. `segment` is a piece of its own, for a unit, a prefix
       * or a suffix that is not part of the value: an inset pill, raised off the fill, with 10px of
       * padding. Use it on inline addons; an icon that belongs to the value (a magnifier) stays
       * `default`. A button inside a segment is the pill itself.
       */
      variant: {
        default: "",
        segment: `${INSET_PILL} self-stretch px-2.5 py-0 **:data-[slot=input-group-text]:text-foreground has-[>button]:bg-transparent has-[>button]:px-0 has-[>button]:shadow-none has-[>button]:ring-0 has-[>kbd]:mx-0 dark:has-[>button]:bg-transparent`,
      },
    },
    defaultVariants: {
      align: "inline-start",
      variant: "default",
    },
  },
);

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
        focusControl(event.currentTarget.parentElement);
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
 * The `ghost` button as an inset pill: `INSET_PILL`, its background painted under the border
 * (where focus draws its soft border), and a hover that steps toward the fill without reaching it.
 */
const GHOST_PILL = `${INSET_PILL} bg-clip-border hover:bg-[color-mix(in_oklab,var(--background),var(--muted)_60%)] aria-expanded:bg-[color-mix(in_oklab,var(--background),var(--muted)_60%)] dark:hover:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_16%)] dark:aria-expanded:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_16%)]`;

/**
 * A `Button` sized to sit inside the group. Its `size` is its own scale, not `Button`'s: `xs`
 * and `sm` are text sizes, and `icon-xs` (24px) and `icon-sm` (28px) are square, one step
 * larger than `Button`'s `icon-xs` (20px) and `icon-sm` (24px) so the target stays easy to hit
 * in a 28px-tall group. In an inline addon it takes the full height inside the fill. The default
 * `ghost` is an inset pill, raised off the fill like a `segment`; another `variant` keeps its own
 * surface. An icon-only button needs an `aria-label`.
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
  const pill = variant === "ghost";
  const text = size === "xs" || size === "sm";
  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      className={cn(
        inputGroupButtonVariants({ size }),
        pill && GHOST_PILL,
        pill && text && "px-2",
        className,
      )}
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
