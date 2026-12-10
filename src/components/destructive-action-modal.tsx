"use client";

import * as React from "react";
import { CircleAlertIcon } from "lucide-react";

import { cn } from "cn";
import { Button } from "./button.js";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog.js";
import { Input } from "./input.js";
import { Spinner } from "./spinner.js";

/**
 * A confirmation for an action that ends something: delete, revoke, rotate,
 * disconnect. Submit stays disabled until the reader types `verificationPhrase`
 * exactly — the friction is the feature. `irreversibleDescription` adds the
 * tinted band that names what cannot be undone; leave it out for an action that
 * can be rolled back, and the gate stays while the band goes.
 *
 * The caller owns `open`: `onConfirm` runs the action, and the caller closes
 * the modal once it settles, or keeps it open with `error` so the reader can
 * retry without losing their place.
 *
 * It is a Dialog with `role="alertdialog"`: a confirmation that interrupts the
 * reader and wants an answer. The typed input, not the least destructive
 * button, takes focus on open, and an outside click still dismisses it (except
 * while `loading`). The gate always reopens empty, however the modal closed.
 */
function DestructiveActionModal({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  irreversibleDescription,
  verificationPhrase,
  verificationLabel,
  confirmLabel,
  cancelLabel = "Cancel",
  onConfirm,
  loading = false,
  error,
  fallbackFocus,
  className,
}: {
  /**
   * Whether the modal is open, when you control it. Pair it with `onOpenChange`; the caller closes
   * it after `onConfirm`.
   */
  open?: boolean;
  /** Whether the modal starts open, when you do not control it. */
  defaultOpen?: boolean;
  /**
   * Runs when the modal asks to open or close: from its trigger, Escape, a click outside or Cancel.
   */
  onOpenChange?: (open: boolean) => void;
  /** The element that opens the modal, usually a destructive Button. */
  trigger?: React.ReactNode;
  /** Title Case, Verb + Noun, a statement: `Delete Project`, never a question. */
  title: React.ReactNode;
  /** The consequence, naming the resource: `<b>atlas-07</b> and its telemetry will be deleted.` */
  description: React.ReactNode;
  /** What cannot be undone, ending in "cannot be undone." Omit it for reversible actions. */
  irreversibleDescription?: React.ReactNode;
  /** The exact text that unlocks submit: the resource's own name when there is one. */
  verificationPhrase: string;
  /** What the phrase is, for the prompt: `project name` reads `type the project name "…"`. */
  verificationLabel?: string;
  /** Matches the title: `Delete Project`. Never `Confirm` or `OK`. */
  confirmLabel: React.ReactNode;
  /** The cancel button's label. */
  cancelLabel?: React.ReactNode;
  /**
   * Runs when the reader confirms with the phrase typed right. It does not close the modal: do that
   * when the action is done.
   */
  onConfirm: () => void;
  /**
   * Blocks the action while it is in flight: both buttons and the input go
   * `aria-disabled` (still focusable, so focus never leaves the modal), the
   * primary spins, and Escape and an outside click wait.
   */
  loading?: boolean;
  /**
   * The failure, verbatim, under the input, announced as an alert. The modal
   * stays open for a retry, and focus returns to the input when it arrives.
   */
  error?: string | globalThis.Error | null;
  /**
   * Where focus goes on close when the confirmed action removed the element that
   * opened the modal, such as the row whose Revoke button opened it: usually the
   * next row's action, or the list's heading once it is empty. A ref, or a
   * function called at close time that returns the element. Cancel, Escape and an
   * outside click still return focus to the opener, which is still there.
   */
  fallbackFocus?: React.RefObject<HTMLElement | null> | (() => HTMLElement | null | undefined);
  className?: string;
}) {
  const message = error instanceof globalThis.Error ? error.message : error;

  return (
    <Dialog open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent
        data-slot="destructive-action-modal"
        role="alertdialog"
        showCloseButton={false}
        fallbackFocus={fallbackFocus}
        // Loading is a commitment in flight: outside clicks and Escape wait.
        onEscapeKeyDown={(event) => loading && event.preventDefault()}
        onInteractOutside={(event) => loading && event.preventDefault()}
        className={cn("gap-0 overflow-hidden p-0 sm:max-w-md", className)}
      >
        {/* The gate lives below the content, which unmounts when the modal
            closes, so it reopens empty however it was closed: by the reader,
            or by the caller setting `open`. */}
        <ConfirmForm
          title={title}
          description={description}
          band={
            irreversibleDescription && (
              <p
                data-slot="destructive-action-modal-band"
                className="flex items-start gap-2 rounded-md bg-destructive/10 px-3 py-2.5 text-destructive dark:bg-destructive/20"
              >
                <CircleAlertIcon aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                <span>{irreversibleDescription}</span>
              </p>
            )
          }
          verificationPhrase={verificationPhrase}
          verificationLabel={verificationLabel}
          confirmLabel={confirmLabel}
          cancelLabel={cancelLabel}
          onConfirm={onConfirm}
          loading={loading}
          message={message}
        />
      </DialogContent>
    </Dialog>
  );
}

