"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Slot } from "radix-ui";

import { Separator } from "@/components/separator";

/**
 * A group that holds an `Input` is one outlined field (#278, "Contorno"), the surface `Input` and
 * `InputGroup` share: a 1px `--input` border, the faint `input` tint (`/30` in dark), a control's
 * corner (`rounded-control`), no padding and no gap. Its pieces are flat: transparent, with no
 * shadow or ring of their own, the outer pieces rounded to sit inside the border
 * (`--radius-control` less its 1px) and the rest square, and split by a 1px `--input` line at the
 * start of every piece but the first. The text and a
 * prefix are `muted-foreground`. Focus, invalid and disabled belong to the whole group: the border
 * takes `--focus-edge` and the field ring sits outside it, with no inner line. A button the group
 * holds keeps its own focus ring. Every rule is behind `has-[>[data-slot=input]]`, so a group of
 * buttons alone is untouched.
 */
const OUTLINED = [
  // The surface, its hover (the field veil) and the states of the whole piece.
  "has-[>[data-slot=input]]:rounded-control has-[>[data-slot=input]]:border has-[>[data-slot=input]]:border-input has-[>[data-slot=input]]:bg-input/20 has-[>[data-slot=input]]:transition-colors dark:has-[>[data-slot=input]]:bg-input/30",
  "hover:has-[>[data-slot=input]:not([aria-invalid=true]):not(:disabled)]:not-has-[:focus-visible]:field-hover",
  // Focus: the border takes `--focus-edge` and the field ring sits outside it. Read-only: the edge alone.
  "has-[>[data-slot=input]:focus-visible]:border-focus-edge has-[>[data-slot=input]:focus-visible]:focus-ring-field has-[>[data-slot=input][readonly]:focus-visible]:ring-0",
  // Invalid: the border and, on focus, the ring turn destructive (`/50` of the border in dark, as `Input`).
  "has-[>[data-slot=input][aria-invalid=true]]:border-destructive has-[>[data-slot=input][aria-invalid=true]:focus-visible]:border-destructive has-[>[data-slot=input][aria-invalid=true]:focus-visible]:ring-3 has-[>[data-slot=input][aria-invalid=true]:focus-visible]:ring-destructive/30 dark:has-[>[data-slot=input][aria-invalid=true]]:border-destructive/50 dark:has-[>[data-slot=input][aria-invalid=true]:focus-visible]:border-destructive/50",
  "has-[>[data-slot=input]:disabled]:border-input/50 has-[>[data-slot=input]:disabled]:bg-input/10 dark:has-[>[data-slot=input]:disabled]:bg-input/15",
  // The input: transparent, with no border and no ring; it stretches to the tallest piece (26px).
  "has-[>[data-slot=input]]:[&>[data-slot=input]]:h-auto has-[>[data-slot=input]]:[&>[data-slot=input]]:min-h-6.5 has-[>[data-slot=input]]:[&>[data-slot=input]]:rounded-none has-[>[data-slot=input]]:[&>[data-slot=input]]:bg-none! has-[>[data-slot=input]]:[&>[data-slot=input]]:bg-transparent has-[>[data-slot=input]]:[&>[data-slot=input]]:shadow-none has-[>[data-slot=input]]:[&>[data-slot=input]]:ring-0 has-[>[data-slot=input]]:[&>[data-slot=input]:focus-visible]:ring-0 dark:has-[>[data-slot=input]]:[&>[data-slot=input]]:bg-transparent",
  // Flat pieces: no border, shadow or ring of their own, and no fill (the text and the buttons).
  "has-[>[data-slot=input]]:[&>[data-slot=button-group-text]]:bg-transparent has-[>[data-slot=input]]:[&>[data-slot=button-group-text]]:shadow-none has-[>[data-slot=input]]:[&>[data-slot=button-group-text]]:text-muted-foreground dark:has-[>[data-slot=input]]:[&>[data-slot=button-group-text]]:bg-transparent",
  "has-[>[data-slot=input]]:[&>[data-slot=button]:is([data-variant=outline],[data-variant=ghost])]:bg-transparent has-[>[data-slot=input]]:[&>[data-slot=button]:is([data-variant=outline],[data-variant=ghost])]:shadow-none dark:has-[>[data-slot=input]]:[&>[data-slot=button]:is([data-variant=outline],[data-variant=ghost])]:bg-transparent",
  // The corners: the outer pieces follow the border's inner radius, the rest are square.
  "has-[>[data-slot=input]]:[&>*]:rounded-none has-[>[data-slot=input]]:[&>*:first-child]:rounded-s-[max(0px,var(--radius-control)-1px)] has-[>[data-slot=input]]:[&>*:last-child]:rounded-e-[max(0px,var(--radius-control)-1px)]",
  // The seams: a 1px line at the start of every flat piece but the first, and no other border.
  "has-[>[data-slot=input]]:[&>:is([data-slot=input],[data-slot=button-group-text],[data-slot=button]:is([data-variant=outline],[data-variant=ghost])):first-child]:border-0 has-[>[data-slot=input]]:[&>:is([data-slot=input],[data-slot=button-group-text],[data-slot=button]:is([data-variant=outline],[data-variant=ghost])):not(:first-child)]:border-y-0 has-[>[data-slot=input]]:[&>:is([data-slot=input],[data-slot=button-group-text],[data-slot=button]:is([data-variant=outline],[data-variant=ghost])):not(:first-child)]:border-e-0 has-[>[data-slot=input]]:[&>:is([data-slot=input],[data-slot=button-group-text],[data-slot=button]:is([data-variant=outline],[data-variant=ghost])):not(:first-child)]:border-s has-[>[data-slot=input]]:[&>:is([data-slot=input],[data-slot=button-group-text],[data-slot=button]:is([data-variant=outline],[data-variant=ghost])):not(:first-child):not(:focus-visible)]:border-input",
  // Every button a step shorter, so the 1px border keeps the group at the height it had.
  "has-[>[data-slot=input]]:[&>[data-slot=button][data-size=default]]:h-6.5 has-[>[data-slot=input]]:[&>[data-slot=button][data-size=sm]]:h-5.5 has-[>[data-slot=input]]:[&>[data-slot=button][data-size=lg]]:h-7.5 has-[>[data-slot=input]]:[&>[data-slot=button][data-size=icon]]:size-6.5 has-[>[data-slot=input]]:[&>[data-slot=button][data-size=icon-sm]]:size-5.5 has-[>[data-slot=input]]:[&>[data-slot=button][data-size=icon-lg]]:size-7.5",
].join(" ");

