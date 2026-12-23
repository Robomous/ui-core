"use client";

import * as React from "react";
import { FileCodeIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { useScrollOverflow } from "@/hooks/use-keyboard-scroll-stop";
import { CopyIconSwap, useCopy } from "@/lib/clipboard";
import { Button } from "./button.js";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select.js";

/** One version of the block for a language switcher. */
interface CodeBlockVariant {
  /** The switcher's label: `Python`, `TypeScript`, `cURL`. */
  label: string;
  code: string;
  language?: string;
  filename?: string;
}

const KEYWORDS = new Set(
  (
    "import from export default function return const let var if else for while do switch case " +
    "break continue async await class extends new this super typeof instanceof in of as type " +
    "interface enum implements public private readonly static try catch finally throw yield " +
    "def lambda pass raise except with global nonlocal elif not and or is del assert print " +
    "true false null undefined None True False void echo then fi done esac local"
  ).split(" "),
);

type Token = {
  kind: "plain" | "comment" | "string" | "number" | "keyword" | "fn" | "tag";
  text: string;
};

// The one place a component names palette steps: syntax hues are categorical, not roles
// (DESIGN, *The palette*, #113). Changing a step re-runs the contrast check in
// tests/theme/tokens.test.ts; a second file that names a step fails the guard there.
const TOKEN_CLASS: Record<Token["kind"], string> = {
  plain: "",
  comment: "text-muted-foreground italic",
  string: "text-emerald-700 dark:text-emerald-400",
  number: "text-sky-700 dark:text-sky-400",
  keyword: "text-pink-700 dark:text-pink-400",
  fn: "text-violet-700 dark:text-violet-400",
  tag: "text-sky-700 dark:text-sky-400",
};

const HASH_COMMENTS = new Set([
  "py",
  "python",
  "sh",
  "bash",
  "shell",
  "zsh",
  "yaml",
  "yml",
  "toml",
  "rb",
  "ruby",
]);

/**
 * The highlighter's pattern, one per comment syntax, compiled once. `matchAll` works on a copy of
 * the regex it is given, so sharing one global pattern between lines (and renders) is safe: its
 * own `lastIndex` is never touched.
 */
function tokenPattern(comment: string) {
  return new RegExp(
    [
      `(${comment})`,
      String.raw`("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\`(?:\\.|[^\`\\])*\`)`,
      String.raw`(\b\d[\d_]*(?:\.\d+)?\b)`,
      String.raw`(<\/?[A-Za-z][\w.-]*)`,
      String.raw`([A-Za-z_$][\w$]*)(?=\s*\()`,
      String.raw`([A-Za-z_$][\w$]*)`,
    ].join("|"),
    "g",
  );
}

const HASH_PATTERN = tokenPattern(String.raw`#.*`);
const SLASH_PATTERN = tokenPattern(String.raw`\/\/.*|\/\*.*?\*\/`);

/**
 * A small, line-at-a-time highlighter: comments, strings, numbers, keywords,
 * calls and JSX tags. It is deliberately not a parser — a string or comment
 * that spans lines colours its first line only — because a code sample should
 * not ship a grammar engine. A block that needs exact highlighting passes
 * `highlight={false}` and pre-rendered lines through `renderLine`.
 */
function tokenize(line: string, language?: string): Token[] {
  const pattern = HASH_COMMENTS.has(language ?? "") ? HASH_PATTERN : SLASH_PATTERN;
  const tokens: Token[] = [];
  let last = 0;
  for (const match of line.matchAll(pattern)) {
    if (match.index > last) tokens.push({ kind: "plain", text: line.slice(last, match.index) });
    const [text, isComment, isString, isNumber, isTag, isFn] = match;
    let kind: Token["kind"] = "plain";
    if (isComment) kind = "comment";
    else if (isString) kind = "string";
    else if (isNumber) kind = "number";
    else if (isTag) kind = "tag";
    else if (KEYWORDS.has(text)) kind = "keyword";
    else if (isFn) kind = "fn";
    tokens.push({ kind, text });
    last = match.index + text.length;
  }
  if (last < line.length) tokens.push({ kind: "plain", text: line.slice(last) });
  return tokens;
}

/**
 * Multi-line source for the reader to scan or paste: a filename header with a
 * copy button, line numbers, and three ways to point at lines — `highlightLines`
 * for the ones under discussion, `addedLines`/`removedLines` for a change, and
 * `referenceable` to make every line number a link to its line. `variants`
 * turns the header into a language switcher (`switcher="tabs"` for tabs).
 *
 * The removed lines stay in the copy, marked; what lands on the clipboard is
 * the code with the removed lines dropped, so a pasted diff runs.
 */
function CodeBlock({
  className,
  code = "",
  language,
  filename,
  variants,
  switcher = "select",
  showLineNumbers = true,
  highlightLines = [],
  addedLines = [],
  removedLines = [],
  referenceable = false,
  highlight = true,
  renderLine,
  actions,
  copyLabel = "Copy code",
  copiedLabel = "Copied",
  copyFailedLabel = "Copy failed",
  languageLabel = "Language",
  sourceLabel,
  lineLabel = (line) => `Line ${line}`,
  addedLabel = "Added:",
  removedLabel = "Removed:",
  id: idProp,
  ...props
}: Omit<React.ComponentProps<"figure">, "children"> & {
  /** The source to show; with `variants`, each entry carries its own. */
  code?: string;
  /** Picks the comment syntax for the highlighter: `tsx`, `py`, `bash`, `json`… */
  language?: string;
  /** The name shown in the header. Each entry of `variants` can carry its own. */
  filename?: string;
  /** One entry per language. An empty list renders the block with no switcher. */
  variants?: CodeBlockVariant[];
  /** `select` puts a picker in the header; `tabs` puts every variant in a row above the block. */
  switcher?: "select" | "tabs";
  /** Draws a gutter of line numbers, which `referenceable` and the line props refer to. */
  showLineNumbers?: boolean;
  /** 1-based line numbers. Highlight only what is under discussion. */
  highlightLines?: number[];
  /** 1-based line numbers drawn as added, for a diff. They stay in the copy. */
  addedLines?: number[];
  /**
   * 1-based line numbers drawn as removed, for a diff. They are left out of what is copied, so a
   * pasted diff runs.
   */
  removedLines?: number[];
  /** Every line number becomes a link to `#<id>-L<n>`; the targeted line highlights. */
  referenceable?: boolean;
  /** Colours the code by token. Turn it off for plain text, or when `renderLine` does it. */
  highlight?: boolean;
  /** Renders a line yourself — for output from a real highlighter. */
  renderLine?: (line: string, index: number) => React.ReactNode;
  /** Extra controls at the header's trailing edge, ahead of the copy button. */
  actions?: React.ReactNode;
  /** The accessible name of the copy button, which holds only an icon. */
  copyLabel?: string;
  /** What the polite live region announces after a successful copy. */
  copiedLabel?: string;
  /** What the polite live region announces when the copy failed (a rejected write, no clipboard). */
  copyFailedLabel?: string;
  /** The accessible name of the language picker or the tab row of `variants`. */
  languageLabel?: string;
  /**
   * The accessible name of the code while it overflows and becomes a scroll region. It defaults to
   * the filename followed by "source", or "Code" without a filename.
   */
  sourceLabel?: string;
  /** The accessible name of a line number's link in a `referenceable` block, from the line number. */
  lineLabel?: (line: number) => string;
  /** The `sr-only` text ahead of an added line, with its punctuation: `Added:`. */
  addedLabel?: string;
  /** The `sr-only` text ahead of a removed line, with its punctuation: `Removed:`. */
  removedLabel?: string;
}) {
  const reactId = React.useId();
  const id = idProp ?? `code${reactId.replace(/[^\w-]/g, "")}`;
  const [selected, setVariantIndex] = React.useState(0);
  // An empty list is no switcher at all, and a list that shrank under the
  // selection selects its last entry rather than nothing.
  const switchable = variants !== undefined && variants.length > 0;
  const variantIndex = switchable ? Math.min(selected, variants.length - 1) : 0;
  const variant = switchable ? variants[variantIndex] : undefined;
  const source = (variant?.code ?? code).replace(/\n$/, "");
  const lang = variant?.language ?? language;
  const name = variant?.filename ?? filename;
  const lines = source.split("\n");
  const copy = useCopy();
  const preRef = React.useRef<HTMLPreElement>(null);
  const { overflows, needsStop } = useScrollOverflow(preRef);

  const isDiff = addedLines.length > 0 || removedLines.length > 0;
  const copyText = lines.filter((_, index) => !removedLines.includes(index + 1)).join("\n");

  const header = name || (switchable && switcher === "select") || actions;
  // Concentric with the figure's surface corner: 7px in from its corner on its own (1px of border
  // and `top-1.5 right-1.5`), 5px from its end in the header row (the border and `pr-1`).
  const copyButton = (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={copyLabel}
      data-copied={copy.copied || undefined}
      className={cn(
        "text-muted-foreground data-copied:text-success",
        header
          ? "rounded-[max(0px,var(--radius-surface)-5px)]"
          : "rounded-[max(0px,var(--radius-surface)-7px)]",
      )}
      onClick={() => copy.copy(copyText)}
    >
      <CopyIconSwap copied={copy.copied} />
    </Button>
  );

  const tabs = switchable && switcher === "tabs";

  // The tab row, drawn above the header row. With a header it goes inside the figcaption, so
  // the figcaption stays the first child of the figure (HTML allows it only first or last);
  // without one it is the figure's own first child.
  const tablist = tabs && (
    <div
      role="tablist"
      aria-label={languageLabel}
      className="flex items-center gap-1 border-b p-1"
      onKeyDown={(event) => {
        // A shortcut that holds a modifier (Alt+ArrowLeft is "back") is not ours.
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        // One tab stop for the row; the arrows, Home and End move along it
        // and select as they go, as a tablist does.
        const last = variants.length - 1;
        const next = {
          ArrowRight: variantIndex === last ? 0 : variantIndex + 1,
          ArrowLeft: variantIndex === 0 ? last : variantIndex - 1,
          Home: 0,
          End: last,
        }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        setVariantIndex(next);
        event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
      }}
    >
      {variants.map((item, index) => (
        <button
          // Labels need not be unique, so the position is the identity.
          key={index}
          id={`${id}-tab-${index}`}
          type="button"
          role="tab"
          aria-selected={index === variantIndex}
          // One panel serves every tab and is labelled by the selected one,
          // so only the selected tab controls it.
          aria-controls={index === variantIndex ? `${id}-panel` : undefined}
          tabIndex={index === variantIndex ? 0 : -1}
          onClick={() => setVariantIndex(index)}
          className="h-6 rounded-[max(0px,var(--radius-surface)-5px)] px-2 font-medium text-muted-foreground transition-colors duration-150 ease-out outline-none hover:text-foreground focus-visible:focus-ring aria-selected:bg-muted aria-selected:text-foreground"
        >
          {item.label}
        </button>
      ))}
    </div>
  );

  return (
    <figure
      id={id}
      data-slot="code-block"
      className={cn(
        "relative flex flex-col overflow-hidden rounded-surface border bg-background text-xs has-[>pre:focus-visible]:focus-ring",
        className,
      )}
      {...props}
    >
      {!header && tablist}
      {header ? (
        <figcaption className="flex flex-col">
          {tablist}
          <div className="flex h-9 items-center gap-2 border-b pr-1 pl-3">
            {name && (
              <>
                <FileCodeIcon aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
                <span className="min-w-0 truncate font-mono text-muted-foreground">{name}</span>
              </>
            )}
            <span className="ml-auto flex items-center gap-1">
              {actions}
              {switchable && switcher === "select" && (
                <Select
                  value={String(variantIndex)}
                  onValueChange={(value) => setVariantIndex(Number(value))}
                >
                  <SelectTrigger
                    size="sm"
                    aria-label={languageLabel}
                    className="border-0 bg-transparent shadow-none hover:bg-muted dark:bg-transparent"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="end" position="popper">
                    {variants.map((item, index) => (
                      <SelectItem key={index} value={String(index)}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              {copyButton}
            </span>
          </div>
        </figcaption>
      ) : (
        <span className="absolute top-1.5 right-1.5 z-10">{copyButton}</span>
      )}
      <pre
        ref={preRef}
        // A tab panel is always a tab stop (APG: focus it when nothing inside is focusable) and is
        // named by its tab. Otherwise the code is a scroll region only while it overflows and holds
        // nothing Tab already reaches (a referenceable block's line links): it takes a role, a name
        // and a tab stop together, and while it fits it is plain text, since a name on a generic
        // element is not allowed.
        tabIndex={tabs || needsStop ? 0 : undefined}
        {...(tabs
          ? {
              id: `${id}-panel`,
              role: "tabpanel",
              "aria-labelledby": `${id}-tab-${variantIndex}`,
            }
          : needsStop
            ? { role: "region", "aria-label": sourceLabel ?? (name ? `${name} source` : "Code") }
            : {})}
        data-overflowing={overflows || undefined}
        // Stated inline so the overflow the hook reads does not depend on the stylesheet.
        style={{ overflowX: "auto" }}
        className={cn(
          "py-3 font-mono text-xs/5 outline-none",
          // No scrollbar: a classic one drew a grey bar under the last line. It still scrolls by
          // trackpad, touch and the keyboard (a tab stop, or the line links it holds).
          "no-scrollbar",
          // The edge fades instead: with scroll timelines, each edge while there is more beyond it;
          // without, the end edge while a line overflows. Keyboard focus shows it whole.
          "supports-[animation-timeline:scroll()]:scroll-fade-x focus-visible:mask-none",
          "not-supports-[animation-timeline:scroll()]:data-overflowing:not-focus-visible:mask-r-from-[calc(100%-min(12%,2.5rem))]",
          !header && "pr-12",
        )}
      >
        <code className="grid min-w-max">
          {lines.map((line, index) => {
            const n = index + 1;
            const added = addedLines.includes(n);
            const removed = removedLines.includes(n);
            const marked = highlightLines.includes(n);
            return (
              <span
                key={index}
                id={referenceable ? `${id}-L${n}` : undefined}
                data-line={n}
                data-highlighted={marked || undefined}
                data-diff={added ? "added" : removed ? "removed" : undefined}
                className={cn(
                  "flex pr-4 pl-3",
                  marked && "bg-info/10 shadow-[inset_2px_0_0_var(--color-info)]",
                  added && "bg-success/10 shadow-[inset_2px_0_0_var(--color-success)]",
                  removed && "bg-destructive/10 shadow-[inset_2px_0_0_var(--color-destructive)]",
                  referenceable &&
                    "scroll-mt-12 target:bg-warning/15 target:shadow-[inset_2px_0_0_var(--color-warning)]",
                  // A row of links is 24px tall, so each number is a 24px target that
                  // overlaps no neighbour (WCAG 2.5.8); the other blocks keep 20px.
                  referenceable && showLineNumbers && "leading-6",
                )}
              >
                {showLineNumbers &&
                  (referenceable ? (
                    <a
                      href={`#${id}-L${n}`}
                      aria-label={lineLabel(n)}
                      className="w-8 shrink-0 pr-4 text-right text-muted-foreground tabular-nums select-none hover:text-foreground"
                    >
                      {n}
                    </a>
                  ) : (
                    <span
                      aria-hidden
                      className="w-8 shrink-0 pr-4 text-right text-muted-foreground tabular-nums select-none"
                    >
                      {n}
                    </span>
                  ))}
                {isDiff && (
                  <span
                    aria-hidden
                    className={cn(
                      "w-4 shrink-0 select-none",
                      added && "text-success",
                      removed && "text-destructive",
                    )}
                  >
                    {added ? "+" : removed ? "-" : " "}
                  </span>
                )}
                {removed && <span className="sr-only">{removedLabel} </span>}
                {added && <span className="sr-only">{addedLabel} </span>}
                <span className="whitespace-pre">
                  {renderLine
                    ? renderLine(line, index)
                    : highlight
                      ? tokenize(line, lang).map((token, i) =>
                          token.kind === "plain" ? (
                            token.text
                          ) : (
                            <span key={i} className={TOKEN_CLASS[token.kind]}>
                              {token.text}
                            </span>
                          ),
                        )
                      : line}
                  {/* An empty line still takes its height. */}
                  {line === "" && !renderLine ? " " : null}
                </span>
              </span>
            );
          })}
        </code>
      </pre>
      <span aria-live="polite" className="sr-only">
        {copy.copied ? copiedLabel : copy.failed ? copyFailedLabel : ""}
      </span>
    </figure>
  );
}

export { CodeBlock };
export type { CodeBlockVariant };