function ConfirmForm({
  title,
  description,
  band,
  verificationPhrase,
  verificationLabel,
  confirmLabel,
  cancelLabel,
  onConfirm,
  loading,
  message,
}: Pick<
  React.ComponentProps<typeof DestructiveActionModal>,
  | "title"
  | "description"
  | "verificationPhrase"
  | "verificationLabel"
  | "confirmLabel"
  | "cancelLabel"
  | "onConfirm"
> & {
  /** The tinted band, drawn by the modal; here it only sits in the right place. */
  band: React.ReactNode;
  loading: boolean;
  message: string | null | undefined;
}) {
  const [typed, setTyped] = React.useState("");
  const id = React.useId();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const matches = typed === verificationPhrase;

  // A failure puts the reader back at the input, where it is described and
  // where a retry starts. Loading keeps focus where it was (nothing is
  // `disabled`), so it is there to move.
  const previous = React.useRef({ loading, message });
  React.useEffect(() => {
    const before = previous.current;
    previous.current = { loading, message };
    if (!loading && message && (before.loading || before.message !== message)) {
      inputRef.current?.focus();
    }
  }, [loading, message]);

  // `aria-disabled` keeps a control focusable, so it blocks by hand.
  const blockWhileLoading = (event: React.SyntheticEvent) => {
    if (loading) event.preventDefault();
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (matches && !loading) onConfirm();
      }}
    >
      <div className="flex flex-col gap-4 p-5">
        <DialogHeader className="gap-2">
          <DialogTitle className="text-base font-semibold">{title}</DialogTitle>
          <DialogDescription className="text-foreground/80 *:[b]:font-semibold *:[b]:text-foreground *:[strong]:text-foreground">
            {description}
          </DialogDescription>
        </DialogHeader>
        {band}
        <div className="flex flex-col gap-2">
          <label htmlFor={`${id}-phrase`} translate="no" className="notranslate">
            To confirm, type{verificationLabel ? ` the ${verificationLabel}` : ""}{" "}
            <span className="font-semibold">“{verificationPhrase}”</span>
          </label>
          <Input
            ref={inputRef}
            id={`${id}-phrase`}
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            autoFocus
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            translate="no"
            lang="zxx"
            dir="ltr"
            readOnly={loading}
            aria-disabled={loading || undefined}
            aria-invalid={message ? true : undefined}
            aria-describedby={message ? `${id}-error` : undefined}
            className="notranslate h-8 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
          />
          {message && (
            <p id={`${id}-error`} role="alert" className="text-destructive">
              {message}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 border-t bg-muted/50 px-5 py-3">
        <DialogClose asChild>
          <Button
            variant="outline"
            aria-disabled={loading || undefined}
            onClick={blockWhileLoading}
            className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
          >
            {cancelLabel}
          </Button>
        </DialogClose>
        <Button
          type="submit"
          variant="destructive"
          disabled={!matches && !loading}
          aria-disabled={loading || undefined}
          aria-busy={loading || undefined}
          className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
        >
          {loading && <Spinner data-icon="inline-start" className="size-3.5" />}
          {confirmLabel}
        </Button>
      </div>
    </form>
  );
}

export { DestructiveActionModal };
