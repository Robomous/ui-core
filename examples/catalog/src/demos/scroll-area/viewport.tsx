import { Button, ScrollArea } from "@robomous/ui-core";
import { useRef, useState } from "react";

const lines = Array.from({ length: 30 }, (_, index) => `Build step ${index + 1} finished`);

/**
 * `viewportRef` reaches the element that scrolls, and `onViewportScroll` hears it. `ref` and
 * `onScroll` stay on the root, which never scrolls.
 */
export default function Viewport() {
  const viewport = useRef<HTMLDivElement>(null);
  const [atBottom, setAtBottom] = useState(false);

  return (
    <div className="flex w-64 flex-col gap-2">
      <ScrollArea
        aria-label="Build log"
        className="h-40 rounded-lg border"
        viewportRef={viewport}
        onViewportScroll={(event) => {
          const { scrollTop, clientHeight, scrollHeight } = event.currentTarget;
          setAtBottom(scrollHeight - scrollTop - clientHeight < 1);
        }}
      >
        <ul className="flex flex-col gap-1 p-2">
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </ScrollArea>
      <Button
        variant="outline"
        size="sm"
        disabled={atBottom}
        onClick={() =>
          viewport.current?.scrollTo({ top: viewport.current.scrollHeight, behavior: "smooth" })
        }
      >
        Jump to latest
      </Button>
    </div>
  );
}
