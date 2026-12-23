"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronsDownUpIcon, ChevronsUpDownIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { useKeyboardScrollStop } from "@/hooks/use-keyboard-scroll-stop";
import { CopyIconSwap, useCopy } from "@/lib/clipboard";
import { Button } from "./button.js";

const snippetVariants = cva(
  "flex w-fit max-w-full min-w-64 items-center gap-2 rounded-control border py-1 pr-1 pl-3 font-mono text-xs/5",
  {
    variants: {
      /**
       * The snippet's colours. `default` is bordered on the page colour, `inverted` is a soft
       * surface one step toward `muted` in light and in dark (it was the foreground colour as a
       * fill before 0.7), and `info`, `success`, `warning` and `error` use their status roles.
       */
      variant: {
        default: "border-border bg-background text-foreground",
        inverted: "border-border/85 bg-muted/60 text-foreground",
        info: "border-transparent bg-info-surface text-info",
        success: "border-transparent bg-success-surface text-success",
        warning: "border-transparent bg-warning-surface text-warning",
        error: "border-transparent bg-destructive/10 text-destructive dark:bg-destructive/20",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

/** The icon buttons beside the text: the snippet's own ink, a little quieter until hovered. */
const ACTION =
  "shrink-0 self-center rounded-[max(0px,var(--radius-control)-5px)] text-inherit opacity-70 hover:bg-current/10 hover:text-inherit hover:opacity-100 group-data-[overflow=truncate-middle]/snippet:self-start";

const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const OPEN_MS = 260;
const CLOSE_MS = 190;

/** The last words that stay visible after the cut: the end of a command is where its flags are. */
function cutMiddle(line: string) {
  const words = line.split(" ");
  // Two words when they are short, one when they are long, so the head always keeps some room.
  const two = words.slice(-2).join(" ").length <= 24;
  const keep = Math.min(two ? 2 : 1, words.length - 1);
  return {
    head: words.slice(0, words.length - keep).join(" "),
    tail: words.slice(words.length - keep).join(" "),
  };
}

/**
 * The state of a command cut in the middle: whether any line is actually cut, whether it is open,
 * and the height animation between the two. The box grows from its current height to its wrapped
 * height; on the way back the text stays wrapped until the box has closed, so nothing reflows
 * mid-motion. Reduced motion skips the animation and swaps the layout at once. `content` is the
 * text shown: a new text can be cut or not without the box changing size, so it is measured again.
 */
function useTruncateMiddle(content: string) {
  const boxRef = React.useRef<HTMLPreElement>(null);
  const [expanded, setExpanded] = React.useState(false);
  const [wrapped, setWrapped] = React.useState(false);
  const [cut, setCut] = React.useState(false);
  const growFrom = React.useRef<number | null>(null);
  const animation = React.useRef<Animation | undefined>(undefined);

  // Whether a line is cut. A short command gets no expand button. Measured only while the
  // one-line layout is showing: a wrapped box has nothing to cut.
  React.useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box || wrapped) return;
    // The box held its collapsed height through the last frame of the closing animation; the
    // one-line layout is committed now, so it can size itself again.
    box.style.height = "";
    let live = true;
    const measure = () => {
      if (!live) return;
      setCut(
        Array.from(box.querySelectorAll<HTMLElement>("[data-cut]")).some(
          (part) => part.scrollWidth > part.clientWidth + 1,
        ),
      );
    };
    measure();
    // A web font that arrives late changes how wide the command is.
    void document.fonts?.ready.then(measure);
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    resize?.observe(box);
    return () => {
      live = false;
      resize?.disconnect();
    };
  }, [wrapped, content]);

  function heightWhenWrapped(box: HTMLElement) {
    const previous = box.style.height;
    box.style.height = "auto";
    const height = box.getBoundingClientRect().height;
    box.style.height = previous;
    return height;
  }

  /** The height of the one-line layout, read now: the width may have changed since it was last shown. */
  function heightWhenCollapsed(box: HTMLElement) {
    const height = box.style.height;
    const wrappedAttribute = box.getAttribute("data-wrapped");
    box.style.height = "";
    box.removeAttribute("data-wrapped");
    const collapsed = box.getBoundingClientRect().height;
    if (wrappedAttribute !== null) box.setAttribute("data-wrapped", wrappedAttribute);
    box.style.height = height;
    return collapsed;
  }

  function run(box: HTMLElement, from: number, to: number, ms: number, done: () => void) {
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof box.animate !== "function" || from === to) return done();
    box.style.height = `${to}px`;
    const running = box.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: ms,
      easing: EASE_OUT,
    });
    running.onfinish = done;
    animation.current = running;
  }

  const toggle = () => {
    const box = boxRef.current;
    if (!box) return;
    const next = !expanded;
    const from = box.getBoundingClientRect().height;
    animation.current?.cancel();
    box.style.height = `${from}px`;
    setExpanded(next);
    if (next && wrapped) {
      // Reopened mid-collapse: the text is still wrapped, so grow back from here.
      run(box, from, heightWhenWrapped(box), OPEN_MS, () => (box.style.height = ""));
    } else if (next) {
      // Wrap first; the layout effect below grows the box from the height it had.
      growFrom.current = from;
      setWrapped(true);
    } else {
      // The box keeps its collapsed height until the one-line layout has committed, so no frame
      // shows the wrapped text at full height.
      run(box, from, heightWhenCollapsed(box), CLOSE_MS, () => setWrapped(false));
    }
  };

  React.useLayoutEffect(() => {
    const box = boxRef.current;
    const from = growFrom.current;
    if (!box || !wrapped || from === null) return;
    growFrom.current = null;
    run(box, from, heightWhenWrapped(box), OPEN_MS, () => (box.style.height = ""));
  }, [wrapped]);

  React.useEffect(() => () => animation.current?.cancel(), []);

  return { boxRef, expanded, wrapped, cut, toggle };
}

