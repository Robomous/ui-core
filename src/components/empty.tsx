"use client";

/**
 * Empty: the panel that says what is missing and what to do about it. Beside the message,
 * `EmptyGhost` draws the dashed silhouette of the content to come, which the reader can fill by
 * hand: a file dropped on it, a record (`EmptyDragItem`) dragged onto one of its slots
 * (`EmptyGhostSlot`), or a key in `Empty`'s `shortcuts`. The interaction is
 * `src/behaviors/empty-drop.ts`; this file is the anatomy, the props and the look.
 */
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { GripVerticalIcon } from "lucide-react";
import { cn } from "@/lib/utils";

import {
  arrive,
  claim,
  createDragTracker,
  dragKind,
  focusAfterRemoval,
  guardFileDrops,
  isClaimed,
  RECORD_TYPE,
  shortcutFor,
  sortFiles,
  startRecordDrag,
  type Shortcuts,
} from "../behaviors/empty-drop.js";
import { Button } from "./button.js";

/** Keys `Empty` hears while focus is inside it, by `KeyboardEvent.key`. A letter matches either case. */
type EmptyShortcuts = Shortcuts<React.KeyboardEvent<HTMLDivElement>>;

function Empty({
  className,
  shortcuts,
  onKeyDown,
  ...props
}: React.ComponentProps<"div"> & {
  /**
   * Keys that do what a button in the empty state does, heard while focus is inside it:
   * `{ n: createProject, Backspace: undo }`. A key is ignored while the reader types in a field,
   * with ⌘, Ctrl or Alt held, when it repeats, or when a handler inside already took it. Show the
   * key beside its button with `Kbd`, so a sighted reader can find it.
   */
  shortcuts?: EmptyShortcuts;
}) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-4 rounded-surface border-dashed px-6 py-16 text-center text-balance",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        const run = shortcutFor(event, shortcuts);
        if (!run) return;
        event.preventDefault();
        run(event);
      }}
      {...props}
    />
  );
}

function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-header"
      className={cn("flex max-w-sm flex-col items-center gap-1", className)}
      {...props}
    />
  );
}

const emptyMediaVariants = cva(
  "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      /**
       * `default` leaves the media bare, for an illustration; `icon` sets a glyph on a muted tile.
       */
      variant: {
        default: "bg-transparent",
        icon: "flex size-8 shrink-0 items-center justify-center rounded-control bg-muted text-foreground [&_svg:not([class*='size-'])]:size-4",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function EmptyMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof emptyMediaVariants>) {
  return (
    <div
      data-slot="empty-icon"
      data-variant={variant}
      className={cn(emptyMediaVariants({ variant, className }))}
      {...props}
    />
  );
}

function EmptyTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-title"
      className={cn("font-heading text-lg/6.5 font-medium tracking-tight", className)}
      {...props}
    />
  );
}

function EmptyDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-description"
      className={cn(
        "text-xs/relaxed text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        className,
      )}
      {...props}
    />
  );
}

function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn(
        "flex w-full max-w-sm min-w-0 flex-col items-center gap-2 text-xs/relaxed text-balance",
        className,
      )}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------ the silhouette */

/** The layout of the content to come, which the silhouette copies slot for slot. */
type EmptyGhostShape = "cards" | "rows" | "tiles" | "table";

const emptyGhostVariants = cva("min-w-0 text-left", {
  variants: {
    /**
     * The layout of the content the silhouette stands in for: `cards` is a two-column grid of
     * cards, `rows` a list, `tiles` a three-column grid of small places (docks, seats, bays), and
     * `table` a table's header and rows inside one frame.
     */
    shape: {
      cards: "grid grid-cols-2 gap-2",
      rows: "flex flex-col",
      tiles: "grid grid-cols-3 gap-2",
      table: "flex flex-col rounded-surface border border-dashed",
    },
  },
  defaultVariants: {
    shape: "cards",
  },
});

const emptyGhostSlotVariants = cva(
  "relative min-w-0 border-dashed transition-[opacity,border-color,background-color] duration-150 ease-out data-filled:border-solid data-filled:bg-card data-over:border-solid data-over:border-muted-foreground data-over:bg-muted/60",
  {
    variants: {
      shape: {
        cards: "flex h-19 flex-col justify-between rounded-surface border p-3",
        rows: "flex h-10 items-center gap-4 rounded-control border-b px-3",
        tiles: "flex h-20 flex-col justify-between rounded-surface border p-2",
        table: "flex h-10 items-center gap-4 border-b px-3 last:border-b-0",
      },
    },
    defaultVariants: {
      shape: "cards",
    },
  },
);

