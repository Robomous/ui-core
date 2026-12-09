import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@robomous/ui-core";
import { useState, type MouseEvent } from "react";

const PAGES = [1, 2, 3, 4, 5];

/** Page links with the current one marked; Previous and Next are muted at the ends. */
export default function Overview() {
  const [page, setPage] = useState(2);

  function goTo(next: number) {
    return (event: MouseEvent) => {
      event.preventDefault();
      setPage(next);
    };
  }

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href={`?page=${page - 1}`}
            onClick={goTo(Math.max(1, page - 1))}
            aria-disabled={page === 1}
            tabIndex={page === 1 ? -1 : undefined}
            className={page === 1 ? "pointer-events-none opacity-50" : undefined}
          />
        </PaginationItem>
        {PAGES.map((item) => (
          <PaginationItem key={item}>
            <PaginationLink href={`?page=${item}`} onClick={goTo(item)} isActive={item === page}>
              {item}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            href={`?page=${page + 1}`}
            onClick={goTo(Math.min(PAGES.length, page + 1))}
            aria-disabled={page === PAGES.length}
            tabIndex={page === PAGES.length ? -1 : undefined}
            className={page === PAGES.length ? "pointer-events-none opacity-50" : undefined}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
