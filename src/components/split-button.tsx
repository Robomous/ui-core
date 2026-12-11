import * as React from "react";
import { ChevronDownIcon } from "lucide-react";

import { cn } from "cn";
import { Button } from "./button.js";
import { ButtonGroup } from "./button-group.js";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "./dropdown-menu.js";

/**
 * One clear default action welded to a menu of its close variants: `Deploy`
 * beside `Deploy to preview`. Children are the menu's items — mirror the
 * primary action as the first one, so a keyboard or screen-reader user meets
 * the same set. Only `default`, `secondary` and `outline` are offered: a
 * destructive action hidden in a dropdown is a sharp edge.
 */
function SplitButton({
  className,
  label,
  icon,
  onClick,
  menuLabel,
  menuAlign = "start",
  variant = "default",
  size = "default",
  disabled,
  buttonProps,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "onClick"> & {
  /** The primary action's visible label. */
  label: React.ReactNode;
  /** An icon ahead of the label. */
  icon?: React.ReactNode;
  /** Runs when the primary action is pressed. The menu has its own items. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** The trigger's accessible name, a sentence naming the set: `More deploy options`. */
  menuLabel: string;
  /** `end` when the button sits flush with its container's right edge. */
  menuAlign?: "start" | "end";
  /** The look of both buttons. */
  variant?: "default" | "secondary" | "outline";
  /** The height of both buttons; the menu trigger is the matching square button. */
  size?: "sm" | "default" | "lg";
  /** Disables the primary action and the menu trigger together. */
  disabled?: boolean;
  /**
   * Native props for the primary button, which `...props` (the group's `<div>`) cannot
   * reach: `type="submit"` to submit a form, `form`, `name`, `value` or `aria-*`. Like
   * `Button`, it renders `type="button"` unless asked.
   */
  buttonProps?: Omit<
    React.ComponentProps<"button">,
    "children" | "className" | "onClick" | "disabled"
  >;
}) {
  const square = { sm: "icon-sm", default: "icon", lg: "icon-lg" } as const;

  return (
    <ButtonGroup data-slot="split-button" className={className} {...props}>
      <Button
        {...buttonProps}
        variant={variant}
        size={size}
        disabled={disabled}
        onClick={onClick}
        className="border-r-0 focus-visible:-mr-px focus-visible:border-r"
      >
        {icon}
        {label}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild disabled={disabled}>
          {/* The seam is a short line, inset from the top and the bottom, never a full-height
              stroke: the primary button gives up its right border (a filled one keeps a
              transparent border that would show the page as a full-height gap), and the trigger
              draws the line. A filled button has no border colour, so the line is its own ink; an
              outline one uses the border colour. The primary takes the border back, over the
              trigger's first pixel, only while it is focused, so the focus colour has an edge on
              every side. */}
          <Button
            variant={variant}
            size={square[size]}
            aria-label={menuLabel}
            className={cn(
              "relative before:absolute before:inset-y-1 before:left-0 before:w-px",
              variant === "outline" ? "before:bg-border" : "before:bg-current before:opacity-20",
            )}
          >
            <ChevronDownIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align={menuAlign} className="min-w-44">
          {children}
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  );
}

export { SplitButton };
