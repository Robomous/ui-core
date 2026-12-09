import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@robomous/ui-core";

/** With no known page count, offer only the two directions, and name them with `text`. */
export default function PrevNext() {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="?before=201" text="Newer" />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="?after=300" text="Older" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
