"use client";

import * as React from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useKeyboardScrollStop } from "@/hooks/use-keyboard-scroll-stop";
import { Button } from "@/components/button";
import { ButtonGroup } from "@/components/button-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/select";
import { Skeleton } from "@/components/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/tooltip";

const TableFrameContext = React.createContext<{
  titleId: string;
  titled: boolean;
  setTitled: (titled: boolean) => void;
} | null>(null);

/** How a `TableCaption` tells its `Table` its id, so the table's scroll region can be named by it. */
const TableCaptionContext = React.createContext<((id: string | null) => void) | null>(null);

/**
 * The tray a table can sit in: a muted, rounded surface with an optional `TableFrameHeader` above
 * the table, for its name on the left and a status line on the right. The table's card keeps a
 * surface's corner and the tray's is that plus the tray's 8px padding (16px at the default radii),
 * so the two curves share a centre: the one corner derived from what it holds. A
 * `TableFrameTitle` names the table inside it for assistive technology, unless the table carries
 * its own label.
 */
function TableFrame({ className, ...props }: React.ComponentProps<"div">) {
  const titleId = React.useId();
  const [titled, setTitled] = React.useState(false);
  const context = React.useMemo(() => ({ titleId, titled, setTitled }), [titleId, titled]);
  return (
    <TableFrameContext.Provider value={context}>
      <div
        data-slot="table-frame"
        className={cn(
          "flex w-full flex-col rounded-[calc(var(--radius-surface)+8px)] bg-muted/70 p-2 ring-1 ring-foreground/5 has-[>[data-slot=table-frame-header]]:pt-0 dark:bg-muted/40",
          className,
        )}
        {...props}
      />
    </TableFrameContext.Provider>
  );
}

function TableFrameHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="table-frame-header"
      className={cn(
        "flex h-10 items-center justify-between gap-4 px-2 text-[13px]/5 text-muted-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        className,
      )}
      {...props}
    />
  );
}

function TableFrameTitle({ className, id, ...props }: React.ComponentProps<"div">) {
  const frame = React.useContext(TableFrameContext);
  const setTitled = frame?.setTitled;
  React.useEffect(() => {
    if (!setTitled) return;
    setTitled(true);
    return () => setTitled(false);
  }, [setTitled]);
  return (
    <div
      data-slot="table-frame-title"
      id={id ?? frame?.titleId}
      className={cn("truncate", className)}
      {...props}
    />
  );
}

/**
 * A bordered, rounded card around a native table. The card is the scroll container too, so a wide
 * table scrolls inside its own corners instead of taking the page with it. Rows are divided by
 * hairlines only, the header sits on a faintly muted band and reads quieter than the data (muted
 * ink at normal weight, an optional leading icon per column), and a badge in a cell reads at the
 * cell's own size. While the table is wider than its card and no cell holds a control Tab reaches,
 * the card's scroller takes a tab stop of its own, so the arrow keys can scroll it. It is a
 * `region` named like the table: by `aria-label`, `aria-labelledby`, the title of a `TableFrame` or
 * its `TableCaption`. Name a table that can overflow; an unnamed one is focusable but announces
 * nothing about what it holds.
 */
function Table({
  className,
  footer,
  stickyStart = false,
  ...props
}: React.ComponentProps<"table"> & {
  /**
   * What closes the card below the table, outside its horizontal scroller, so it stays in view
   * however far the table is scrolled sideways: DataTable's pager.
   */
  footer?: React.ReactNode;
  /**
   * The table pins columns to its start edge (DataTable's checkbox and first data column). The
   * scroller then fades only its end, and marks itself `data-scrolled` while it is scrolled away
   * from its start, so a pinned column can draw the edge its content slides under.
   */
  stickyStart?: boolean;
}) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const needsStop = useKeyboardScrollStop(containerRef);
  React.useEffect(() => {
    const element = containerRef.current;
    if (!stickyStart || !element) return;
    // Written on the element, not held in state: a scroll re-renders nothing. `scrollLeft` is
    // negative in a right-to-left page, so its magnitude is read.
    const mark = () => element.toggleAttribute("data-scrolled", Math.abs(element.scrollLeft) > 0);
    mark();
    element.addEventListener("scroll", mark, { passive: true });
    return () => {
      element.removeEventListener("scroll", mark);
      element.removeAttribute("data-scrolled");
    };
  }, [stickyStart]);
  const frame = React.useContext(TableFrameContext);
  const labelledBy =
    props["aria-labelledby"] ?? (frame?.titled && !props["aria-label"] ? frame.titleId : undefined);
  const [captionId, setCaptionId] = React.useState<string | null>(null);
  // The table itself is named by its caption natively; the region around it points at the same one.
  const regionLabelledBy =
    labelledBy ?? (props["aria-label"] ? undefined : (captionId ?? undefined));
  const named = Boolean(regionLabelledBy || props["aria-label"]);
  return (
    // The card draws the border and the focus ring; the container inside it
    // scrolls and fades the edge that has more to show. Split in two because
    // a mask erases everything at its element's edges, border and ring included.
    <div
      data-slot="table-card"
      className="relative w-full overflow-hidden rounded-surface border bg-card has-[>[data-slot=table-container]:focus-visible]:focus-ring"
    >
      <div
        ref={containerRef}
        data-slot="table-container"
        // A wide table is a scroll region a keyboard must be able to reach, and it takes the
        // table's own name. One that fits, or whose cells Tab already reaches, adds no tab stop.
        role={named ? "region" : undefined}
        aria-label={props["aria-label"]}
        aria-labelledby={regionLabelledBy}
        tabIndex={needsStop ? 0 : undefined}
        // Stated inline so the overflow the hook reads does not depend on the stylesheet.
        style={{ overflowX: "auto" }}
        className={cn(
          "group/scroller w-full outline-none",
          stickyStart
            ? "supports-[animation-timeline:scroll()]:scroll-fade-e"
            : "supports-[animation-timeline:scroll()]:scroll-fade-x",
        )}
      >
        <TableCaptionContext.Provider value={setCaptionId}>
          <table
            data-slot="table"
            className={cn("w-full caption-bottom text-[13px]/5", className)}
            {...props}
            aria-labelledby={labelledBy}
          />
        </TableCaptionContext.Provider>
      </div>
      {footer}
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("bg-muted/40 [&_tr]:border-b [&_tr]:hover:bg-transparent", className)}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  );
}

