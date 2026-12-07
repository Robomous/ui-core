import { Button, ButtonGroup, ButtonGroupText } from "@robomous/ui-core";
import { ChevronLeftIcon, ChevronRightIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const TOTAL = 12;

/** Two icon buttons welded around a read-only counter. */
export default function Overview() {
  const [page, setPage] = useState(3);

  return (
    <ButtonGroup aria-label="Pagination">
      <Button
        variant="outline"
        size="icon"
        aria-label="Previous page"
        disabled={page === 1}
        onClick={() => setPage((current) => current - 1)}
      >
        <ChevronLeftIcon />
      </Button>
      <ButtonGroupText className="tabular-nums">
        Page {page} / {TOTAL}
      </ButtonGroupText>
      <Button
        variant="outline"
        size="icon"
        aria-label="Next page"
        disabled={page === TOTAL}
        onClick={() => setPage((current) => current + 1)}
      >
        <ChevronRightIcon />
      </Button>
    </ButtonGroup>
  );
}
