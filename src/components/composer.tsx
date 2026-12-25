"use client";

import * as React from "react";
import {
  BoldIcon,
  ChevronDownIcon,
  CodeIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  SendIcon,
  TypeIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "./button.js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "./dropdown-menu.js";
import { InputGroup, InputGroupAddon, InputGroupTextarea } from "./input-group.js";
import { Toggle } from "./toggle.js";

/** A Markdown format the composer's tools apply to the selection. */
type ComposerFormat = "bold" | "italic" | "code" | "list" | "link";

const FORMATS: ComposerFormat[] = ["bold", "italic", "code", "list", "link"];

const FORMAT_ICONS: Record<ComposerFormat, React.ReactNode> = {
  bold: <BoldIcon />,
  italic: <ItalicIcon />,
  code: <CodeIcon />,
  list: <ListIcon />,
  link: <LinkIcon />,
};

const DEFAULT_FORMAT_LABELS: Record<ComposerFormat, string> = {
  bold: "Bold",
  italic: "Italic",
  code: "Code",
  list: "List",
  link: "Link",
};

/** The keys that apply a format with ⌘ or Ctrl, from the textarea. */
const SHORTCUT_KEYS: Partial<Record<ComposerFormat, string>> = {
  bold: "B",
  italic: "I",
  code: "E",
  link: "K",
};
const SHORTCUTS: Record<string, ComposerFormat> = {
  KeyB: "bold",
  KeyI: "italic",
  KeyE: "code",
  KeyK: "link",
};

function isMac() {
  return typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
}
const noSubscription = () => () => undefined;
/** Whether the keys are ⌘ rather than Ctrl. The server and hydration say Ctrl, then the client. */
function useIsMac() {
  return React.useSyncExternalStore(noSubscription, isMac, () => false);
}

/**
 * Markdown on a selection: wraps it, or unwraps it when it is already wrapped. A list prefixes
 * every line the selection touches with `- `, or removes the prefix when all of them have it.
 * Returns the new text and the selection to restore.
 */
function applyFormat(value: string, start: number, end: number, kind: ComposerFormat) {
  const selected = value.slice(start, end);
  const wrap = (open: string, close = open, placeholder = "text") => {
    if (
      value.slice(start - open.length, start) === open &&
      value.slice(end, end + close.length) === close
    ) {
      const next = value.slice(0, start - open.length) + selected + value.slice(end + close.length);
      return { value: next, start: start - open.length, end: end - open.length };
    }
    const inner = selected || placeholder;
    const next = value.slice(0, start) + open + inner + close + value.slice(end);
    return { value: next, start: start + open.length, end: start + open.length + inner.length };
  };
  switch (kind) {
    case "bold":
      return wrap("**");
    case "italic":
      return wrap("_");
    case "code":
      return wrap("`");
    case "link":
      return wrap("[", "](https://)");
    case "list": {
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      const block = value.slice(lineStart, end);
      const lines = block.split("\n");
      const all = lines.every((line) => line.startsWith("- "));
      const nextBlock = lines.map((line) => (all ? line.slice(2) : `- ${line}`)).join("\n");
      const next = value.slice(0, lineStart) + nextBlock + value.slice(end);
      const shift = all ? -2 : 2;
      return {
        value: next,
        start: Math.max(lineStart, start + shift),
        end: end + nextBlock.length - block.length,
      };
    }
  }
}

type ComposerContextValue = {
  value: string;
  setValue: (value: string) => void;
  maxLength: number | undefined;
  disabled: boolean;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  /** The id of the count's description, once a `ComposerCount` is mounted. */
  countId: string | undefined;
  setCountId: (id: string | undefined) => void;
  /** Whether a `ComposerFormatting` is mounted, which turns the shortcuts on. */
  formattable: boolean;
  setFormattable: (formattable: boolean) => void;
  formatting: boolean;
  setFormatting: (formatting: boolean) => void;
  format: (kind: ComposerFormat) => boolean;
  /** How many times the limit has refused text, and how much the last refusal lost. */
  refusal: { times: number; lost: number };
  refuse: (lost: number) => void;
  submit: () => void;
};

const ComposerContext = React.createContext<ComposerContextValue | null>(null);

function useComposer(part: string) {
  const context = React.useContext(ComposerContext);
  if (!context) throw new Error(`${part} must be rendered inside <Composer>.`);
  return context;
}

/**
 * A text composer for a note, a comment or a message: a textarea and a footer that is one row at
 * any width. Built from `InputGroup`, `Button`, `Toggle` and `DropdownMenu`; the parts read the
 * text, the limit and the formatting state from here.
 *
 * The footer folds by the composer's own width, not the window's: under 380px the formatting
 * tools collapse into one menu, and under 300px the send button keeps only its icon. The count is
 * a ring and a `current / max` figure, always visible. Put it in a `Field` with a `FieldLabel`
 * whose `htmlFor` is the `ComposerTextarea`'s `id`.
 */
function Composer({
  className,
  value: valueProp,
  defaultValue,
  onValueChange,
  maxLength,
  formatting: formattingProp,
  defaultFormatting = false,
  onFormattingChange,
  onSubmit,
  disabled = false,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "defaultValue" | "onSubmit"> & {
  /** The text, to control it. Pair it with `onValueChange`. */
  value?: string;
  /** The text an uncontrolled composer starts with. */
  defaultValue?: string;
  /** Runs with the new text on every change: typing, a format and a submit that clears. */
  onValueChange?: (value: string) => void;
  /**
   * The most characters the text may hold. The textarea refuses what does not fit, the count
   * shows it, and a refused key pulses the ring and is announced.
   */
  maxLength?: number;
  /** Whether the formatting tools are shown beside the "Aa" toggle, to control it. */
  formatting?: boolean;
  /** Whether the formatting tools start shown, when `formatting` is not controlled. */
  defaultFormatting?: boolean;
  /** Runs when the reader shows or hides the formatting tools. */
  onFormattingChange?: (formatting: boolean) => void;
  /**
   * Runs with the text when `ComposerSubmit` is pressed. An uncontrolled composer clears
   * afterwards unless this returns `false`, which keeps the text (to show a validation error).
   */
  onSubmit?: (value: string) => boolean | void;
  /** Disables the textarea and every control in the footer. */
  disabled?: boolean;
}) {
  const [valueState, setValueState] = React.useState(defaultValue ?? "");
  const controlled = valueProp !== undefined;
  const value = controlled ? valueProp : valueState;
  const setValue = React.useCallback(
    (next: string) => {
      if (!controlled) setValueState(next);
      onValueChange?.(next);
    },
    [controlled, onValueChange],
  );

  const [formattingState, setFormattingState] = React.useState(defaultFormatting);
  const formatting = formattingProp ?? formattingState;
  const setFormatting = React.useCallback(
    (next: boolean) => {
      if (formattingProp === undefined) setFormattingState(next);
      onFormattingChange?.(next);
    },
    [formattingProp, onFormattingChange],
  );

  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const [countId, setCountId] = React.useState<string | undefined>();
  const [formattable, setFormattable] = React.useState(false);
  const [refusal, setRefusal] = React.useState({ times: 0, lost: 0 });

  // A format replaces the text; the selection it computed is put back once React has drawn that
  // text, and only that text: a controlled parent that rejects or transforms it gets no stray
  // selection later.
  const pending = React.useRef<{ value: string; start: number; end: number } | null>(null);
  React.useLayoutEffect(() => {
    const selection = pending.current;
    const textarea = textareaRef.current;
    if (!selection || !textarea) return;
    pending.current = null;
    if (selection.value !== value) return;
    textarea.setSelectionRange(selection.start, selection.end);
  }, [value]);

  const refuse = React.useCallback(
    (lost: number) => setRefusal((previous) => ({ times: previous.times + 1, lost })),
    [],
  );

  const format = React.useCallback(
    (kind: ComposerFormat) => {
      const textarea = textareaRef.current;
      if (!textarea || textarea.disabled || textarea.readOnly) return false;
      const result = applyFormat(value, textarea.selectionStart, textarea.selectionEnd, kind);
      if (maxLength !== undefined && result.value.length > maxLength) {
        refuse(result.value.length - maxLength);
        return false;
      }
      pending.current = { value: result.value, start: result.start, end: result.end };
      // Through the browser's own editing, so ⌘/Ctrl+Z undoes the format and nothing typed before
      // it: the changed span replaces itself and the input event reaches onChange. Where that
      // is not available (or focus cannot reach the textarea), the value is set directly.
      const previous = document.activeElement as HTMLElement | null;
      let lead = 0;
      while (lead < value.length && value[lead] === result.value[lead]) lead++;
      let tail = 0;
      while (
        tail < value.length - lead &&
        tail < result.value.length - lead &&
        value[value.length - 1 - tail] === result.value[result.value.length - 1 - tail]
      )
        tail++;
      textarea.focus();
      let edited = false;
      if (document.activeElement === textarea && typeof document.execCommand === "function") {
        textarea.setSelectionRange(lead, value.length - tail);
        try {
          edited = document.execCommand(
            "insertText",
            false,
            result.value.slice(lead, result.value.length - tail),
          );
        } catch {
          edited = false;
        }
      }
      if (!edited || textarea.value !== result.value) setValue(result.value);
      // A tool pressed from the keyboard keeps focus in the toolbar; anything else leaves the
      // writer in the textarea.
      if (previous && previous !== textarea && previous.closest("[data-slot=composer-toolbar]")) {
        previous.focus();
      }
      return true;
    },
    [value, maxLength, refuse, setValue],
  );

  const submit = React.useCallback(() => {
    const keep = onSubmit?.(value) === false;
    if (!keep && !controlled && value !== "") setValue("");
  }, [onSubmit, value, controlled, setValue]);

  const context = React.useMemo<ComposerContextValue>(
    () => ({
      value,
      setValue,
      maxLength,
      disabled,
      textareaRef,
      countId,
      setCountId,
      formattable,
      setFormattable,
      formatting,
      setFormatting,
      format,
      refusal,
      refuse,
      submit,
    }),
    [
      value,
      setValue,
      maxLength,
      disabled,
      countId,
      formattable,
      formatting,
      setFormatting,
      format,
      refusal,
      refuse,
      submit,
    ],
  );

  return (
    <ComposerContext.Provider value={context}>
      <InputGroup
        variant="outline"
        data-slot="composer"
        data-disabled={disabled ? "" : undefined}
        // The surface is a Textarea's: the `outline` group. The textarea keeps its own slot, so the
        // field focus and the invalid ring are written against it here, as the group writes them
        // against its control.
        className={cn(
          "h-auto flex-col items-stretch has-[[data-slot=composer-textarea]:focus-visible]:border-focus-edge has-[[data-slot=composer-textarea]:focus-visible]:focus-ring-field has-[[data-slot=composer-textarea][readonly]:focus-visible]:ring-0 has-[[data-slot][aria-invalid=true]]:has-[[data-slot=composer-textarea]:focus-visible]:ring-3 has-[[data-slot][aria-invalid=true]]:has-[[data-slot=composer-textarea]:focus-visible]:ring-destructive/30",
          className,
        )}
        {...props}
      >
        {children}
      </InputGroup>
    </ComposerContext.Provider>
  );
}

/**
 * The composer's textarea: it grows with the text from 72px to 240px, then scrolls. The text,
 * the limit and `disabled` come from `Composer`; pass `id` for the `FieldLabel` and anything a
 * `<textarea>` takes. With `ComposerFormatting` mounted, ⌘/Ctrl+B, I, E and K format the
 * selection.
 */
function ComposerTextarea({
  className,
  onChange,
  onKeyDown,
  onPaste,
  onDrop,
  "aria-describedby": describedBy,
  ref,
  ...props
}: Omit<React.ComponentProps<"textarea">, "value" | "defaultValue" | "maxLength" | "disabled">) {
  const composer = useComposer("ComposerTextarea");
  const { textareaRef, maxLength, refuse } = composer;
  const mac = useIsMac();
  const setRef = React.useCallback(
    (node: HTMLTextAreaElement | null) => {
      textareaRef.current = node;
      if (typeof ref === "function") return ref(node);
      if (ref) ref.current = node;
    },
    [textareaRef, ref],
  );

  // The moment the limit stops the reader: a key, a paste or a drop that the field's
  // `maxLength` is about to drop. Read from the key and clipboard events, which every engine
  // fires; WebKit sends no `beforeinput` for a key that `maxLength` already blocks.
  const check = (target: HTMLTextAreaElement, incoming: number) => {
    if (maxLength === undefined || incoming === 0) return;
    const room = maxLength - (target.value.length - (target.selectionEnd - target.selectionStart));
    if (incoming > room) refuse(incoming - Math.max(0, room));
  };

  return (
    <InputGroupTextarea
      ref={setRef}
      data-slot="composer-textarea"
      value={composer.value}
      maxLength={maxLength}
      disabled={composer.disabled}
      aria-describedby={[describedBy, composer.countId].filter(Boolean).join(" ") || undefined}
      className={cn("max-h-60 min-h-18 overflow-y-auto px-2.5 pt-2.5 pb-1.5", className)}
      onPaste={(event) => {
        onPaste?.(event);
        if (!event.defaultPrevented) {
          check(event.currentTarget, event.clipboardData.getData("text").length);
        }
      }}
      onDrop={(event) => {
        onDrop?.(event);
        if (!event.defaultPrevented) {
          check(event.currentTarget, event.dataTransfer.getData("text").length);
        }
      }}
      onChange={(event) => {
        onChange?.(event);
        composer.setValue(event.target.value);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        // A character or a line break, typed outside an IME's composition and not a shortcut.
        const typed = !event.nativeEvent.isComposing && !event.ctrlKey && !event.metaKey;
        if (typed && (event.key === "Enter" || [...event.key].length === 1)) {
          check(event.currentTarget, event.key === "Enter" ? 1 : event.key.length);
        }
        if (!composer.formattable) return;
        // ⌘ on a Mac, where Ctrl+B, E and K are the text field's own caret keys; Ctrl elsewhere.
        if (!(mac ? event.metaKey : event.ctrlKey) || event.altKey || event.shiftKey) return;
        // By the physical key, so a non-Latin layout formats too.
        const kind = SHORTCUTS[event.code];
        if (!kind) return;
        event.preventDefault();
        composer.format(kind);
      }}
      {...props}
    />
  );
}

/**
 * The composer's footer: one row at any width, under a 1px line of `--input`, the textarea's own edge. It never wraps; it folds by its
 * own width, which it exposes as the `composer` container: under 380px `ComposerFormatting`
 * becomes one menu and under 300px `ComposerSubmit` keeps only its icon. `ComposerFormatting`
 * sits at the start and everything after it at the end.
 */
function ComposerFooter({ className, ...props }: React.ComponentProps<typeof InputGroupAddon>) {
  return (
    <InputGroupAddon
      align="block-end"
      data-slot="composer-footer"
      className={cn(
        "@container/composer cursor-default flex-nowrap justify-end gap-2 border-t border-input p-1 whitespace-nowrap [.border-t]:pt-1",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The formatting control: an "Aa" toggle that shows or hides five Markdown tools (bold, italic,
 * code, list, link) in a toolbar, one tab stop with the arrow keys between the tools. Under 380px
 * of footer the toggle and the tools fold into one menu. A tool formats the textarea's selection
 * and keeps it; mounting this part also turns on the ⌘/Ctrl shortcuts.
 */
function ComposerFormatting({
  className,
  label = "Formatting",
  toggleLabel = "Markdown formatting",
  formatLabels,
  ...props
}: React.ComponentProps<"div"> & {
  /** The accessible name of the toolbar and of the menu that replaces it when narrow. */
  label?: string;
  /** The accessible name of the "Aa" toggle, whose pressed state says whether the tools show. */
  toggleLabel?: string;
  /** The names of the tools, each defaulting to its English name. */
  formatLabels?: Partial<Record<ComposerFormat, string>>;
}) {
  const composer = useComposer("ComposerFormatting");
  const { setFormattable } = composer;
  React.useEffect(() => {
    setFormattable(true);
    return () => setFormattable(false);
  }, [setFormattable]);

  const labels = { ...DEFAULT_FORMAT_LABELS, ...formatLabels };
  const mac = useIsMac();
  const mod = mac ? "⌘" : "Ctrl+";
  const keys = (kind: ComposerFormat) =>
    SHORTCUT_KEYS[kind] ? `${mod}${SHORTCUT_KEYS[kind]}` : undefined;

  const [active, setActive] = React.useState(0);
  const tools = React.useRef<Array<HTMLButtonElement | null>>([]);
  const move = (index: number) => {
    const next = (index + FORMATS.length) % FORMATS.length;
    setActive(next);
    tools.current[next]?.focus();
  };

  return (
    <div
      data-slot="composer-formatting"
      className={cn("me-auto flex min-w-0 items-center", className)}
      {...props}
    >
      {/* Wide: the toggle, and the tools beside it while it is pressed. */}
      <div className="flex min-w-0 items-center gap-0.5 @max-[380px]/composer:hidden">
        <Toggle
          size="sm"
          pressed={composer.formatting}
          onPressedChange={composer.setFormatting}
          disabled={composer.disabled}
          aria-label={toggleLabel}
          className="text-muted-foreground aria-pressed:text-foreground"
        >
          <TypeIcon />
        </Toggle>
        {composer.formatting ? (
          <div
            role="toolbar"
            aria-label={label}
            data-slot="composer-toolbar"
            className="ms-0.5 flex items-center gap-0.5 border-s ps-1 transition-[opacity,translate] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] starting:-translate-x-1.5 starting:opacity-0"
            onKeyDown={(event) => {
              // Next is the reading direction: ArrowLeft in a right-to-left layout.
              const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
              const next = rtl ? "ArrowLeft" : "ArrowRight";
              const back = rtl ? "ArrowRight" : "ArrowLeft";
              if (event.key === next) move(active + 1);
              else if (event.key === back) move(active - 1);
              else if (event.key === "Home") move(0);
              else if (event.key === "End") move(FORMATS.length - 1);
              else return;
              event.preventDefault();
            }}
          >
            {FORMATS.map((kind, index) => (
              <Button
                key={kind}
                ref={(node) => {
                  tools.current[index] = node;
                }}
                variant="ghost"
                size="icon-sm"
                tabIndex={index === active ? 0 : -1}
                disabled={composer.disabled}
                aria-label={labels[kind]}
                aria-keyshortcuts={
                  SHORTCUT_KEYS[kind]
                    ? `${mac ? "Meta" : "Control"}+${SHORTCUT_KEYS[kind]}`
                    : undefined
                }
                title={keys(kind) ? `${labels[kind]} (${keys(kind)})` : labels[kind]}
                className="text-muted-foreground hover:text-foreground [&_svg:not([class*='size-'])]:size-3.5"
                // A press must not take focus from the textarea, or the selection would be lost.
                onMouseDown={(event) => event.preventDefault()}
                onFocus={() => setActive(index)}
                onClick={() => composer.format(kind)}
              >
                {FORMAT_ICONS[kind]}
              </Button>
            ))}
          </div>
        ) : null}
      </div>
      {/* Narrow: one menu holds what the row cannot. */}
      <div className="hidden @max-[380px]/composer:flex">
        <DropdownMenu>
          <DropdownMenuTrigger asChild disabled={composer.disabled}>
            <Button
              variant="ghost"
              size="sm"
              aria-label={label}
              className="text-muted-foreground hover:text-foreground"
            >
              <TypeIcon data-icon="inline-start" />
              <ChevronDownIcon data-icon="inline-end" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            // The format lands on the textarea's selection, so focus goes back there.
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              composer.textareaRef.current?.focus();
            }}
          >
            {FORMATS.map((kind) => (
              <DropdownMenuItem key={kind} onSelect={() => composer.format(kind)}>
                {FORMAT_ICONS[kind]}
                {labels[kind]}
                {keys(kind) ? <DropdownMenuShortcut>{keys(kind)}</DropdownMenuShortcut> : null}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

/**
 * The count: a ring that fills with the text and a `current / max` figure in tabular numbers,
 * both always visible. Muted while there is room, warning in the last tenth (at most the last
 * 20 characters), destructive at the limit. When the limit refuses text the ring pulses once
 * (not under reduced motion). A polite live region speaks as the count enters the last stretch,
 * reaches the limit, or refuses text, never on every keystroke; the textarea is described by
 * `countLabel`. Needs `maxLength` on `Composer`.
 */
function ComposerCount({
  className,
  countLabel = (length, max) => `${length} of ${max} characters`,
  nearLimitLabel = (remaining) =>
    remaining === 1 ? "1 character left" : `${remaining} characters left`,
  limitLabel = (max) => `Character limit of ${max} reached`,
  refusedLabel = (lost, max) =>
    lost > 1
      ? `Limit of ${max} characters: ${lost} characters did not fit`
      : `Limit of ${max} characters`,
  ...props
}: React.ComponentProps<"span"> & {
  /** What describes the textarea: how many characters it holds of how many. */
  countLabel?: (length: number, max: number) => string;
  /** What is announced as the count enters the last stretch. */
  nearLimitLabel?: (remaining: number) => string;
  /** What is announced when the text reaches the limit. */
  limitLabel?: (max: number) => string;
  /** What is announced when the limit refuses typed or pasted text. */
  refusedLabel?: (lost: number, max: number) => string;
}) {
  const composer = useComposer("ComposerCount");
  const { setCountId, refusal } = composer;
  const id = React.useId();
  const max = composer.maxLength;
  React.useEffect(() => {
    if (max === undefined) return;
    setCountId(`${id}-description`);
    return () => setCountId(undefined);
  }, [id, max, setCountId]);

  const length = composer.value.length;
  const remaining = (max ?? 0) - length;
  const near = Math.max(1, Math.min(20, Math.ceil((max ?? 0) * 0.1)));
  const tone = remaining <= 0 ? "limit" : remaining <= near ? "near" : "ok";

  // Spoken when the tone changes or the limit refuses text, not per keystroke.
  const [message, setMessage] = React.useState("");
  // The length when the limit last refused text, while that refusal is what the region says.
  const refusedAt = React.useRef<number | null>(null);
  const previousTone = React.useRef(tone);
  React.useEffect(() => {
    if (previousTone.current === tone || max === undefined) return;
    previousTone.current = tone;
    // A refusal that brought the text to the limit already says so; keep its words.
    if (refusedAt.current !== null && tone === "limit") return;
    refusedAt.current = null;
    setMessage(
      tone === "near" ? nearLimitLabel(remaining) : tone === "limit" ? limitLabel(max) : "",
    );
    // Only the tone's change speaks; the count itself stays quiet.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tone]);

  const dial = React.useRef<HTMLSpanElement>(null);
  const lastRefusal = React.useRef(refusal.times);
  React.useEffect(() => {
    if (refusal.times === lastRefusal.current || max === undefined) return;
    lastRefusal.current = refusal.times;
    refusedAt.current = length;
    setMessage(refusedLabel(refusal.lost, max));
    const element = dial.current;
    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!element || reduce || typeof element.animate !== "function") return;
    element.getAnimations?.().forEach((animation) => animation.cancel());
    element.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.22)" }, { transform: "scale(1)" }],
      { duration: 240, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    );
    // Each refusal pulses once, whatever the words.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refusal]);

  // Text that fits again ends the refusal, so the next one is spoken anew.
  // Text that is removed ends the refusal, so the next one is spoken anew. A paste that partly
  // fit grows the text right after its refusal and must not silence it.
  React.useEffect(() => {
    if (refusedAt.current === null || length >= refusedAt.current) return;
    refusedAt.current = null;
    setMessage("");
  }, [length]);

  if (max === undefined) return null;
  const used = Math.min(1, length / max);
  const radius = 7;
  const circumference = 2 * Math.PI * radius;

  return (
    <span
      data-slot="composer-count"
      data-tone={tone}
      className={cn(
        "flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground tabular-nums data-[tone=limit]:text-destructive data-[tone=near]:text-warning",
        className,
      )}
      {...props}
    >
      <span aria-hidden="true">
        {length}/{max}
      </span>
      <span ref={dial} aria-hidden="true" className="grid">
        <svg width="18" height="18" viewBox="0 0 18 18" className="-rotate-90">
          <circle cx="9" cy="9" r={radius} fill="none" strokeWidth="2" className="stroke-border" />
          <circle
            cx="9"
            cy="9"
            r={radius}
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - used)}
            className="stroke-current transition-[stroke-dashoffset] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]"
          />
        </svg>
      </span>
      <span id={`${id}-description`} className="sr-only">
        {countLabel(length, max)}
      </span>
      <span aria-live="polite" aria-atomic="true" className="sr-only">
        {message}
      </span>
    </span>
  );
}

/**
 * The send button: an icon and a label, and only the icon under 300px of footer (the label stays
 * its accessible name). A press calls `onSubmit` on `Composer` with the text. `type="button"`
 * unless asked.
 */
function ComposerSubmit({
  className,
  children = "Send",
  icon = <SendIcon />,
  type = "button",
  onClick,
  disabled,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "type"> & {
  /** The icon before the label, and all that shows when the footer is narrow. */
  icon?: React.ReactNode;
  /** `button` unless asked, so a composer inside a form does not submit it twice. */
  type?: "button" | "submit" | "reset";
}) {
  const composer = useComposer("ComposerSubmit");
  return (
    <Button
      data-slot="composer-submit"
      type={type}
      size="sm"
      disabled={disabled ?? composer.disabled}
      className={cn(
        "shrink-0 @max-[300px]/composer:w-6 @max-[300px]/composer:px-0 @max-[300px]/composer:has-data-[icon=inline-start]:pl-0",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) composer.submit();
      }}
      {...props}
    >
      <span data-icon="inline-start" className="contents">
        {icon}
      </span>
      <span className="@max-[300px]/composer:sr-only">{children}</span>
    </Button>
  );
}

export {
  Composer,
  ComposerCount,
  ComposerFooter,
  ComposerFormatting,
  ComposerSubmit,
  ComposerTextarea,
  type ComposerFormat,
};
