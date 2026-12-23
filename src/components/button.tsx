import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-control border border-transparent bg-clip-padding text-xs/relaxed font-medium whitespace-nowrap [transition:all_150ms_cubic-bezier(0.4,0,0.2,1),scale_170ms_cubic-bezier(0.23,1,0.32,1)] outline-none select-none focus-visible:border-ring-soft focus-visible:focus-ring-soft motion-safe:active:not-focus-visible:not-aria-[haspopup]:scale-[0.97] motion-safe:active:not-focus-visible:not-aria-[haspopup]:[transition:all_150ms_cubic-bezier(0.4,0,0.2,1),scale_90ms_cubic-bezier(0.23,1,0.32,1)] disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/30 dark:aria-invalid:border-destructive/50 has-[>[data-slot=badge][data-variant=count]:last-child]:pr-[3px] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      /**
       * The button's emphasis. `default` is the one high-emphasis action, lit from inside (a top
       * light and a bottom shade, no outer shadow); `secondary`, `outline` and `ghost` step down
       * from it, `destructive` is for an action that removes something (a soft tint of
       * `destructive` with `destructive` ink, focused with a destructive edge and ring), and `link`
       * reads as text.
       */
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.16),inset_0_-1px_0_oklch(0_0_0/0.24)] hover:bg-[color-mix(in_oklab,var(--primary)_88%,var(--background))] active:shadow-[inset_0_1px_2px_oklch(0_0_0/0.32),inset_0_-1px_0_oklch(1_0_0/0.08)]",
        outline:
          "border-border hover:bg-input/50 hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:bg-input/30",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline has-[>[data-slot=badge]]:hover:text-primary/80 has-[>[data-slot=badge]]:hover:no-underline",
      },
      /**
       * The button's height and padding. `icon` and the `icon-*` steps are square, for a button
       * that holds only an icon and needs an `aria-label`.
       */
      size: {
        default:
          "h-7 gap-1 px-2 text-xs/relaxed has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        xs: "h-5 gap-1 rounded-mark px-2 text-[0.625rem] has-[>[data-slot=badge][data-variant=count]:last-child]:pr-0.5 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-2.5",
        sm: "h-6 gap-1 px-2 text-xs/relaxed has-[>[data-slot=badge][data-variant=count]:last-child]:pr-0.5 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        lg: "h-8 gap-1 px-2.5 text-xs/relaxed has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-4",
        icon: "size-7 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-xs": "size-5 rounded-mark [&_svg:not([class*='size-'])]:size-2.5",
        "icon-sm": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-lg": "size-8 [&_svg:not([class*='size-'])]:size-4",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  type,
  disabled,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /**
     * Render the child element (an `<a>`, a router link) instead of a `<button>`, handing it
     * the classes. `disabled` stays meaningful: a link has no such attribute, so the child
     * gets `aria-disabled`, leaves the tab order and ignores clicks.
     */
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";
  // `disabled` means nothing on an `<a>`, so `asChild` makes it inert by hand.
  const inert = asChild && disabled;

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      // A native <button> inside a <form> submits by default. A design-system
      // button is an action first, so submitting is opt-in: `type="submit"`.
      // With `asChild` the child element keeps its own semantics — an anchor
      // has no `type`, and forcing one onto it would be wrong.
      type={asChild ? type : (type ?? "button")}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
      disabled={asChild ? undefined : disabled}
      {...(inert && {
        "aria-disabled": true,
        tabIndex: -1,
        // Capture, so the child's own `onClick` (which Slot runs before the
        // Button's) is stopped too, along with a parent's.
        onClickCapture: (event: React.MouseEvent<HTMLButtonElement>) => {
          event.preventDefault();
          event.stopPropagation();
        },
      })}
    />
  );
}

export { Button, buttonVariants };