/** How many slots each shape draws when the caller passes none. */
const DEFAULT_SLOTS: Record<EmptyGhostShape, number> = { cards: 4, rows: 4, tiles: 6, table: 2 };

const EmptyGhostContext = React.createContext<{ shape: EmptyGhostShape; list: boolean }>({
  shape: "cards",
  list: false,
});

const bar =
  "h-1.5 rounded-[calc(var(--radius-mark)/2)] bg-muted transition-opacity duration-150 ease-out";

/** A no-break space: read as nothing, but it changes a live region's text. */
const NBSP = String.fromCharCode(0xa0);

/** The bars a generated slot draws, so it reads as the content's outline and not as a box. */
function GhostBars({ shape, index }: { shape: EmptyGhostShape; index: number }) {
  if (shape === "cards")
    return (
      <div className="flex flex-col gap-2">
        <div className={cn(bar, "w-2/3")} />
        <div className={cn(bar, "w-1/3")} />
      </div>
    );
  if (shape === "tiles") return <div className={cn(bar, "mt-auto w-1/2")} />;
  return (
    <>
      <div className={cn(bar, "w-14")} />
      <div className={cn(bar, index % 2 ? "w-24" : "w-16")} />
      <div className={cn(bar, "ml-auto w-10")} />
    </>
  );
}

/** The drag handlers a caller may pass to a drop target; each runs before the target's own. */
type DragHandlers = Pick<
  React.DOMAttributes<HTMLDivElement>,
  "onDragEnter" | "onDragOver" | "onDragLeave" | "onDrop"
>;