/**
 * The closing band for a summary, a mirror of the header: the same faint surface, and the first
 * cell read as the row's label in muted ink, so the figures after it carry the weight.
 */
function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "border-t bg-muted/40 font-medium tabular-nums [&_td]:h-11 [&_td]:py-0 [&_td:first-child]:font-normal [&_td:first-child]:text-muted-foreground [&_tr]:hover:bg-transparent [&>tr]:last:border-b-0",
        className,
      )}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        // No transition: a row is hovered dozens of times a pass down the table,
        // so its tint follows the pointer at once.
        "border-b hover:bg-muted/40 has-aria-expanded:bg-muted/40 data-[state=selected]:bg-muted/70",
        className,
      )}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        // A leading icon sits inline before the label, nudged down to the
        // label's x-height so the two read as one line.
        "h-10 px-3 text-start align-middle font-normal whitespace-nowrap text-muted-foreground first:ps-4 last:pe-4 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:stroke-[1.75] [&_svg:not([class*='size-'])]:size-3.5 [&>svg]:me-2 [&>svg]:inline-block [&>svg]:align-[-0.15em] [&:has([role=checkbox])]:pe-0",
        className,
      )}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "px-3 py-3 align-middle whitespace-nowrap first:ps-4 last:pe-4 [&:has([role=checkbox])]:pe-0 [&_[data-slot=badge]]:h-6 [&_[data-slot=badge]]:px-2.5 [&_[data-slot=badge]]:text-[13px] [&_[data-slot=badge]]:font-normal",
        className,
      )}
      {...props}
    />
  );
}

