"use client";

import * as React from "react";
import { ChevronDownIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "./button.js";
import { ButtonGroup } from "./button-group.js";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "./dropdown-menu.js";

/** The shortest time a pressed split stays scaled, so a quick tap still reads as a press. */
const PRESS_MIN_MS = 110;

/**
 * Whether a pointer is pressed on one of the split's buttons, for the whole split to scale as one
 * object. `:active` cannot carry it: Radix opens the menu on the chevron's `pointerdown` and the
 * modal menu makes the page inert, which ends `:active` at once. The press is held until the
 * pointer is released, and for at least `PRESS_MIN_MS`. Keyboard presses never set it.
 */
function usePressed(disabled: boolean | undefined) {
  const [pressed, setPressed] = React.useState(false);
  const stop = React.useRef<(() => void) | null>(null);

  React.useEffect(() => () => stop.current?.(), []);

  const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    const target = event.target;
    if (disabled || event.button !== 0 || !(target instanceof Element)) return;
    // The menu is portalled, but React still bubbles its events through the split.
    if (!event.currentTarget.contains(target) || !target.closest("button")) return;

    stop.current?.();
    const start = performance.now();
    let timer: number | undefined;
    const cleanup = () => {
      window.removeEventListener("pointerup", release, true);
      window.removeEventListener("pointercancel", release, true);
      window.clearTimeout(timer);
      stop.current = null;
    };
    function release() {
      window.removeEventListener("pointerup", release, true);
      window.removeEventListener("pointercancel", release, true);
      timer = window.setTimeout(
        () => {
          stop.current = null;
          setPressed(false);
        },
        Math.max(0, PRESS_MIN_MS - (performance.now() - start)),
      );
    }
    stop.current = cleanup;
    window.addEventListener("pointerup", release, true);
    window.addEventListener("pointercancel", release, true);
    setPressed(true);
  };

  return { pressed: pressed && !disabled, onPointerDown };
}

/**
 * One clear default action welded to a menu of its close variants: `Deploy`
 * beside `Deploy to preview`. Children are the menu's items — mirror the
 * primary action as the first one, so a keyboard or screen-reader user meets
 * the same set. Only `default`, `secondary` and `outline` are offered: a
 * destructive action hidden in a dropdown is a sharp edge. A pointer press on either half scales
 * the whole split as one object (`data-pressed` on the root), never a half alone.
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
  onPointerDown,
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
  const press = usePressed(disabled);

  return (
    <ButtonGroup
      data-slot="split-button"
      data-pressed={press.pressed ? "" : undefined}
      // The split scales as one object, from its centre: 0.97 in 90ms, back in 170ms.
      className={cn(
        "transition-[scale] duration-[170ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:data-pressed:scale-[0.97] motion-safe:data-pressed:duration-[90ms]",
        className,
      )}
      {...props}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        press.onPointerDown(event);
      }}
    >
      <Button
        {...buttonProps}
        variant={variant}
        size={size}
        disabled={disabled}
        onClick={onClick}
        // Neither half scales alone: the group does. (The chevron is a menu trigger, which Button
        // leaves out of the press already.)
        className="border-r-0 focus-visible:-mr-px focus-visible:border-r motion-safe:active:not-focus-visible:not-aria-[haspopup]:scale-100"
      >
        {icon}
        {label}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild disabled={disabled}>
          {/* The seam is a still line, half the button's height and centred, never a full-height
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
              "relative before:absolute before:top-1/2 before:left-0 before:h-1/2 before:w-px before:-translate-y-1/2",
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
