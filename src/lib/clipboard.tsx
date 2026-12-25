"use client";

import * as React from "react";
import { CheckIcon, CopyIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Copy text and hold a `copied` flag long enough to be read: the shared
 * behaviour of Snippet and CodeBlock. `copied` can be driven from outside, so
 * a parent that copies something else can still borrow the checkmark.
 *
 * Success and failure are separate outcomes. `copied` and `onCopy` happen only
 * when the write resolved; a rejected write, or a browser with no async
 * clipboard (an insecure origin, an old engine), sets `failed` and calls
 * `onCopyError`, so a caller's own fallback can run and nothing claims a copy
 * that did not happen. Both flags clear after `resetAfter`.
 */
function useCopy({
  copied: copiedProp,
  onCopy,
  onCopyError,
  resetAfter = 2000,
}: {
  copied?: boolean;
  onCopy?: (text: string) => void;
  onCopyError?: (error: unknown) => void;
  resetAfter?: number;
} = {}) {
  const [outcome, setOutcome] = React.useState<"copied" | "failed" | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const copy = React.useCallback(
    async (text: string) => {
      let ok = false;
      let error: unknown;
      try {
        if (!navigator.clipboard?.writeText) throw new Error("The clipboard is unavailable");
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch (caught) {
        error = caught;
      }
      if (ok) onCopy?.(text);
      else onCopyError?.(error);
      setOutcome(ok ? "copied" : "failed");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setOutcome(null), resetAfter);
    },
    [onCopy, onCopyError, resetAfter],
  );

  return { copied: copiedProp ?? outcome === "copied", failed: outcome === "failed", copy };
}

/**
 * The copy glyph and the check, stacked in one cell and cross-faded: opacity,
 * scale from a quarter and a 4px blur, so the swap reads as one icon changing
 * its mind rather than two icons trading places.
 */
function CopyIconSwap({ copied, className }: { copied: boolean; className?: string }) {
  const icon =
    "col-start-1 row-start-1 transition-[opacity,scale,filter] duration-200 ease-[cubic-bezier(0.2,0,0,1)]";
  return (
    <span aria-hidden className={cn("grid place-items-center", className)}>
      <CopyIcon className={cn(icon, copied && "scale-25 opacity-0 blur-xs")} />
      <CheckIcon className={cn(icon, !copied && "scale-25 opacity-0 blur-xs")} />
    </span>
  );
}

export { CopyIconSwap, useCopy };
