import {
  Badge,
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyDragItem,
  EmptyGhost,
  EmptyGhostSlot,
  EmptyHeader,
  EmptyTitle,
  Kbd,
} from "@robomous/ui-core";
import { useState } from "react";

const FLEET = ["AMR-07", "AMR-12", "AGV-03"];
const DOCKS = 6;

/**
 * The silhouette is the content: six docks, each a slot a robot is dragged onto. Pressing a robot
 * sends it to the next free dock, and Backspace takes the last one back.
 */
export default function GhostSlots() {
  const [docks, setDocks] = useState<(string | null)[]>(() => Array(DOCKS).fill(null));
  const free = FLEET.filter((robot) => !docks.includes(robot));
  const taken = docks.filter(Boolean).length;

  const place = (robot: string, at = docks.indexOf(null)) => {
    if (at < 0 || docks.includes(robot) || docks[at]) return;
    setDocks((d) => d.map((r, i) => (i === at ? robot : r)));
  };
  const undo = () => {
    const last = docks.length - 1 - [...docks].reverse().findIndex(Boolean);
    if (last < docks.length) setDocks((d) => d.map((r, i) => (i === last ? null : r)));
  };

  return (
    <Empty
      className="w-full max-w-md items-stretch gap-4 border px-4 py-6"
      shortcuts={{ Backspace: undo }}
    >
      <EmptyHeader className="max-w-none">
        <EmptyTitle>
          {taken ? `${taken} of ${DOCKS} docks taken` : "No robots in zone C"}
        </EmptyTitle>
        <EmptyDescription>
          Drag a free robot onto a dock, or press it to send it to the next free one. <Kbd>⌫</Kbd>{" "}
          takes the last one back.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="max-w-none flex-row flex-wrap justify-center">
        {free.map((robot) => (
          <EmptyDragItem
            key={robot}
            value={robot}
            className="font-mono"
            aria-label={`Assign ${robot} to the next free dock`}
            onClick={() => place(robot)}
          >
            {robot}
          </EmptyDragItem>
        ))}
        {taken ? (
          <Button size="sm" variant="ghost" onClick={() => setDocks(Array(DOCKS).fill(null))}>
            Clear docks
          </Button>
        ) : null}
      </EmptyContent>
      <EmptyGhost shape="tiles" aria-label="Docks in zone C">
        {docks.map((robot, i) => (
          <EmptyGhostSlot key={i} filled={Boolean(robot)} onRecordDrop={(value) => place(value, i)}>
            {robot ? (
              <span className="flex min-w-0 flex-col items-start gap-1">
                <span className="truncate font-mono font-medium">{robot}</span>
                <Badge variant="success">Online</Badge>
              </span>
            ) : (
              <span className="sr-only">free</span>
            )}
            <span className="mt-auto text-[0.625rem] text-muted-foreground tabular-nums">
              Dock {i + 1}
            </span>
          </EmptyGhostSlot>
        ))}
      </EmptyGhost>
    </Empty>
  );
}
