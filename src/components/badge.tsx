import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

/*
 * `count`, the badge that belongs to its host: the "pocket".
 *
 * Colour. It paints no colour of its own. The ink is the host's (the badge inherits it) and the
 * surface is a wash of that ink, 14% of `currentColor`, 18% on a solid Button, where a lighter
 * wash would vanish. So it follows every host variant, hover, selection and theme with no
 * restatement: the pair is the host's own ink on a tint of itself. A highlighted menu item
 * repaints every descendant with `accent-foreground`, which is the ink the badge already wears.
 * An inactive tab inks its label at 60%; the count there takes the full ink, because a wash of
 * the 60% ink measured 4.30:1.
 *
 * Geometry. A 20px box, 11px type (the others' is 10px), 6px of padding and 8px to the label in a
 * Button, where the other variants sit 4px away: more room than they have. Anchored
 * as the host's last child it sits at the host's trailing edge with the same inset above, below
 * and after it, and a radius concentric with the host's (the host's radius minus the inset). The
 * host gives up its end padding to make that inset (a `has-[>[data-slot=badge]…:last-child]`
 * rule on Button, TabsTrigger, DropdownMenuItem, ContextMenuItem and SidebarMenuButton); the
 * badge steps its height, radius and type to the host's size. Anywhere else it is a plain
 * rectangle with a mark's 4px corner (`rounded-mark`), as every Badge has.
 */
const countVariant = [
  "h-5 min-w-5 gap-1.25 rounded-mark px-1.5 text-[0.6875rem] leading-none tabular-nums",
  // In a host the corner is the host's less the inset (#290), never below 0: at the default
  // radii 6px in a default or lg Button and a sidebar row, 7px in an sm Button, 4px in a tab, 1px
  // in an xs Button and square in a menu item, whose own corner is the menu's less 4px.
  "group-data-[size=default]/button:rounded-[max(0px,var(--radius-control)-0.25rem)] group-data-[size=lg]/button:rounded-[max(0px,var(--radius-control)-0.25rem)]",
  "in-data-[slot=tabs-trigger]:rounded-[max(0px,var(--radius-control)-6px)] group-data-[slot=sidebar-menu-button]/menu-button:rounded-[max(0px,var(--radius-control)-4px)]",
  "in-data-[slot=dropdown-menu-item]:rounded-[max(0px,var(--radius-surface)-8px)] in-data-[slot=context-menu-item]:rounded-[max(0px,var(--radius-surface)-8px)]",
  "bg-current/14 [a]:hover:bg-current/20",
  // A solid host paints the wash over its own ink's opposite, so it takes a little more. The
  // destructive Button keeps the same share since it turned soft (#298); its count reads under
  // 4.5:1 there, the maintainer's exception (tests/theme/contrast-exceptions.ts).
  "group-data-[variant=default]/button:bg-current/18 group-data-[variant=destructive]/button:bg-current/18",
  // A destructive menu item is tinted `destructive/10` under a `destructive` ink: the usual wash
  // on top of that tint reads 4.15:1, so a fainter one keeps the pair above 4.5:1.
  "group-data-[variant=destructive]/dropdown-menu-item:bg-current/8 group-data-[variant=destructive]/context-menu-item:bg-current/8",
  // Button: the gap to the label is 8px (the host's 4px and 4px more), and the badge fills the
  // host's height minus a 4px inset (3px at xs and sm).
  "group-data-[slot=button]/button:ms-1",
  "group-data-[size=xs]/button:ms-0.75 group-data-[size=xs]/button:h-3.5 group-data-[size=xs]/button:min-w-3.5 group-data-[size=xs]/button:rounded-[max(0px,var(--radius-mark)-0.1875rem)] group-data-[size=xs]/button:px-1 group-data-[size=xs]/button:text-[0.625rem]",
  "group-data-[size=sm]/button:h-4.5 group-data-[size=sm]/button:min-w-4.5 group-data-[size=sm]/button:rounded-[max(0px,var(--radius-control)-0.1875rem)] group-data-[size=sm]/button:px-1.25 group-data-[size=sm]/button:text-[0.625rem]",
  "group-data-[size=lg]/button:h-6 group-data-[size=lg]/button:min-w-6 group-data-[size=lg]/button:px-1.75 group-data-[size=lg]/button:text-xs",
  // A tab: the trigger is about 25px tall, so the pocket is 18px, and the label inks at 60%.
  "in-data-[slot=tabs-trigger]:ms-0.5 in-data-[slot=tabs-trigger]:h-4.5 in-data-[slot=tabs-trigger]:min-w-4.5 in-data-[slot=tabs-trigger]:text-foreground",
  // A sidebar row is 32px, a 24px pocket; its `sm` is 28px, a 20px one.
  "group-data-[slot=sidebar-menu-button]/menu-button:h-6 group-data-[slot=sidebar-menu-button]/menu-button:min-w-6 group-data-[slot=sidebar-menu-button]/menu-button:text-xs group-data-[size=sm]/menu-button:h-5 group-data-[size=sm]/menu-button:min-w-5",
].join(" ");

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-mark border border-transparent px-2 py-0.5 text-[0.625rem] font-medium whitespace-nowrap transition-all focus-visible:border-ring-soft focus-visible:focus-ring-soft has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/30 [&>svg]:pointer-events-none [&>svg]:size-2.5!",
  {
    variants: {
      /**
       * The badge's emphasis. `default` is the primary colour; `secondary`, `quiet`, `outline`,
       * `ghost` and `link` are quieter; `destructive` marks a negative state; `success`, `warning`
       * and `info` use their status roles. `count` is for a number or a short word that belongs to
       * the control it ends: it takes its colour from the host and, as the host's last child, sits
       * in a pocket at its trailing edge (see below).
       */
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary: "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "bg-destructive/10 text-destructive dark:bg-destructive/20 [a]:hover:bg-destructive/15 dark:[a]:hover:bg-destructive/25",
        // The status recipe: the status's surface role under its ink role — a 50
        // step under a 700 in light, a 950 under a 300 in dark. Both roles flip
        // between themes on their own, so no `dark:` restatement is needed.
        success: "bg-success-surface text-success [a]:hover:bg-success/15",
        warning: "bg-warning-surface text-warning [a]:hover:bg-warning/15",
        info: "bg-info-surface text-info [a]:hover:bg-info/15",
        quiet: "bg-muted text-muted-foreground [a]:hover:bg-muted/80",
        outline:
          "border-border bg-input/20 text-foreground dark:bg-input/30 [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost: "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-primary underline-offset-4 hover:underline",
        count: countVariant,
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    /**
     * Renders the child element in place of the `<span>`, merging the badge's props onto it, so a
     * badge can be a link.
     */
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "span";

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
