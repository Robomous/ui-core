"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { Label } from "./label.js";
import { Separator } from "./separator.js";

function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn(
        "flex flex-col gap-4 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3",
        className,
      )}
      {...props}
    />
  );
}

function FieldLegend({
  className,
  variant = "legend",
  ...props
}: React.ComponentProps<"legend"> & {
  /** `legend` is the larger heading of a set; `label` sets it at the size of a field's label. */
  variant?: "legend" | "label";
}) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn(
        "mb-2 font-medium data-[variant=label]:text-xs/relaxed data-[variant=legend]:text-sm",
        className,
      )}
      {...props}
    />
  );
}

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn(
        "group/field-group @container/field-group flex w-full flex-col gap-4 data-[slot=checkbox-group]:gap-3 *:data-[slot=field-group]:gap-4",
        className,
      )}
      {...props}
    />
  );
}

const fieldVariants = cva("group/field flex w-full gap-2", {
  variants: {
    /**
     * How the label, control and text sit. `vertical` stacks them, `horizontal` puts them on one
     * row, and `responsive` stacks them in a narrow `FieldGroup` and switches to a row when it is
     * wide.
     */
    orientation: {
      vertical: "flex-col *:w-full [&>.sr-only]:w-auto",
      horizontal:
        "flex-row items-center has-[>[data-slot=field-content]]:items-start *:data-[slot=field-label]:flex-auto *:data-[slot=field-title]:flex-auto has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-[-3px]",
      responsive:
        "flex-col *:w-full @md/field-group:flex-row @md/field-group:items-center @md/field-group:*:w-auto @md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:*:data-[slot=field-label]:flex-auto @md/field-group:*:data-[slot=field-title]:flex-auto [&>.sr-only]:w-auto @md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-[-3px]",
    },
  },
  defaultVariants: {
    orientation: "vertical",
  },
});

function Field({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof fieldVariants>) {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation}
      className={cn(fieldVariants({ orientation }), className)}
      {...props}
    />
  );
}

function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-content"
      className={cn("group/field-content flex flex-1 flex-col gap-0.5 leading-snug", className)}
      {...props}
    />
  );
}

function FieldLabel({ className, ...props }: React.ComponentProps<typeof Label>) {
  return (
    <Label
      data-slot="field-label"
      className={cn(
        "group/field-label peer/field-label flex w-fit gap-2 leading-snug group-data-disabled/field:opacity-50 has-data-checked:bg-primary/5 has-[>[data-slot=field]]:rounded-surface has-[>[data-slot=field]]:border has-[>[data-slot=field]]:not-has-[:disabled,[data-disabled]]:hover:bg-input/40 has-[>[data-slot=field]]:has-[:focus-visible]:border-ring-soft has-[>[data-slot=field]]:has-[:focus-visible]:focus-ring-soft *:data-[slot=field]:p-2 dark:has-data-checked:bg-primary/10",
        "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col",
        className,
      )}
      {...props}
    />
  );
}

function FieldTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-title"
      className={cn(
        "flex w-fit items-center gap-2 text-xs/relaxed font-medium group-data-disabled/field:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-description"
      className={cn(
        "text-left text-xs/relaxed leading-normal font-normal text-muted-foreground group-has-data-horizontal/field:text-balance [[data-variant=legend]+&]:-mt-1.5",
        "last:mt-0 nth-last-2:-mt-1",
        "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        className,
      )}
      {...props}
    />
  );
}

function FieldSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  children?: React.ReactNode;
}) {
  return (
    <div
      data-slot="field-separator"
      data-content={!!children}
      className={cn(
        "relative -my-2 flex h-5 items-center gap-2 text-xs/relaxed group-data-[variant=outline]/field-group:-mb-2",
        className,
      )}
      {...props}
    >
      {/* Two rules either side of the label, not one rule masked by a fill:
          the label then sits on whatever surface holds it, a Card included. */}
      <Separator className="flex-1" />
      {children && (
        <>
          <span className="shrink-0 text-muted-foreground" data-slot="field-separator-content">
            {children}
          </span>
          <Separator className="flex-1" />
        </>
      )}
    </div>
  );
}

/** How long the row takes to fold away, in ms: the `duration-140` of `FieldError`'s closed state. */
const FOLD_MS = 140;

