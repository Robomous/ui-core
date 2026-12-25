"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Slot } from "radix-ui";

import { Button } from "@/components/button";
import { useKeyboardScrollStop } from "@/hooks/use-keyboard-scroll-stop";

const attachmentVariants = cva(
  "group/attachment relative flex w-fit max-w-full min-w-0 shrink-0 flex-wrap rounded-control border bg-card text-card-foreground transition-colors has-[[data-slot=attachment-trigger]:focus-visible]:focus-ring has-[>a,>button]:hover:bg-muted/50 data-[state=error]:border-destructive/30 data-[state=idle]:border-dashed",
  {
    variants: {
      /**
       * How much room the attachment takes: the padding and gap tighten from `default` to `sm` to
       * `xs`.
       */
      size: {
        default:
          "gap-2 text-xs has-data-[slot=attachment-content]:px-2 has-data-[slot=attachment-content]:py-1.5 has-data-[slot=attachment-media]:p-1.5",
        sm: "gap-2.5 text-xs has-data-[slot=attachment-content]:px-1.5 has-data-[slot=attachment-content]:py-1 has-data-[slot=attachment-media]:p-1",
        xs: "gap-1.5 text-xs has-data-[slot=attachment-content]:px-1.5 has-data-[slot=attachment-content]:py-1 has-data-[slot=attachment-media]:p-1",
      },
      /** `horizontal` puts the media beside the text; `vertical` stacks them in a narrow column. */
      orientation: {
        horizontal: "min-w-40 items-center",
        vertical: "w-24 flex-col gap-1.5 has-data-[slot=attachment-content]:w-30",
      },
    },
  },
);

function Attachment({
  className,
  state = "done",
  size = "default",
  orientation = "horizontal",
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof attachmentVariants> & {
    /**
     * Where the file is in its life. It sets `data-state` and the look: the text shimmers while
     * `uploading` or `processing`, and the description turns destructive in `error`. It is not
     * announced by itself, so say the status in words as well.
     */
    state?: "idle" | "uploading" | "processing" | "error" | "done";
  }) {
  return (
    <div
      data-slot="attachment"
      data-state={state}
      data-size={size}
      data-orientation={orientation}
      className={cn(attachmentVariants({ size, orientation }), className)}
      {...props}
    />
  );
}

const attachmentMediaVariants = cva(
  "relative flex aspect-square w-10 shrink-0 items-center justify-center overflow-hidden rounded-[max(0px,var(--radius-control)-7px)] bg-muted text-foreground group-data-vertical/attachment:w-full group-data-[size=sm]/attachment:w-8 group-data-[size=sm]/attachment:rounded-[max(0px,var(--radius-control)-5px)] group-data-[size=xs]/attachment:w-7 group-data-[size=xs]/attachment:rounded-[max(0px,var(--radius-control)-5px)] group-data-[state=error]/attachment:bg-destructive/10 dark:group-data-[state=error]/attachment:bg-destructive/20 group-data-[state=error]/attachment:text-destructive group-data-vertical/attachment:*:data-[slot=spinner]:size-6! [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 group-data-vertical/attachment:[&_svg:not([class*='size-'])]:size-6 group-data-[size=xs]/attachment:[&_svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      /**
       * What the media holds. `icon` is a glyph on a tile; `image` fills the tile with a picture,
       * dimmed while the attachment is uploading, processing or in error.
       */
      variant: {
        icon: "",
        image:
          "opacity-60 group-data-[state=done]/attachment:opacity-100 group-data-[state=idle]/attachment:opacity-100 *:[img]:aspect-square *:[img]:w-full *:[img]:object-cover",
      },
    },
    defaultVariants: {
      variant: "icon",
    },
  },
);

function AttachmentMedia({
  className,
  variant = "icon",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof attachmentMediaVariants>) {
  return (
    <div
      data-slot="attachment-media"
      data-variant={variant}
      className={cn(attachmentMediaVariants({ variant }), className)}
      {...props}
    />
  );
}

function AttachmentContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-content"
      className={cn(
        "max-w-full min-w-0 flex-1 leading-tight group-data-vertical/attachment:px-1",
        className,
      )}
      {...props}
    />
  );
}

function AttachmentTitle({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="attachment-title"
      className={cn(
        "block max-w-full min-w-0 truncate font-medium group-data-[state=processing]/attachment:shimmer group-data-[state=uploading]/attachment:shimmer",
        className,
      )}
      {...props}
    />
  );
}

function AttachmentDescription({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="attachment-description"
      className={cn(
        "mt-px block min-w-0 truncate text-xs text-muted-foreground group-data-[state=error]/attachment:text-destructive",
        "max-w-full",
        className,
      )}
      {...props}
    />
  );
}

function AttachmentActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-actions"
      className={cn(
        "relative z-20 flex shrink-0 items-center group-data-vertical/attachment:absolute group-data-vertical/attachment:top-3 group-data-vertical/attachment:right-3 group-data-vertical/attachment:gap-1",
        className,
      )}
      {...props}
    />
  );
}

function AttachmentAction({
  className,
  variant,
  size = "icon-sm",
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      data-slot="attachment-action"
      variant={variant ?? "ghost"}
      size={size}
      className={cn(className)}
      {...props}
    />
  );
}

function AttachmentTrigger({
  className,
  asChild = false,
  type,
  ...props
}: React.ComponentProps<"button"> & {
  /**
   * Renders the child element in place of the `<button>`, merging the part's props onto it, so it
   * can be a link or any other element.
   */
  asChild?: boolean;
}) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="attachment-trigger"
      type={asChild ? undefined : (type ?? "button")}
      className={cn("absolute inset-0 z-10 outline-none", className)}
      {...props}
    />
  );
}

/**
 * A batch of attachments as one scrolling, snapping row. While the row overflows and holds nothing
 * Tab already reaches (an `AttachmentTrigger` or an action), it takes a tab stop of its own, and
 * the arrow keys scroll it. Name it with `aria-label` or `aria-labelledby`, which make it a
 * `region`. The focus ring replaces the edge fade while the row is focused, because the fade's
 * mask would erase a ring drawn on it.
 */
function AttachmentGroup({
  className,
  ref,
  ...props
}: React.ComponentProps<"div"> & {
  /** Names the scrolling row for assistive technology, and makes it a `region`. */
  "aria-label"?: string;
  /** The id of the element that names the scrolling row. Use it instead of `aria-label`. */
  "aria-labelledby"?: string;
}) {
  const scrollerRef = React.useRef<HTMLDivElement | null>(null);
  const needsStop = useKeyboardScrollStop(scrollerRef);
  const named = Boolean(props["aria-label"] || props["aria-labelledby"]);

  return (
    <div
      ref={(node) => {
        scrollerRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      data-slot="attachment-group"
      role={named ? "region" : undefined}
      tabIndex={needsStop ? 0 : undefined}
      className={cn(
        "flex min-w-0 supports-[animation-timeline:scroll()]:scroll-fade-x snap-x snap-mandatory scroll-px-1 no-scrollbar gap-3 overflow-x-auto overscroll-x-contain rounded-surface py-1 outline-none focus-visible:mask-none focus-visible:focus-ring *:data-[slot=attachment]:flex-none *:data-[slot=attachment]:snap-start",
        className,
      )}
      {...props}
    />
  );
}

export {
  Attachment,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentContent,
  AttachmentTitle,
  AttachmentDescription,
  AttachmentActions,
  AttachmentAction,
  AttachmentTrigger,
};
