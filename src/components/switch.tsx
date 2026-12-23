import * as React from "react";
import { cn } from "@/lib/utils";
import { Switch as SwitchPrimitive } from "radix-ui";

/**
 * The control is a 24px-tall button with the track drawn inside it. WCAG 2.5.8 measures the
 * element that takes the press, and the 14px `sm` track and the 16.6px `default` one are under
 * 24px, so the button carries the size and a negative block margin gives the height back to
 * the layout: the track sits where it always did. `className` lands on the button, so it takes
 * layout (margin, alignment); the track is drawn from the button's state.
 *
 * On, the track fills with `selection`, and a hover over it (or over its `Field`) mixes 10% of
 * `foreground` into the fill (darker in light, lighter in dark); an off track does not change on
 * hover. An invalid switch keeps a destructive edge, on or off. Focus is the soft focus in the
 * selection blue: the edge turns `selection` and `focus-ring-selection` glows outside it. A press
 * gives the track a little (none under reduced motion).
 *
 * The track takes a control's corner, which on a track this short is a capsule, and the thumb that
 * corner less the track's 1px border, so it is a circle concentric with the track's ends (#290).
 */
function Switch({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
  /** The switch's size: `sm` draws a smaller track and thumb. */
  size?: "sm" | "default";
}) {
  // Off, the track has to read against the page on its own: the input hairline
  // all but vanishes on white, so light mode takes a step of muted ink instead.
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 items-center outline-none data-[size=default]:-my-[3.7px] data-[size=default]:h-6 data-[size=default]:w-[28px] data-[size=sm]:-my-[5px] data-[size=sm]:h-6 data-[size=sm]:w-6 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <span
        data-slot="switch-track"
        className="pointer-events-none flex shrink-0 items-center rounded-control border border-transparent transition-transform duration-120 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:group-enabled/switch:group-active/switch:scale-92 group-has-[:focus-visible]/field-label:border-transparent group-has-[:focus-visible]/field-label:ring-0 group-data-[size=default]/switch:h-[16.6px] group-data-[size=default]/switch:w-[28px] group-data-[size=sm]/switch:h-[14px] group-data-[size=sm]/switch:w-[24px] group-focus-visible/switch:border-selection group-focus-visible/switch:focus-ring-selection group-aria-invalid/switch:border-destructive group-aria-invalid/switch:ring-2 group-aria-invalid/switch:ring-destructive/20 dark:group-aria-invalid/switch:border-destructive/50 dark:group-aria-invalid/switch:ring-destructive/40 group-aria-invalid/switch:group-focus-visible/switch:ring-3 group-aria-invalid/switch:group-focus-visible/switch:ring-destructive/30 dark:group-aria-invalid/switch:group-focus-visible/switch:ring-destructive/30 group-data-checked/switch:bg-selection group-enabled/switch:group-hover/switch:group-data-checked/switch:border-[color-mix(in_oklab,var(--selection),var(--foreground)_10%)] group-enabled/switch:group-hover/switch:group-data-checked/switch:bg-[color-mix(in_oklab,var(--selection),var(--foreground)_10%)] group-hover/field:group-enabled/switch:group-data-checked/switch:border-[color-mix(in_oklab,var(--selection),var(--foreground)_10%)] group-hover/field:group-enabled/switch:group-data-checked/switch:bg-[color-mix(in_oklab,var(--selection),var(--foreground)_10%)] group-data-unchecked/switch:bg-muted-foreground/35 dark:group-data-unchecked/switch:bg-input/80"
      >
        <SwitchPrimitive.Thumb
          data-slot="switch-thumb"
          className="pointer-events-none block rounded-[max(0px,var(--radius-control)-1px)] bg-background ring-0 transition-transform duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] data-unchecked:duration-150 group-data-[size=default]/switch:size-3.5 group-data-[size=sm]/switch:size-3 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-2px)] data-checked:bg-selection-foreground group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0 dark:data-unchecked:bg-foreground"
        />
      </span>
    </SwitchPrimitive.Root>
  );
}

export { Switch };
