import * as React from "react";
import { cn } from "@/lib/utils";
import { Switch as SwitchPrimitive } from "radix-ui";

/**
 * "Tecla" (#294): a raised key in a trough. The trough is a control (`rounded-control`, 10px, a
 * capsule at this height, #290) inset with a hairline edge, 36×20 (`sm` 28×16); the key fills its
 * height, 2px in from the trough's edge, so its corner is the trough's less 2px and the two stay
 * concentric: at the default radii the key is round. Below about half the trough's height a
 * retuned `--radius-control` makes both rounded squares. Off,
 * the trough is `foreground` at 10% over `background` (14% in dark) and the key is the page colour
 * (a light grey in dark): in light its edge, `foreground` at 55%, carries the key's boundary
 * against the trough; in dark its fill does, and the edge is `background`. On, the trough fills
 * with `selection` and the key turns `selection-foreground`, sliding across in 180ms on the strong
 * ease-in-out while the fill and edge fade with it. A hover over a checked trough (or over its
 * `Field`) mixes 10% of `foreground` into the fill (darker in light, lighter in dark), and an off
 * trough does not change on hover. An invalid switch keeps a destructive edge and ring, on or off,
 * hovered or not. Focus is the soft focus in the selection blue: the edge turns `selection` and
 * `focus-ring-selection` glows outside the trough's corners. A press gives the trough 0.97 (none
 * under reduced motion, where the key also moves without a transition).
 *
 * The control is a 24px-tall button with the trough drawn inside it. WCAG 2.5.8 measures the
 * element that takes the press, and the 16px `sm` trough and the 20px `default` one are under
 * 24px, so the button carries the size and a negative block margin gives the height back to the
 * layout: the row is as tall as the trough. `className` lands on the button, so it takes layout
 * (margin, alignment); the trough and the key are drawn from the button's state.
 */
function Switch({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
  /** The switch's size: `sm` draws a smaller trough and key. */
  size?: "sm" | "default";
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 items-center outline-none data-[size=default]:-my-0.5 data-[size=default]:h-6 data-[size=default]:w-9 data-[size=sm]:-my-1 data-[size=sm]:h-6 data-[size=sm]:w-7 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <span
        data-slot="switch-track"
        className="pointer-events-none flex shrink-0 items-center rounded-control border border-foreground/10 p-px inset-shadow-xs [transition:scale_160ms_cubic-bezier(0.23,1,0.32,1),background-color_180ms_cubic-bezier(0.77,0,0.175,1),border-color_180ms_cubic-bezier(0.77,0,0.175,1)] motion-safe:group-enabled/switch:group-active/switch:scale-97 group-data-[size=default]/switch:h-5 group-data-[size=default]/switch:w-9 group-data-[size=sm]/switch:h-4 group-data-[size=sm]/switch:w-7 group-data-unchecked/switch:bg-[color-mix(in_oklab,var(--foreground)_10%,var(--background))] dark:group-data-unchecked/switch:bg-[color-mix(in_oklab,var(--foreground)_14%,var(--background))] group-data-checked/switch:bg-selection group-not-aria-invalid/switch:group-data-checked/switch:border-selection group-not-aria-invalid/switch:group-enabled/switch:group-hover/switch:group-data-checked/switch:border-[color-mix(in_oklab,var(--selection),var(--foreground)_10%)] group-enabled/switch:group-hover/switch:group-data-checked/switch:bg-[color-mix(in_oklab,var(--selection),var(--foreground)_10%)] group-not-aria-invalid/switch:group-hover/field:group-enabled/switch:group-data-checked/switch:border-[color-mix(in_oklab,var(--selection),var(--foreground)_10%)] group-hover/field:group-enabled/switch:group-data-checked/switch:bg-[color-mix(in_oklab,var(--selection),var(--foreground)_10%)] group-focus-visible/switch:border-selection group-focus-visible/switch:focus-ring-selection group-aria-invalid/switch:border-destructive group-aria-invalid/switch:ring-2 group-aria-invalid/switch:ring-destructive/20 dark:group-aria-invalid/switch:border-destructive/50 dark:group-aria-invalid/switch:ring-destructive/40 group-aria-invalid/switch:group-focus-visible/switch:ring-3 group-aria-invalid/switch:group-focus-visible/switch:ring-destructive/30 dark:group-aria-invalid/switch:group-focus-visible/switch:ring-destructive/30 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:group-data-unchecked/switch:border-foreground/10"
      >
        <SwitchPrimitive.Thumb
          data-slot="switch-thumb"
          className="pointer-events-none block translate-x-0 rounded-[max(0px,var(--radius-control)-2px)] bg-background shadow-sm ring-1 ring-[color-mix(in_oklab,var(--foreground)_55%,var(--background))] transition-[translate,background-color,box-shadow] duration-180 ease-[cubic-bezier(0.77,0,0.175,1)] group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 data-checked:bg-selection-foreground data-checked:ring-transparent group-data-[size=default]/switch:data-checked:translate-x-4 group-data-[size=sm]/switch:data-checked:translate-x-3 dark:data-unchecked:bg-[color-mix(in_oklab,var(--foreground)_92%,var(--background))] dark:data-unchecked:ring-background"
        />
      </span>
    </SwitchPrimitive.Root>
  );
}

export { Switch };
