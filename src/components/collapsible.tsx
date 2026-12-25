"use client";

import * as React from "react";
import { Collapsible as CollapsiblePrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

const CollapsibleContext = React.createContext<{ open: boolean } | null>(null);

/**
 * One trigger and one region, with no styling of its own. The region opens and closes without
 * moving what follows it in one frame: it grows and shrinks, so the page below it moves with it.
 */
function Collapsible({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Root> & {
  /** Whether the region starts open, when not controlled. */
  defaultOpen?: boolean;
}) {
  const [openState, setOpenState] = React.useState(defaultOpen);
  const open = openProp ?? openState;
  // The region must know its state to take itself out of the tab order, which the primitive does
  // not expose, so the root owns it and hands it down as controlled.
  const handleOpenChange = (next: boolean) => {
    if (openProp === undefined) setOpenState(next);
    onOpenChange?.(next);
  };

  return (
    <CollapsibleContext.Provider value={{ open }}>
      <CollapsiblePrimitive.Root
        data-slot="collapsible"
        open={open}
        onOpenChange={handleOpenChange}
        {...props}
      />
    </CollapsibleContext.Provider>
  );
}

function CollapsibleTrigger({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>) {
  return <CollapsiblePrimitive.CollapsibleTrigger data-slot="collapsible-trigger" {...props} />;
}

/**
 * The region. It stays mounted while closed, so it can animate both ways, and is `inert` then:
 * nothing in it takes focus and a screen reader skips it. A closed region has no height but
 * still takes the gap its parent lays out between children, so put the space around it inside
 * (`className="pt-2"`) rather than in a `gap` on the root.
 */
function CollapsibleContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent> & {
  /**
   * Does nothing: the region is always mounted, so it can animate.
   * @deprecated Remove it.
   */
  forceMount?: true;
  /**
   * Lands on the element that holds the children, so a layout (`flex flex-col gap-2`) or padding
   * written here applies to them, and the region animates as one piece.
   */
  className?: string;
}) {
  const context = React.useContext(CollapsibleContext);
  if (!context) throw new Error("CollapsibleContent must be used within <Collapsible>.");
  const { open } = context;
  const state = open ? "open" : "closed";

  return (
    <CollapsiblePrimitive.CollapsibleContent
      data-slot="collapsible-content"
      {...props}
      forceMount
      inert={!open}
    >
      {/* The animation lives on a child: Radix zeroes the transition-duration of its own node
          while it measures. One grid row goes 0fr to 1fr, so the browser finds the height. */}
      <div
        data-slot="collapsible-content-grid"
        data-state={state}
        className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-170 ease-[cubic-bezier(0.23,1,0.32,1)] data-open:grid-rows-[1fr] data-open:duration-260"
      >
        {/* The clip has room on every side, given back by the negative margin, so the focus ring of
            a field inside is not cut off. */}
        <div className="-m-1 min-h-0 overflow-hidden p-1">
          <div
            data-slot="collapsible-content-body"
            data-state={state}
            className={cn(
              "opacity-0 transition-opacity duration-120 ease-out data-open:opacity-100 data-open:delay-40 data-open:duration-220 data-open:ease-[cubic-bezier(0.23,1,0.32,1)]",
              className,
            )}
          >
            {children}
          </div>
        </div>
      </div>
    </CollapsiblePrimitive.CollapsibleContent>
  );
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
