"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Slot } from "radix-ui";

import { Separator } from "@/components/separator";

/**
 * A group that holds an `Input` is the filled compound field, the same piece as `InputGroup`
 * (#264): a `muted` fill held by a 1px `--input` inset line, with no border and a 2px inset. The
 * input inside paints no border, fill or ring of its own; `outline` and `ghost` buttons become inset pills, a step shorter so the group
 * keeps its height; focus, invalid and disabled belong to the whole group. Every rule is behind
 * `has-[>[data-slot=input]]`, so a group of buttons alone is untouched.
 */
const FILLED = [
  // The fill with its 1px line, its hover (the field veil), and the states of the whole piece.
  "has-[>[data-slot=input]]:gap-0.5 has-[>[data-slot=input]]:rounded-lg has-[>[data-slot=input]]:bg-muted has-[>[data-slot=input]]:p-0.5 has-[>[data-slot=input]]:inset-ring-1 has-[>[data-slot=input]]:inset-ring-input has-[>[data-slot=input]]:transition-colors",
  "hover:has-[>[data-slot=input]:not([aria-invalid=true]):not(:disabled)]:not-has-[:focus-visible]:field-hover",
  // Focus: the field ring and the 1px line, on the whole piece. Read-only draws the line alone.
  "has-[>[data-slot=input]:focus-visible]:focus-ring-field has-[>[data-slot=input]:focus-visible]:focus-line-soft has-[>[data-slot=input][readonly]:focus-visible]:ring-0",
  // Invalid: the line and, on focus, the ring turn destructive (`/50` of the line in dark, as `Input`).
  "has-[>[data-slot=input][aria-invalid=true]]:inset-ring-destructive has-[>[data-slot=input][aria-invalid=true]:focus-visible]:inset-ring-destructive has-[>[data-slot=input][aria-invalid=true]:focus-visible]:ring-3 has-[>[data-slot=input][aria-invalid=true]:focus-visible]:ring-destructive/30 dark:has-[>[data-slot=input][aria-invalid=true]]:inset-ring-destructive/50 dark:has-[>[data-slot=input][aria-invalid=true]:focus-visible]:inset-ring-destructive/50",
  "has-[>[data-slot=input]:disabled]:bg-muted/50 has-[>[data-slot=input]:disabled]:inset-ring-input/50",
  // The input: transparent, with no border and no ring; it stretches to the tallest piece.
  "[&>[data-slot=input]]:h-auto [&>[data-slot=input]]:bg-none! [&>[data-slot=input]]:min-h-6 [&>[data-slot=input]]:border-0 [&>[data-slot=input]]:bg-transparent [&>[data-slot=input]]:shadow-none [&>[data-slot=input]]:ring-0 [&>[data-slot=input]:focus-visible]:ring-0 dark:[&>[data-slot=input]]:bg-transparent",
  // `outline` and `ghost` buttons: inset pills, which keep their own focus ring.
  "has-[>[data-slot=input]]:[&>[data-slot=button]:is([data-variant=outline],[data-variant=ghost])]:bg-background has-[>[data-slot=input]]:[&>[data-slot=button]:is([data-variant=outline],[data-variant=ghost])]:bg-clip-border has-[>[data-slot=input]]:[&>[data-slot=button]:is([data-variant=outline],[data-variant=ghost])]:text-foreground has-[>[data-slot=input]]:[&>[data-slot=button]:is([data-variant=outline],[data-variant=ghost])]:shadow-xs has-[>[data-slot=input]]:[&>[data-slot=button]:is([data-variant=outline],[data-variant=ghost])]:ring-1 has-[>[data-slot=input]]:[&>[data-slot=button]:is([data-variant=outline],[data-variant=ghost])]:ring-foreground/5",
  "has-[>[data-slot=input]]:[&>[data-slot=button]:is([data-variant=outline],[data-variant=ghost]):not(:focus-visible)]:border-transparent has-[>[data-slot=input]]:[&>[data-slot=button]:is([data-variant=outline],[data-variant=ghost]):focus-visible]:focus-ring-soft",
  "has-[>[data-slot=input]]:[&>[data-slot=button]:is([data-variant=outline],[data-variant=ghost]):hover]:bg-[color-mix(in_oklab,var(--background),var(--muted)_60%)] dark:has-[>[data-slot=input]]:[&>[data-slot=button]:is([data-variant=outline],[data-variant=ghost])]:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_10%)] dark:has-[>[data-slot=input]]:[&>[data-slot=button]:is([data-variant=outline],[data-variant=ghost]):hover]:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_16%)]",
  // Every button a step shorter, so the 2px inset keeps the group at the height it had.
  "has-[>[data-slot=input]]:[&>[data-slot=button][data-size=default]]:h-6 has-[>[data-slot=input]]:[&>[data-slot=button][data-size=sm]]:h-5 has-[>[data-slot=input]]:[&>[data-slot=button][data-size=lg]]:h-7 has-[>[data-slot=input]]:[&>[data-slot=button][data-size=icon]]:size-6 has-[>[data-slot=input]]:[&>[data-slot=button][data-size=icon-sm]]:size-5 has-[>[data-slot=input]]:[&>[data-slot=button][data-size=icon-lg]]:size-7",
].join(" ");