/** One ref from the part's own and the caller's. */
function useMergedRef<T>(own: React.RefObject<T | null>, ref: React.Ref<T> | undefined) {
  return React.useCallback(
    (node: T | null) => {
      own.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [own, ref],
  );
}

function useDropTarget({
  files,
  records,
  onFiles,
  onRecord,
  caller,
}: {
  files: boolean;
  records: boolean;
  onFiles: (dataTransfer: DataTransfer) => void;
  onRecord: (value: string) => void;
  caller: DragHandlers;
}) {
  const [over, setOver] = React.useState(false);
  const [tracker] = React.useState(() => createDragTracker(setOver));
  React.useEffect(() => (files ? guardFileDrops() : undefined), [files]);
  React.useEffect(() => () => tracker.reset(), [tracker]);
  const takes = (dataTransfer: DataTransfer | null) => {
    const kind = dragKind(dataTransfer);
    return (kind === "files" && files) || (kind === "record" && records) ? kind : null;
  };
  return {
    over,
    handlers: {
      onDragEnter: (event: React.DragEvent<HTMLDivElement>) => {
        caller.onDragEnter?.(event);
        if (takes(event.dataTransfer)) tracker.enter(event.target);
      },
      onDragOver: (event: React.DragEvent<HTMLDivElement>) => {
        caller.onDragOver?.(event);
        const kind = takes(event.dataTransfer);
        if (!kind || isClaimed(event.nativeEvent)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = kind === "files" ? "copy" : "move";
      },
      onDragLeave: (event: React.DragEvent<HTMLDivElement>) => {
        caller.onDragLeave?.(event);
        tracker.leave(event.target);
      },
      onDrop: (event: React.DragEvent<HTMLDivElement>) => {
        caller.onDrop?.(event);
        tracker.reset();
        const kind = takes(event.dataTransfer);
        if (!kind || isClaimed(event.nativeEvent)) return;
        event.preventDefault();
        claim(event.nativeEvent);
        if (kind === "files") onFiles(event.dataTransfer);
        else onRecord(event.dataTransfer.getData(RECORD_TYPE));
      },
    },
  };
}

const defaultRejectedLabel = (names: string[], accept: string | undefined) => {
  const types = (accept ?? "")
    .split(",")
    .map((token) => token.trim())
    .filter(Boolean);
  const what = names.join(", ");
  return types.length
    ? `${what} was not added. This takes ${types.join(" or ")} files.`
    : `${what} was not added.`;
};

function EmptyGhost({
  className,
  shape = "cards",
  slots,
  targets = 1,
  hint,
  accept,
  onFileDrop,
  onFileReject,
  onRecordDrop,
  rejectedLabel = defaultRejectedLabel,
  children,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  onDragEnter,
  onDragOver,
  onDragLeave,
  onDrop,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof emptyGhostVariants> & {
    /**
     * How many slots the silhouette draws when it has no children: 4 `cards`, 4 `rows`, 6
     * `tiles`, 2 `table` rows. Draw as many as fill the space the content will take.
     */
    slots?: number;
    /**
     * How many of the first drawn slots a drop fills; they light up while a file is over the
     * silhouette. Only for a drawn silhouette: with `EmptyGhostSlot` children, each slot shows
     * its own drop.
     */
    targets?: number;
    /**
     * What appears in the lit slots while a file is over the silhouette: "Your project, here".
     * Only for a drawn silhouette, like `targets`.
     */
    hint?: React.ReactNode;
    /**
     * The files the silhouette takes, as `<input accept>` writes them: `".yaml,.yml"`. Left out,
     * it takes every file.
     */
    accept?: string;
    /** Called with the dropped files that match `accept`. Setting it makes the silhouette a drop target for files. */
    onFileDrop?: (files: File[]) => void;
    /** Called with the dropped files that don't match `accept`, after they are announced. */
    onFileReject?: (files: File[]) => void;
    /** Called with the key of a record (`EmptyDragItem`'s `value`) dropped on the silhouette. */
    onRecordDrop?: (value: string) => void;
    /**
     * The sentence a screen reader hears when files are rejected. The English default names the
     * files and what `accept` takes; replace it to translate.
     */
    rejectedLabel?: (names: string[], accept: string | undefined) => string;
  }) {
  const shapeKey = shape ?? "cards";
  const list = children !== undefined && children !== null && children !== false;
  const files = Boolean(onFileDrop || onFileReject);
  const [message, setMessage] = React.useState("");
  const { over, handlers } = useDropTarget({
    files,
    records: Boolean(onRecordDrop),
    onFiles: (dataTransfer) => {
      const { accepted, rejected } = sortFiles(dataTransfer.files, accept);
      const next = rejected.length
        ? rejectedLabel(
            rejected.map((file) => file.name),
            accept,
          )
        : "";
      // The same sentence twice would leave the region unchanged and unspoken, so a repeat
      // gains (or loses) a trailing no-break space, which is read the same.
      setMessage((last) => (next && last === next ? next + NBSP : next));
      if (accepted.length) onFileDrop?.(accepted);
      if (rejected.length) onFileReject?.(rejected);
    },
    onRecord: (value) => onRecordDrop?.(value),
    caller: { onDragEnter, onDragOver, onDragLeave, onDrop },
  });
  const count = Math.max(0, slots ?? DEFAULT_SLOTS[shapeKey]);

  let generated: React.ReactNode = null;
  if (!list) {
    const slotClass = (i: number) =>
      cn(
        emptyGhostSlotVariants({ shape: shapeKey }),
        "group-data-over/empty-ghost:border-solid group-data-over/empty-ghost:border-muted-foreground",
        i < targets && "group-data-over/empty-ghost:bg-muted/60",
      );
    const slot = (i: number) => (
      <div
        key={i}
        data-slot="empty-ghost-slot"
        data-target={i < targets ? "" : undefined}
        className={slotClass(i)}
      >
        <div
          className={cn(
            "contents",
            i < targets && hint ? "*:group-data-over/empty-ghost:opacity-0" : undefined,
          )}
        >
          <GhostBars shape={shapeKey} index={i} />
        </div>
        {i < targets && hint ? (
          <span className="absolute inset-x-3 top-1/2 -translate-y-1/2 truncate text-xs font-medium text-foreground opacity-0 transition-opacity duration-150 ease-out group-data-over/empty-ghost:opacity-100">
            {hint}
          </span>
        ) : null}
      </div>
    );
    generated =
      shapeKey === "table" ? (
        <>
          <div className="flex h-10 items-center gap-4 border-b border-dashed px-3">
            <div className={cn(bar, "w-10")} />
            <div className={cn(bar, "w-14")} />
            <div className={cn(bar, "w-12")} />
          </div>
          {Array.from({ length: count }, (_, i) => slot(i))}
        </>
      ) : (
        Array.from({ length: count }, (_, i) => slot(i))
      );
  }

  return (
    <div
      data-slot="empty-ghost"
      data-shape={shapeKey}
      data-over={over ? "" : undefined}
      className={cn(
        "group/empty-ghost w-full min-w-0 animate-in fill-mode-both delay-60 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] fade-in-0",
        className,
      )}
      {...handlers}
      {...props}
    >
      <EmptyGhostContext.Provider value={{ shape: shapeKey, list }}>
        {list ? (
          <div
            data-slot="empty-ghost-list"
            role="list"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            className={emptyGhostVariants({ shape: shapeKey })}
          >
            {children}
          </div>
        ) : (
          <div
            data-slot="empty-ghost-list"
            aria-hidden
            className={cn(
              emptyGhostVariants({ shape: shapeKey }),
              // The silhouette fades toward the bottom: the slots a drop fills sit at the top, whole.
              "mask-b-from-45% mask-b-to-125%",
            )}
          >
            {generated}
          </div>
        )}
      </EmptyGhostContext.Provider>
      {files ? (
        <span role="status" className="sr-only">
          {message}
        </span>
      ) : null}
    </div>
  );
}

function EmptyGhostSlot({
  className,
  filled = false,
  onRecordDrop,
  ref,
  onDragEnter,
  onDragOver,
  onDragLeave,
  onDrop,
  ...props
}: React.ComponentProps<"div"> & {
  /**
   * Whether content has landed in the slot. It turns solid, and when it turns from `false` to
   * `true` it pops into place once (not under reduced motion).
   */
  filled?: boolean;
  /**
   * Called with the key of a record (`EmptyDragItem`'s `value`) dropped on the slot. Setting it
   * makes an empty slot a drop target; a filled one takes nothing.
   */
  onRecordDrop?: (value: string) => void;
}) {
  const { shape, list } = React.useContext(EmptyGhostContext);
  const own = React.useRef<HTMLDivElement>(null);
  const setRef = useMergedRef(own, ref);
  const wasFilled = React.useRef(filled);
  const { over, handlers } = useDropTarget({
    files: false,
    records: Boolean(onRecordDrop) && !filled,
    onFiles: () => {},
    onRecord: (value) => onRecordDrop?.(value),
    caller: { onDragEnter, onDragOver, onDragLeave, onDrop },
  });

  // The arrival plays on the change to filled, never on mount: content already there doesn't pop.
  React.useLayoutEffect(() => {
    if (filled && !wasFilled.current && own.current) arrive(own.current);
    wasFilled.current = filled;
  }, [filled]);

  return (
    <div
      ref={setRef}
      data-slot="empty-ghost-slot"
      data-filled={filled ? "" : undefined}
      data-over={over ? "" : undefined}
      role={list ? "listitem" : undefined}
      className={cn(emptyGhostSlotVariants({ shape }), "text-xs", className)}
      {...handlers}
      {...props}
    />
  );
}

function EmptyDragItem({
  className,
  value,
  onDragStart,
  children,
  ref,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "value" | "asChild"> & {
  /** The key of the record it carries: what a slot's or the silhouette's `onRecordDrop` receives. */
  value: string;
}) {
  const own = React.useRef<HTMLButtonElement | null>(null);
  const setRef = useMergedRef(own, ref);
  // A record usually leaves once it is placed; if it held focus, the next one takes it.
  React.useLayoutEffect(() => {
    const el = own.current;
    if (!el) return;
    return () =>
      focusAfterRemoval(el, el.closest('[data-slot="empty"]'), '[data-slot="empty-drag-item"]');
  }, []);

  return (
    <Button
      ref={setRef}
      data-slot="empty-drag-item"
      variant="outline"
      size="sm"
      draggable
      className={cn("cursor-grab active:cursor-grabbing", className)}
      onDragStart={(event) => {
        startRecordDrag(event.dataTransfer, value);
        onDragStart?.(event);
      }}
      {...props}
    >
      <GripVerticalIcon data-icon="inline-start" />
      {children}
    </Button>
  );
}

export {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
  EmptyMedia,
  EmptyGhost,
  EmptyGhostSlot,
  EmptyDragItem,
  type EmptyGhostShape,
  type EmptyShortcuts,
};
