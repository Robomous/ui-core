"use client";

import * as React from "react";
import { SearchIcon, XIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "./input-group.js";
import { Kbd, KbdGroup } from "./kbd.js";
import { Spinner } from "./spinner.js";

/**
 * The fields that bind ⌘K / Ctrl+K right now, oldest first. One page can mount
 * several (a header search and one inside a dialog); the newest visible one owns
 * the key, so a field that opens over the page takes it and gives it back when
 * it goes. Only the owner calls `preventDefault`, so with none visible the
 * browser keeps its own ⌘K.
 */
const shortcutFields: React.RefObject<HTMLInputElement | null>[] = [];

function isVisible(input: HTMLInputElement | null) {
  if (!input?.isConnected) return false;
  // jsdom has no checkVisibility; there a connected field counts as visible.
  return typeof input.checkVisibility === "function"
    ? input.checkVisibility({ visibilityProperty: true })
    : true;
}

function assignRef<T>(ref: React.Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") return ref(node);
  if (ref) ref.current = node;
}

/**
 * A search field: the magnifier ahead, a clear button once there is something
 * to clear, Escape to clear from the keyboard. `shortcut` binds ⌘K / Ctrl+K
 * to focus it and shows the keys while the field is empty; `loading` swaps the
 * magnifier for a spinner while results are on their way.
 *
 * `ref` is the `<input>`. With several `shortcut` fields mounted, the newest
 * visible, enabled one owns ⌘K. A `readOnly` field has no clear button and
 * Escape leaves its text alone. Escape on an empty field is not handled, so it
 * reaches a containing dialog.
 */
function SearchInput({
  className,
  value: valueProp,
  defaultValue,
  onValueChange,
  onChange,
  onKeyDown,
  onClear,
  shortcut = false,
  loading = false,
  icon,
  disabled,
  readOnly,
  ref: forwardedRef,
  placeholder = "Search…",
  clearLabel = "Clear search",
  ...props
}: Omit<React.ComponentProps<"input">, "type" | "value" | "defaultValue"> & {
  /** The text in the field, to control it. Pair it with `onValueChange`. */
  value?: string;
  /** The text a field that is not controlled starts with. */
  defaultValue?: string;
  /** Runs with the new text on every change, including the clear button and Escape. */
  onValueChange?: (value: string) => void;
  /** Called after the clear button or Escape empties the field. */
  onClear?: () => void;
  /** Bind ⌘K / Ctrl+K to focus the field, and show the keys while it is empty. */
  shortcut?: boolean;
  /** Swaps the magnifier for a spinner while results are on their way. */
  loading?: boolean;
  /** The hint shown while the field is empty. */
  placeholder?: string;
  /** Replaces the magnifier: a scope icon, a sparkle for an assistant search. */
  icon?: React.ReactNode;
  /** The accessible name of the clear button, which holds only an icon. */
  clearLabel?: string;
}) {
  const [valueState, setValueState] = React.useState(defaultValue ?? "");
  const value = valueProp ?? valueState;
  const ref = React.useRef<HTMLInputElement>(null);
  // The field is ours (clear, shortcut) and the caller's `ref`: set both.
  const setInput = React.useCallback(
    (node: HTMLInputElement | null) => {
      ref.current = node;
      const cleanup = assignRef(forwardedRef, node);
      return () => {
        ref.current = null;
        if (typeof cleanup === "function") cleanup();
        else assignRef(forwardedRef, null);
      };
    },
    [forwardedRef],
  );

  const setValue = (next: string) => {
    if (valueProp === undefined) setValueState(next);
    onValueChange?.(next);
  };

  const clear = () => {
    setValue("");
    onClear?.();
    ref.current?.focus();
  };

  React.useEffect(() => {
    if (!shortcut || disabled) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
      const owner = [...shortcutFields].reverse().find((field) => isVisible(field.current));
      if (owner !== ref) return;
      event.preventDefault();
      ref.current?.focus();
    };
    shortcutFields.push(ref);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      shortcutFields.splice(shortcutFields.indexOf(ref), 1);
    };
  }, [shortcut, disabled]);

  return (
    <InputGroup
      variant="outline"
      data-slot="search-input"
      data-disabled={disabled || undefined}
      className={cn("has-disabled:bg-muted", className)}
    >
      <InputGroupAddon>
        {loading ? <Spinner className="size-3.5" /> : (icon ?? <SearchIcon aria-hidden />)}
      </InputGroupAddon>
      <InputGroupInput
        ref={setInput}
        type="search"
        value={value}
        disabled={disabled}
        readOnly={readOnly}
        placeholder={placeholder}
        aria-busy={loading || undefined}
        // The native cancel glyph would be a second, unstyled clear button.
        className="[&::-webkit-search-cancel-button]:appearance-none"
        onChange={(event) => {
          onChange?.(event);
          setValue(event.target.value);
        }}
        onKeyDown={(event) => {
          // Only the caller's own handler can opt out. A key already prevented
          // before it reached the field is not an opt-out: a Dialog prevents
          // Escape in its capture phase to stay open, and the field still clears.
          const prevented = event.defaultPrevented;
          onKeyDown?.(event);
          if (!prevented && event.defaultPrevented) return;
          // Escape on an empty or read-only field is not ours: it reaches a dialog.
          if (event.key === "Escape" && value && !readOnly) {
            event.preventDefault();
            clear();
          }
        }}
        {...props}
      />
      {value && !disabled && !readOnly ? (
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-xs" aria-label={clearLabel} onClick={clear}>
            <XIcon />
          </InputGroupButton>
        </InputGroupAddon>
      ) : shortcut ? (
        <InputGroupAddon align="inline-end" aria-hidden>
          <KbdGroup>
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  );
}

export { SearchInput };
