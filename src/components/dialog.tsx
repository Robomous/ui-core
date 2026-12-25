"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { useReturnFocus } from "../hooks/use-return-focus.js";
import { Button } from "./button.js";
import { XIcon } from "lucide-react";

/**
 * The root: holds the open state of a dialog.
 * @virtual
 */
function Dialog({ ...props }: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTrigger({ ...props }: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

/**
 * Moves the dialog's overlay and content to the end of the body.
 * @virtual
 */
function DialogPortal({ ...props }: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

function DialogClose({ ...props }: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogOverlay({
  className,
  animated = true,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay> & {
  /** Fades the scrim in and out. Off, it appears and leaves on the frame the dialog opens or closes. */
  animated?: boolean;
}) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 isolate z-50 bg-overlay supports-backdrop-filter:backdrop-blur-[2px]",
        animated &&
          "duration-200 ease-out data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 data-closed:duration-150",
        className,
      )}
      {...props}
    />
  );
}

// The surface lifts off a lighter scrim with a layered shadow rather than a
// hard ring: a hairline of shadow for its edge, a tight one for contact and a
// long soft one for height. It arrives from a few pixels below at 97%, and
// leaves faster and smaller in its movement than it came, toward the same
// place. Under reduced motion it only fades.
function DialogContent({
  className,
  children,
  showCloseButton = true,
  closeLabel = "Close",
  onOpenAutoFocus,
  onCloseAutoFocus,
  onFocusCapture,
  fallbackFocus,
  animated = true,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  /** Shows the close button in the corner. Turn it off when the dialog's own buttons close it. */
  showCloseButton?: boolean;
  /** The accessible name of the corner close button: its text is `sr-only`, the button holds only an icon. */
  closeLabel?: string;
  /**
   * Where focus goes on close when the element that opened the dialog has left
   * the page, as when a confirm removes the row whose button opened it. A ref,
   * or a function called at close time that returns the element. Used only then:
   * while the opener (or the trigger of the menu it sat in) is still there, focus
   * goes back to it.
   */
  fallbackFocus?: React.RefObject<HTMLElement | null> | (() => HTMLElement | null | undefined);
  /**
   * Plays the open and close animation, on the surface and on the scrim behind it. Turn it off for
   * a surface toggled from the keyboard many times a day, such as a command palette: it then
   * appears and leaves on the frame it is opened or closed.
   */
  animated?: boolean;
}) {
  // Focus goes back to whatever opened the dialog, trigger or not (#64), or to
  // the caller's fallback when the opener is gone (#145).
  const returnFocus = useReturnFocus(
    onOpenAutoFocus,
    onCloseAutoFocus,
    onFocusCapture,
    fallbackFocus,
  );
  return (
    <DialogPortal>
      <DialogOverlay animated={animated} />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto overscroll-contain rounded-overlay bg-popover p-5 text-xs/relaxed text-popover-foreground shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_1px_2px_oklch(0_0_0/0.04),0_16px_40px_-12px_oklch(0_0_0/0.25)] outline-none sm:max-w-md dark:shadow-[0_0_0_1px_oklch(1_0_0/0.1),0_16px_40px_-12px_oklch(0_0_0/0.7)]",
          animated &&
            "duration-200 ease-out data-open:animate-in data-open:fade-in-0 data-open:zoom-in-[0.97] data-open:slide-in-from-bottom-2 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-[0.98] data-closed:duration-150 motion-reduce:data-open:zoom-in-100 motion-reduce:data-open:slide-in-from-bottom-0",
          className,
        )}
        {...props}
        {...returnFocus}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close data-slot="dialog-close" asChild>
            <Button
              variant="ghost"
              className="absolute top-3 right-3 text-muted-foreground hover:text-foreground"
              size="icon-sm"
            >
              <XIcon />
              <span className="sr-only">{closeLabel}</span>
            </Button>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-1.5 pr-6", className)}
      {...props}
    />
  );
}

// The footer is a band across the bottom of the surface: bled to its edges,
// on a muted tint under a hairline, so the actions read as the end of the
// dialog rather than as more of its content. DestructiveActionModal draws the
// same band.
function DialogFooter({
  className,
  showCloseButton = false,
  closeLabel = "Close",
  children,
  ...props
}: React.ComponentProps<"div"> & {
  /** Adds a Close button ahead of the footer's actions. */
  showCloseButton?: boolean;
  /** The text of that Close button. */
  closeLabel?: string;
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "-mx-5 -mb-5 flex flex-col-reverse gap-2 rounded-b-overlay border-t bg-muted/50 px-5 py-3 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    >
      {/* Ahead of the call site's actions, so the primary one keeps the
          trailing edge in a row and the top of the stack under sm. */}
      {showCloseButton && (
        <DialogPrimitive.Close asChild>
          <Button variant="outline">{closeLabel}</Button>
        </DialogPrimitive.Close>
      )}
      {children}
    </div>
  );
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("font-heading text-base font-semibold tracking-tight text-balance", className)}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-xs/relaxed text-pretty text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