const buttonGroupVariants = cva(
  `group/button-group flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10 has-[>[data-slot=button-group]]:gap-2 has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-r-control [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1 ${OUTLINED}`,
  {
    variants: {
      /**
       * Whether the buttons sit in a row (`horizontal`) or a column (`vertical`); the shared border
       * and the corners follow. A group that holds an `Input` is one outlined field instead, and
       * its pieces are flat and split by 1px lines.
       */
      orientation: {
        horizontal:
          "not-has-[>[data-slot=input]]:[&>*:not(:first-child)]:rounded-l-none not-has-[>[data-slot=input]]:[&>*:not(:first-child)]:border-l-0 not-has-[>[data-slot=input]]:[&>*:not(:last-child)]:rounded-r-none not-has-[>[data-slot=input]]:[&>[data-slot]:not(:has(~[data-slot]))]:rounded-r-control!",
        vertical:
          "flex-col not-has-[>[data-slot=input]]:[&>*:not(:first-child)]:rounded-t-none not-has-[>[data-slot=input]]:[&>*:not(:first-child)]:border-t-0 not-has-[>[data-slot=input]]:[&>*:not(:last-child)]:rounded-b-none not-has-[>[data-slot=input]]:[&>[data-slot]:not(:has(~[data-slot]))]:rounded-b-control!",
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
 * Buttons, text and an input welded into one control. Holding an `Input`, it is one outlined
 * field, the surface `Input` has, split by 1px lines: a click on the fill or on a plain `ButtonGroupText` focuses the input, after the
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

/**
 * Text that takes a segment's place: a count, a protocol, a unit. Beside an `Input` it is a flat
 * piece of the outlined field, `muted-foreground` like a prefix, split off by a 1px line.
 */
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
        "flex items-center gap-2 rounded-control border bg-muted px-2.5 text-xs/relaxed font-medium group-has-[>[data-slot=input]]/button-group:cursor-text group-has-[>[data-slot=input]]/button-group:select-none [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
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