/** `overflow="scroll"`: one line per command, scrolled sideways under an edge fade. */
function ScrollText({
  lines,
  prompt,
  label,
  labelledby,
}: {
  lines: string[];
  prompt: boolean;
  label?: string;
  labelledby?: string;
}) {
  const preRef = React.useRef<HTMLPreElement>(null);
  const needsStop = useKeyboardScrollStop(preRef);
  return (
    <pre
      ref={preRef}
      // Only text that overflows is a scroll region: it takes a name and a tab stop together,
      // and while it fits it is plain text, since a name on a generic element is not allowed.
      role={needsStop ? "region" : undefined}
      aria-label={
        needsStop && !labelledby ? (label ?? (prompt ? "Command" : "Snippet")) : undefined
      }
      aria-labelledby={needsStop ? labelledby : undefined}
      tabIndex={needsStop ? 0 : undefined}
      data-overflowing={needsStop || undefined}
      // Stated inline so the overflow the hook reads does not depend on the stylesheet.
      style={{ overflowX: "auto" }}
      className={cn(
        "min-w-0 flex-1 rounded-mark py-1 font-[inherit] whitespace-pre outline-none focus-visible:focus-ring",
        // No scrollbar: a classic one drew a grey bar under the command. It still scrolls by
        // trackpad, touch and, once it overflows, the keyboard (it is then a named tab stop).
        "no-scrollbar",
        // The edge fades instead: with scroll timelines, each edge while there is more beyond it;
        // without, the end edge while the command overflows. Keyboard focus shows it whole.
        "supports-[animation-timeline:scroll()]:scroll-fade-x focus-visible:mask-none",
        "not-supports-[animation-timeline:scroll()]:data-overflowing:not-focus-visible:mask-r-from-[calc(100%-min(12%,2.5rem))]",
      )}
    >
      {lines.map((line, index) => (
        <div key={index}>
          {prompt && (
            <span aria-hidden className="opacity-60 select-none">
              ${" "}
            </span>
          )}
          {line}
        </div>
      ))}
    </pre>
  );
}

/**
 * `overflow="truncate-middle"`: each line is cut in the middle, and an expand button opens the
 * whole command in place. The text stays whole in the DOM, so a screen reader and a text
 * selection get all of it; nothing scrolls, so nothing needs a tab stop of its own.
 */
function MiddleText({
  lines,
  prompt,
  expandLabel,
}: {
  lines: string[];
  prompt: boolean;
  expandLabel: string;
}) {
  const { boxRef, expanded, wrapped, cut, toggle } = useTruncateMiddle(lines.join("\n"));
  const id = React.useId();
  // The button outlives the cut while it has focus: collapsing a command the container now holds
  // whole would otherwise remove the button the reader just pressed and drop focus to `<body>`.
  const [focused, setFocused] = React.useState(false);
  return (
    <>
      <pre
        ref={boxRef}
        id={id}
        data-wrapped={wrapped || undefined}
        className="group/command min-w-0 flex-1 overflow-hidden py-1 font-[inherit]"
      >
        {lines.map((line, index) => {
          const { head, tail } = cutMiddle(line);
          return (
            <div
              key={index}
              className={cn(
                "flex min-w-0 whitespace-pre group-data-wrapped/command:block group-data-wrapped/command:break-words group-data-wrapped/command:whitespace-pre-wrap",
                // A continuation line hangs under the command, past the prompt.
                prompt &&
                  "group-data-wrapped/command:pl-[4ch] group-data-wrapped/command:-indent-[2ch]",
              )}
            >
              {prompt && (
                <span aria-hidden className="shrink-0 opacity-60 select-none">
                  ${" "}
                </span>
              )}
              <span
                data-cut
                className="min-w-[9ch] shrink-100 overflow-hidden text-ellipsis whitespace-pre group-data-wrapped/command:contents group-data-wrapped/command:whitespace-pre-wrap"
              >
                {head}
              </span>
              {tail && (
                <span
                  data-cut
                  className="max-w-[70%] shrink-0 overflow-hidden text-ellipsis whitespace-pre group-data-wrapped/command:contents group-data-wrapped/command:whitespace-pre-wrap"
                >
                  {" "}
                  {tail}
                </span>
              )}
            </div>
          );
        })}
      </pre>
      {(cut || wrapped || focused) && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-expanded={expanded}
          aria-controls={id}
          aria-label={expandLabel}
          className={ACTION}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onClick={toggle}
        >
          {expanded ? <ChevronsDownUpIcon /> : <ChevronsUpDownIcon />}
        </Button>
      )}
    </>
  );
}

