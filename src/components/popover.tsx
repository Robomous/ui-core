"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Popover as PopoverPrimitive } from "radix-ui";

/**
 * What the title and the description tell the content, so it can name and describe itself. A part
 * registers its id while it is mounted: the content then never points at an id that is not there.
 */
interface PopoverLabels {
  setTitleId: (id: string | undefined) => void;
  setDescriptionId: (id: string | undefined) => void;
}

const PopoverLabelsContext = React.createContext<PopoverLabels | null>(null);

/** Registers `id` with the content for as long as the calling part is mounted. */
function useRegisterId(id: string, register: ((id: string | undefined) => void) | undefined) {
  React.useEffect(() => {
    register?.(id);
    return () => register?.(undefined);
  }, [id, register]);
}

/**
 * The root: holds the open state of a popover.
 * @virtual
 */
function Popover({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

function PopoverTrigger({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

// No exit animation, for the reason DropdownMenuContent has none: a popover's
// trigger is a button the reader can press again on the next frame, and while
// an exit animation runs Radix keeps the closed surface and its dismissable
// layer mounted, which swallows that press. See DESIGN.md, *Motion*.
//
// The content is named by its PopoverTitle and described by its PopoverDescription, when it has
// them. An `aria-label`, `aria-labelledby` or `aria-describedby` on the content wins.
function PopoverContent({
  className,
  align = "center",
  sideOffset = 4,
  children,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content> & {
  /** How the surface lines up with its trigger along the edge it opens from. */
  align?: "start" | "center" | "end";
  /** The gap, in px, between the trigger and the surface. */
  sideOffset?: number;
}) {
  const [titleId, setTitleId] = React.useState<string>();
  const [descriptionId, setDescriptionId] = React.useState<string>();
  const labels = React.useMemo(() => ({ setTitleId, setDescriptionId }), []);
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        aria-labelledby={props["aria-label"] ? undefined : titleId}
        aria-describedby={descriptionId}
        className={cn(
          "z-50 flex w-72 origin-(--radix-popover-content-transform-origin) flex-col gap-4 rounded-surface bg-popover p-2.5 text-xs text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-closed:overflow-hidden data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95",
          className,
        )}
        {...props}
      >
        <PopoverLabelsContext.Provider value={labels}>{children}</PopoverLabelsContext.Provider>
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}

// Radix's popper takes its anchor from a callback ref that only reports an
// attach. On the first commit the trigger is an anchor too and registers after
// this one; the trigger then remounts without its anchor wrapper once Radix
// learns a custom anchor exists, leaving the popper measuring a detached button
// — the content opens at the viewport's corner. Remounting this anchor once,
// in that same update, makes it register last.
function PopoverAnchor({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  const [registered, setRegistered] = React.useState(false);
  React.useEffect(() => setRegistered(true), []);
  return (
    <PopoverPrimitive.Anchor
      key={registered ? "registered" : "initial"}
      data-slot="popover-anchor"
      {...props}
    />
  );
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-1 text-xs", className)}
      {...props}
    />
  );
}

/** The heading that names the popover: an `h2` whose id the content points `aria-labelledby` at. */
function PopoverTitle({ className, id, ...props }: React.ComponentProps<"h2">) {
  const generated = React.useId();
  const titleId = id ?? generated;
  useRegisterId(titleId, React.useContext(PopoverLabelsContext)?.setTitleId);
  return (
    <h2
      id={titleId}
      data-slot="popover-title"
      className={cn("text-sm font-medium", className)}
      {...props}
    />
  );
}

function PopoverDescription({ className, id, ...props }: React.ComponentProps<"p">) {
  const generated = React.useId();
  const descriptionId = id ?? generated;
  useRegisterId(descriptionId, React.useContext(PopoverLabelsContext)?.setDescriptionId);
  return (
    <p
      id={descriptionId}
      data-slot="popover-description"
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
};
