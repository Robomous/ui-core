import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { CircleAlertIcon, ExternalLinkIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const errorMessageVariants = cva(
  "flex items-start gap-1.5 font-normal text-destructive [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-3 [&_a:hover]:text-foreground",
  {
    variants: {
      /** The text size of the message, with its icon scaled to match: `sm`, `default` or `lg`. */
      size: {
        sm: "text-[0.6875rem]/4 [&>svg]:mt-0.5 [&>svg]:size-3",
        default: "text-xs/relaxed [&>svg]:mt-[0.2rem] [&>svg]:size-3.5",
        lg: "text-sm/6 [&>svg]:mt-[0.3rem] [&>svg]:size-4",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

/** A failure with a way out: what went wrong, then a link to the next step. */
interface ErrorDetail {
  message: string;
  /** The link's words, a named next step: `Contact support`, `Reconnect GitHub`. */
  action?: string;
  /**
   * Where the link goes. An absolute `http(s)` URL opens in a new tab, announced as such; a path
   * such as `/settings` opens in the same tab.
   */
  link?: string;
}

/** Only an absolute `http(s)` or protocol-relative URL leaves the app; a path stays in it. */
const isExternalUrl = (url: string) => /^(?:https?:)?\/\//i.test(url);

/**
 * An operation's error: one sentence in the destructive ink behind an alert icon, for a failed
 * upload or a request that did not go through. It is tied to no field. The validation error of one
 * field, under its control, is `FieldError` inside a `Field`, wired with `aria-describedby`.
 * Named `ErrorMessage` rather than `Error`, which would shadow the global
 * constructor in every file that imports it. With no visible `label`, the
 * word "Error" is still read out first, so the sentence never arrives without
 * its status.
 */
function ErrorMessage({
  className,
  size = "default",
  label,
  errorLabel = "Error:",
  learnMoreLabel = "Learn more",
  newTabLabel = "(opens in a new tab)",
  error,
  children,
  ...props
}: React.ComponentProps<"p"> &
  VariantProps<typeof errorMessageVariants> & {
    /** A visible lead-in: `Upload`. A colon and a space are added after it. */
    label?: React.ReactNode;
    /** The `sr-only` word read ahead of the message when there is no visible `label`. */
    errorLabel?: string;
    /** The link's words when the `error` detail gives no `action`. */
    learnMoreLabel?: string;
    /** The `sr-only` note after a link that opens in a new tab. */
    newTabLabel?: string;
    /** A message string, a thrown `Error`, or a message with a follow-up link. Children win. */
    error?: string | globalThis.Error | ErrorDetail;
  }) {
  // A thrown Error's `message` is not enumerable, so it is read, not spread.
  const detail: ErrorDetail | undefined =
    typeof error === "string" || error instanceof globalThis.Error
      ? { message: typeof error === "string" ? error : error.message }
      : error;

  const external = detail?.link ? isExternalUrl(detail.link) : false;

  return (
    <p
      data-slot="error-message"
      data-size={size}
      role="alert"
      className={cn(errorMessageVariants({ size }), className)}
      {...props}
    >
      <CircleAlertIcon aria-hidden className="shrink-0" />
      <span className="min-w-0 text-pretty">
        {label ? (
          <span className="font-medium">{label}: </span>
        ) : (
          <span className="sr-only">{errorLabel} </span>
        )}
        {children ?? detail?.message}
        {!children && detail?.link && (
          <>
            {" "}
            <a
              href={detail.link}
              {...(external && { target: "_blank", rel: "noopener noreferrer" })}
              className="inline-flex items-center gap-0.5"
            >
              <span>
                {detail.action ?? learnMoreLabel}
                {external && (
                  <>
                    {" "}
                    <span className="sr-only">{newTabLabel}</span>
                  </>
                )}
              </span>
              {external && <ExternalLinkIcon aria-hidden className="size-[0.9em]" />}
            </a>
          </>
        )}
      </span>
    </p>
  );
}

export { ErrorMessage, errorMessageVariants };
