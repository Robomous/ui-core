import * as React from "react";
import { cn } from "@/lib/utils";

import { Button } from "@/components/button";
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "lucide-react";

/**
 * The landmark is named "Pagination". A page with two pagers names each one with its own
 * `aria-label`: `aria-label="Results pages"`.
 */
function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      aria-label="Pagination"
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  );
}

function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex items-center gap-1", className)}
      {...props}
    />
  );
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />;
}

type PaginationLinkProps = {
  /** Marks the link for the current page: it is outlined and carries `aria-current="page"`. */
  isActive?: boolean;
  /**
   * The step is unavailable, as Previous on the first page: it is dimmed, takes no pointer or
   * keyboard activation, leaves the tab order and is announced with `aria-disabled`. An anchor has
   * no `disabled` attribute, so this is how a link is muted without losing its `href`.
   */
  disabled?: boolean;
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">;

function PaginationLink({
  className,
  isActive,
  disabled = false,
  size = "icon",
  onClick,
  ...props
}: PaginationLinkProps) {
  return (
    <Button
      asChild
      variant={isActive ? "outline" : "ghost"}
      size={size}
      className={cn(disabled && "pointer-events-none opacity-50", className)}
    >
      <a
        aria-current={isActive ? "page" : undefined}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        data-slot="pagination-link"
        data-active={isActive}
        onClick={(event) => {
          if (disabled) {
            event.preventDefault();
            return;
          }
          onClick?.(event);
        }}
        {...props}
      />
    </Button>
  );
}

function PaginationPrevious({
  className,
  text = "Previous",
  ...props
}: React.ComponentProps<typeof PaginationLink> & {
  /**
   * The visible label. The default is named "Go to previous page" or "Go to next page"; a custom
   * one is its own name.
   */
  text?: string;
}) {
  return (
    <PaginationLink
      // The name must contain the visible label (WCAG 2.5.3): the default
      // label is in "Go to previous page", a custom one is the name itself.
      aria-label={text === "Previous" ? "Go to previous page" : text}
      size="default"
      className={cn("pl-2!", className)}
      {...props}
    >
      <ChevronLeftIcon data-icon="inline-start" />
      <span className="hidden sm:block">{text}</span>
    </PaginationLink>
  );
}

function PaginationNext({
  className,
  text = "Next",
  ...props
}: React.ComponentProps<typeof PaginationLink> & {
  /**
   * The visible label. The default is named "Go to previous page" or "Go to next page"; a custom
   * one is its own name.
   */
  text?: string;
}) {
  return (
    <PaginationLink
      // The name must contain the visible label (WCAG 2.5.3): the default
      // label is in "Go to next page", a custom one is the name itself.
      aria-label={text === "Next" ? "Go to next page" : text}
      size="default"
      className={cn("pr-2!", className)}
      {...props}
    >
      <span className="hidden sm:block">{text}</span>
      <ChevronRightIcon data-icon="inline-end" />
    </PaginationLink>
  );
}

function PaginationEllipsis({
  className,
  label = "More pages",
  ...props
}: React.ComponentProps<"span"> & {
  /** The `sr-only` text that names the ellipsis: the pages it stands for. */
  label?: string;
}) {
  return (
    <span
      data-slot="pagination-ellipsis"
      className={cn(
        "flex size-7 items-center justify-center [&_svg:not([class*='size-'])]:size-3.5",
        className,
      )}
      {...props}
    >
      <MoreHorizontalIcon aria-hidden />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
};