const buttonGroupVariants = cva(
  `group/button-group flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10 has-[>[data-slot=button-group]]:gap-2 has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-r-md [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1 ${FILLED}`,
  {
    variants: {
      /**
       * Whether the buttons sit in a row (`horizontal`) or a column (`vertical`); the shared border
       * and the corners follow. A group that holds an `Input` is filled instead, and its pieces
       * keep their own corners.
       */
      orientation: {
        horizontal:
          "not-has-[>[data-slot=input]]:[&>*:not(:first-child)]:rounded-l-none not-has-[>[data-slot=input]]:[&>*:not(:first-child)]:border-l-0 not-has-[>[data-slot=input]]:[&>*:not(:last-child)]:rounded-r-none not-has-[>[data-slot=input]]:[&>[data-slot]:not(:has(~[data-slot]))]:rounded-r-md!",
        vertical:
          "flex-col not-has-[>[data-slot=input]]:[&>*:not(:first-child)]:rounded-t-none not-has-[>[data-slot=input]]:[&>*:not(:first-child)]:border-t-0 not-has-[>[data-slot=input]]:[&>*:not(:last-child)]:rounded-b-none not-has-[>[data-slot=input]]:[&>[data-slot]:not(:has(~[data-slot]))]:rounded-b-md!",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  },
);

/** What a click leaves alone instead of moving focus to the group's input. */
const INTERACTIVE = "button, a[href], input, select, textarea, label, [role=button]";

/**
 * Buttons, text and an input welded into one control. Holding an `Input`, it is the filled
 * compound field: a click on the fill or on a plain `ButtonGroupText` focuses the input, after the
 * caller's own `onClick`; `event.preventDefault()` there keeps focus where it is.
 */
function ButtonGroup({
  className,
  orientation = "horizontal",
  onClick,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        const group = event.currentTarget;
        const target = event.target as Element;
        // A press on the fill, or on a `ButtonGroupText` that is plain text, means the field. A
        // label already moves focus to its control; a button or a link is its own.
        const text = target.closest("[data-slot=button-group-text]");
        const onFill = target === group;
        const onText = text?.parentElement === group && !target.closest(INTERACTIVE);
        if (!onFill && !onText) return;
        const input = Array.from(group.children).find(
          (child): child is HTMLInputElement => child.getAttribute("data-slot") === "input",
        );
        input?.focus();
      }}
    />
  );
}

/** Text that takes a segment's place: a count, a protocol, a unit. Beside an `Input`, an inset pill. */
function ButtonGroupText({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & {
  /**
   * Renders the child element in place of the `<div>`, merging the part's props onto it, so it can
   * be a link or any other element.
   */
  asChild?: boolean;
}) {
  const Comp = asChild ? Slot.Root : "div";

  return (
    <Comp
      data-slot="button-group-text"
      className={cn(
        "flex items-center gap-2 rounded-md border bg-muted px-2.5 text-xs/relaxed font-medium group-has-[>[data-slot=input]]/button-group:cursor-text group-has-[>[data-slot=input]]/button-group:border-0 group-has-[>[data-slot=input]]/button-group:bg-background group-has-[>[data-slot=input]]/button-group:shadow-xs group-has-[>[data-slot=input]]/button-group:ring-1 group-has-[>[data-slot=input]]/button-group:ring-foreground/5 group-has-[>[data-slot=input]]/button-group:select-none dark:group-has-[>[data-slot=input]]/button-group:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_10%)] [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={cn(
        "relative self-stretch bg-input data-horizontal:mx-px data-horizontal:w-auto data-vertical:my-px data-vertical:h-auto",
        className,
      )}
      {...props}
    />
  );
}

export { ButtonGroup, ButtonGroupSeparator, ButtonGroupText, buttonGroupVariants };
