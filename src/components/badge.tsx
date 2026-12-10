import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "cn";

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2 py-0.5 text-[0.625rem] font-medium whitespace-nowrap transition-all focus-visible:border-ring-soft focus-visible:focus-ring-soft has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/30 [&>svg]:pointer-events-none [&>svg]:size-2.5!",
  {
    variants: {
      /**
       * The badge's emphasis. `default` is the primary colour; `secondary`, `quiet`, `outline`,
       * `ghost` and `link` are quieter; `destructive` marks a negative state; `success`, `warning`
       * and `info` use their status roles.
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