/**
 * A command the reader is meant to run, with its copy button. The `$` prompt
 * is drawn by the component and never copied, so `text` is the bare command;
 * an array is a short multi-line block, copied joined by newlines.
 */
function Snippet({
  className,
  variant = "default",
  overflow = "scroll",
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  text,
  prompt = true,
  copyText,
  copied,
  onCopy,
  onCopyError,
  copyLabel = "Copy to clipboard",
  copiedLabel = "Copied",
  copyFailedLabel = "Copy failed",
  expandLabel = "Show the full command",
  ...props
}: Omit<React.ComponentProps<"div">, "children" | "onCopy"> &
  VariantProps<typeof snippetVariants> & {
    /** The command to show and copy: a string, or an array of lines for a short block. */
    text: string | string[];
    /**
     * What a command wider than the snippet does. `scroll` keeps one line and scrolls it
     * sideways, under an edge fade. `truncate-middle` cuts each line in the middle, so its start
     * and its end both show, and an expand button opens the whole command in place.
     */
    overflow?: "scroll" | "truncate-middle";
    /**
     * Names the command for assistive technology while it overflows and takes a tab stop (a
     * `region`). Defaults to "Command", or "Snippet" without the prompt. Pass it to tell several
     * snippets on a page apart; it names the scrolling text, not the container. Only
     * `overflow="scroll"` scrolls, so only it uses this.
     */
    "aria-label"?: string;
    /** The id of the element that names the scrolling text. Use it instead of `aria-label`. */
    "aria-labelledby"?: string;
    /** The `$` before each line. Turn it off for anything that is not a shell command. */
    prompt?: boolean;
    /** What lands on the clipboard, when it differs from what is shown. */
    copyText?: string;
    /** Drive the checkmark from outside, for a parent that copies something else. */
    copied?: boolean;
    /** Runs with the copied text once the clipboard accepted it, never when the write failed. */
    onCopy?: (text: string) => void;
    /**
     * Runs when the copy did not happen: the write was rejected, or the browser has no async
     * clipboard (an insecure origin). The button stays unchecked and "Copied" is not announced.
     */
    onCopyError?: (error: unknown) => void;
    /** The copy button's accessible name. Name it by what it copies when a page has several. */
    copyLabel?: string;
    /** What the polite live region announces after a successful copy. */
    copiedLabel?: string;
    /** What the polite live region announces when the copy failed. */
    copyFailedLabel?: string;
    /**
     * The expand button's name (`overflow="truncate-middle"`). It does not change when the command
     * opens: `aria-expanded` says which state it is in.
     */
    expandLabel?: string;
  }) {
  const lines = Array.isArray(text) ? text : [text];
  const copy = useCopy({ copied, onCopy, onCopyError });

  return (
    <div
      data-slot="snippet"
      data-variant={variant}
      data-overflow={overflow}
      className={cn(
        snippetVariants({ variant }),
        "group/snippet data-[overflow=truncate-middle]:items-start",
        className,
      )}
      {...props}
    >
      {overflow === "truncate-middle" ? (
        <MiddleText lines={lines} prompt={prompt} expandLabel={expandLabel} />
      ) : (
        <ScrollText lines={lines} prompt={prompt} label={ariaLabel} labelledby={ariaLabelledby} />
      )}
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={copyLabel}
        data-copied={copy.copied || undefined}
        className={cn(ACTION, "data-copied:opacity-100")}
        onClick={() => copy.copy(copyText ?? lines.join("\n"))}
      >
        <CopyIconSwap copied={copy.copied} />
      </Button>
      <span aria-live="polite" className="sr-only">
        {copy.copied ? copiedLabel : copy.failed ? copyFailedLabel : ""}
      </span>
    </div>
  );
}

export { Snippet, snippetVariants };