/**
 * The validation error of one field: it sits inside its `Field`, and the call site ties it to the
 * control with `aria-describedby` and sets `aria-invalid` on that control. `errors` takes
 * `{ message }` objects, drops duplicates, and renders one message as text and several as a list.
 * An operation's error (a failed upload or request) is `ErrorMessage`, not this.
 *
 * The message does not pop in. Its row opens from nothing to its height in 200ms, and the text
 * follows a quarter of the way in, so the fields below slide down instead of jumping. The `Field`'s
 * own gap is folded into the row while it is closed, so mounting it moves nothing.
 *
 * - **Always rendered** (`<FieldError errors={errors} />`): it opens when a message arrives and
 *   folds back in 140ms when the message clears. While it folds, the last message stays on the
 *   page, `aria-hidden` and `inert`, so a screen reader does not read it again; then it is removed.
 * - **Rendered conditionally** (`{error && <FieldError>{error}</FieldError>}`): it still opens,
 *   through `@starting-style`, but it is unmounted with the caller's condition, so it leaves at
 *   once and the fields below close the gap in one step. Render it always to animate the exit.
 *
 * Under `prefers-reduced-motion` the base layer collapses the transitions to a frame: no row or
 * movement, and the exit still completes. The element is a live region (`role="alert"`) that is
 * announced when it is mounted with a message, and again when the message changes.
 */
function FieldError({
  className,
  children,
  errors,
  onTransitionEnd,
  ...props
}: React.ComponentProps<"div"> & {
  /**
   * Validation errors, each with a `message`, as a form library reports them. One message is shown
   * as text, several as a list, and equal ones once. Children take their place.
   */
  errors?: Array<{ message?: string } | undefined>;
}) {
  const content = useMemo(() => {
    if (children) {
      return children;
    }

    if (!errors?.length) {
      return null;
    }

    const uniqueErrors = [...new Map(errors.map((error) => [error?.message, error])).values()];

    if (uniqueErrors?.length == 1) {
      return uniqueErrors[0]?.message;
    }

    return (
      <ul className="ml-4 flex list-disc flex-col gap-1">
        {uniqueErrors.map((error, index) => error?.message && <li key={index}>{error.message}</li>)}
      </ul>
    );
  }, [children, errors]);

  const open = !!content;
  // The last message, kept so that it can stay on the page while the row folds away.
  const lastContent = useRef(content);
  if (content) {
    lastContent.current = content;
  }
  const [exited, setExited] = useState(!open);
  // A message arriving ends a finished exit: adjusted while rendering, not through an effect.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setExited(false);
    }
  }
  const leaving = !open && !exited && !!lastContent.current;

  // `transitionend` ends the exit as soon as the row is shut; the timer is the fallback for when
  // it never comes (a background tab, a transition the browser dropped).
  useEffect(() => {
    if (!leaving) {
      return;
    }
    const timer = setTimeout(() => setExited(true), FOLD_MS * 2);
    return () => clearTimeout(timer);
  }, [leaving]);

  if (!open && !leaving) {
    return null;
  }

  return (
    <div
      role="alert"
      data-slot="field-error"
      data-closed={leaving || undefined}
      aria-hidden={leaving || undefined}
      inert={leaving || undefined}
      onTransitionEnd={(event) => {
        onTransitionEnd?.(event);
        if (
          leaving &&
          event.target === event.currentTarget &&
          event.propertyName === "grid-template-rows"
        ) {
          setExited(true);
        }
      }}
      className={cn(
        "group/field-error grid grid-rows-[1fr] text-xs/relaxed font-normal text-destructive [--field-error-gap:0.5rem] in-data-[slot=field-content]:[--field-error-gap:0.125rem]",
        "transition-[grid-template-rows,margin-top] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
        "starting:-mt-(--field-error-gap) starting:grid-rows-[0fr] data-closed:-mt-(--field-error-gap) data-closed:grid-rows-[0fr] data-closed:duration-140",
        className,
      )}
      {...props}
    >
      <div
        data-slot="field-error-content"
        className={cn(
          "min-h-0 overflow-hidden transition-[opacity,translate] duration-200 delay-50 ease-[cubic-bezier(0.23,1,0.32,1)]",
          "starting:-translate-y-1 starting:opacity-0",
          "group-data-closed/field-error:-translate-y-1 group-data-closed/field-error:opacity-0 group-data-closed/field-error:delay-0 group-data-closed/field-error:duration-100",
        )}
      >
        {open ? content : lastContent.current}
      </div>
    </div>
  );
}

export {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldContent,
  FieldTitle,
};
