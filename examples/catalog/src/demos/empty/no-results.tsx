import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@robomous/ui-core";
import { SearchIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const items = ["Option 1", "Option 2", "Option 3"];

/** A filtered list with no matches: explain why it is empty, and let the reader undo the cause. */
export default function NoResults() {
  const [filtered, setFiltered] = useState(true);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {filtered ? (
        <Empty className="border py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchIcon />
            </EmptyMedia>
            <EmptyTitle>No results found</EmptyTitle>
            <EmptyDescription>Try a different search, or clear the filters.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" size="sm" onClick={() => setFiltered(false)}>
              Clear filters
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <>
          <ul className="flex flex-col divide-y rounded-lg border text-sm">
            {items.map((item) => (
              <li key={item} className="px-3 py-2.5">
                {item}
              </li>
            ))}
          </ul>
          <Button
            variant="ghost"
            size="sm"
            className="self-start"
            onClick={() => setFiltered(true)}
          >
            Apply filters
          </Button>
        </>
      )}
    </div>
  );
}