function TableCaption({ className, id, ...props }: React.ComponentProps<"caption">) {
  const generatedId = React.useId();
  const captionId = id ?? generatedId;
  const setCaptionId = React.useContext(TableCaptionContext);
  React.useEffect(() => {
    if (!setCaptionId) return;
    setCaptionId(captionId);
    return () => setCaptionId(null);
  }, [setCaptionId, captionId]);
  return (
    <caption
      data-slot="table-caption"
      id={captionId}
      className={cn("border-t px-4 py-3 text-start text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

function PagerButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          aria-label={label}
          disabled={disabled}
          onClick={onClick}
          // Dim the glyph, not the button: an opacity would fade the shared
          // border too and break the group's outline.
          className="text-muted-foreground hover:text-foreground disabled:text-muted-foreground/40 disabled:opacity-100 [&_svg]:stroke-[1.75]"
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/**
 * The table's footer when it pages: the range on the left; on the right Rows per page, the
 * page position in a fixed lane, and first / previous / next / last. It is a `<tfoot>`, so it
 * sits inside the table's own frame; `colSpan` should cover every column. With one page or
 * none (`pageCount <= 1`) it is a count only (`total` and `unit`), and `loading` swaps the
 * range and page number for skeletons and disables the pager. The range is a polite live
 * region, so a page change announces itself.
 */
function TablePagination({
  className,
  colSpan = 100,
  page,
  pageCount,
  pageSize,
  total,
  unit = "rows",
  pageSizeOptions = [10, 20, 50, 100],
  onPageChange,
  onPageSizeChange,
  loading = false,
  rowsPerPageLabel = "Rows per page",
  pageLabel = "Page",
  ofLabel = "of",
  paginationLabel = "Pagination",
  firstPageLabel = "First page",
  previousPageLabel = "Previous page",
  nextPageLabel = "Next page",
  lastPageLabel = "Last page",
  ...props
}: Omit<React.ComponentProps<"tfoot">, "children"> & {
  /** How many columns the footer cell spans; it should cover every column of the table. */
  colSpan?: number;
  /** The current page, from 1. */
  page: number;
  /** How many pages there are. With one or none the footer is a count only, with no pager. */
  pageCount: number;
  /** How many rows a page holds; it is the selected value of the rows-per-page select. */
  pageSize: number;
  /** How many rows there are across every page, for the range (`11–20 of 125`) and the count. */
  total: number;
  /** The noun after the count when there is no pager: `3 runs`. */
  unit?: string;
  /** The choices in the rows-per-page select; `pageSize` should be one of them. */
  pageSizeOptions?: number[];
  /** Runs with the page the reader asked for (from 1) when a pager button is pressed. */
  onPageChange?: (page: number) => void;
  /** Runs with the new page size when the reader picks one. The page it lands on is yours to set. */
  onPageSizeChange?: (pageSize: number) => void;
  /**
   * The count is still loading: the range and the page number become skeletons and the pager is
   * disabled, so the reader cannot page toward a total that is not known yet.
   */
  loading?: boolean;
  /** The words beside the rows-per-page select, and its accessible name. */
  rowsPerPageLabel?: string;
  /** The word before the page position (`Page 2 of 13`). */
  pageLabel?: string;
  /** The word between a position and its total, in the range and in the page position. */
  ofLabel?: string;
  /** The accessible name of the group of four pager buttons. */
  paginationLabel?: string;
  /** The name, and tooltip, of the button that goes to the first page. */
  firstPageLabel?: string;
  /** The name, and tooltip, of the button that goes to the previous page. */
  previousPageLabel?: string;
  /** The name, and tooltip, of the button that goes to the next page. */
  nextPageLabel?: string;
  /** The name, and tooltip, of the button that goes to the last page. */
  lastPageLabel?: string;
}) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const paged = pageCount > 1;
  const first = page <= 1;
  const last = page >= pageCount;

  return (
    <tfoot
      data-slot="table-pagination"
      className={cn("border-t bg-muted/40 tabular-nums", className)}
      {...props}
    >
      <tr>
        <td colSpan={colSpan} className="h-12 px-4 py-0">
          <div className="flex items-center justify-between gap-4">
            <div aria-live="polite" className="flex items-center gap-1 text-muted-foreground">
              {loading ? (
                <Skeleton className="h-3.5 w-24 rounded-mark bg-muted-foreground/20" />
              ) : paged ? (
                <>
                  <span className="text-foreground">
                    {from}–{to}
                  </span>
                  {ofLabel}
                  <span className="text-foreground">{total}</span>
                </>
              ) : (
                <>
                  <span className="text-foreground">{total}</span>
                  {unit}
                </>
              )}
            </div>
            {paged || loading ? (
              <TooltipProvider>
                <div className="flex items-center gap-5 text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <span>{rowsPerPageLabel}</span>
                    <Select
                      value={String(pageSize)}
                      onValueChange={(value) => onPageSizeChange?.(Number(value))}
                    >
                      <SelectTrigger aria-label={rowsPerPageLabel} className="text-foreground">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent align="end">
                        {pageSizeOptions.map((option) => (
                          <SelectItem key={option} value={String(option)}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {/* A fixed lane, so the pager doesn't shift as the page number grows a digit. */}
                  <div className="flex w-24 shrink-0 items-center justify-end gap-1">
                    {pageLabel}
                    {loading ? (
                      <Skeleton className="h-3.5 w-12 shrink-0 rounded-mark bg-muted-foreground/20" />
                    ) : (
                      <>
                        <span className="text-foreground">{page}</span>
                        {ofLabel}
                        <span className="text-foreground">{pageCount}</span>
                      </>
                    )}
                  </div>
                  <ButtonGroup aria-label={paginationLabel}>
                    <PagerButton
                      label={firstPageLabel}
                      disabled={loading || first}
                      onClick={() => onPageChange?.(1)}
                    >
                      <ChevronsLeftIcon />
                    </PagerButton>
                    <PagerButton
                      label={previousPageLabel}
                      disabled={loading || first}
                      onClick={() => onPageChange?.(page - 1)}
                    >
                      <ChevronLeftIcon />
                    </PagerButton>
                    <PagerButton
                      label={nextPageLabel}
                      disabled={loading || last}
                      onClick={() => onPageChange?.(page + 1)}
                    >
                      <ChevronRightIcon />
                    </PagerButton>
                    <PagerButton
                      label={lastPageLabel}
                      disabled={loading || last}
                      onClick={() => onPageChange?.(pageCount)}
                    >
                      <ChevronsRightIcon />
                    </PagerButton>
                  </ButtonGroup>
                </div>
              </TooltipProvider>
            ) : null}
          </div>
        </td>
      </tr>
    </tfoot>
  );
}

export {
  TableFrame,
  TableFrameHeader,
  TableFrameTitle,
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
  TablePagination,
};
