import {
  Badge,
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerSheetBody,
  DrawerSheetSection,
  DrawerSizeControl,
  DrawerTitle,
  Progress,
} from "@robomous/ui-core";
import { BatteryMediumIcon, CrosshairIcon, PauseIcon, XIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/**
 * Peek shows the grip, the header and the size control. A pixel snap point counts the 4rem gap
 * the sheet leaves above itself, so 220px shows 156px of sheet.
 */
const snapPoints = ["220px", 0.56, 1];

const telemetry = [
  ["Speed", "1.4 m/s"],
  ["Payload", "18 kg"],
  ["Uptime", "6 h 12 min"],
  ["Odometer", "12.8 km"],
];

const events = [
  ["09:41:12", "Picked SKU 88-201 at B-12-03"],
  ["09:40:47", "Arrived at aisle B-12"],
  ["09:39:58", "Yielded to amr-03 at crossing C4"],
  ["09:38:30", "Picked SKU 41-077 at A-07-11"],
  ["09:37:02", "Picked SKU 41-019 at A-07-02"],
  ["09:35:44", "Route recalculated: aisle A-09 blocked"],
  ["09:34:10", "Picked SKU 12-550 at A-03-08"],
  ["09:32:51", "Started pick list PL-2291"],
];

/**
 * A bottom sheet over a map: it rises to Peek, and grows to Half and Full by a drag on the grip,
 * a flick, or the size control. Each size shows more; what it cannot show is inert, and the body
 * scrolls only at Full. A flick down from Peek closes it.
 */
export default function BottomSheet() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Show amr-07
      </Button>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        snapPoints={snapPoints}
        // The page behind stays clear at Peek and dims from Half.
        fadeFromIndex={1}
        // One size per flick: a hard flick down from Full lands on Half, not on closed.
        snapToSequentialPoint
      >
        <DrawerContent variant="sheet">
          <DrawerHeader className="flex-row items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <DrawerTitle className="font-mono text-base font-semibold">amr-07</DrawerTitle>
                <Badge variant="success">On mission</Badge>
              </div>
              <DrawerDescription className="truncate">
                Aisle B-12 · <span className="tabular-nums">78%</span> battery
              </DrawerDescription>
            </div>
            <DrawerClose asChild>
              <Button variant="ghost" size="icon-lg" aria-label="Close" className="-mt-1 -mr-1">
                <XIcon />
              </Button>
            </DrawerClose>
          </DrawerHeader>
          <DrawerSizeControl labels={["Peek", "Half", "Full"]} label="Sheet size" />
          <DrawerSheetBody>
            <DrawerSheetSection from={1} aria-label="Mission">
              <div className="flex flex-col gap-2 rounded-xl border p-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-medium">
                    Pick list <span className="font-mono">PL-2291</span>
                  </span>
                  <span className="text-muted-foreground tabular-nums">ETA 4 min</span>
                </div>
                <Progress value={(14 / 22) * 100} aria-label="Mission progress" />
                <p className="text-muted-foreground tabular-nums">
                  14 of 22 picks · to <span className="font-mono">Dock 3</span>
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Button variant="outline" className="h-11 flex-col gap-0.5">
                  <PauseIcon />
                  Pause
                </Button>
                <Button variant="outline" className="h-11 flex-col gap-0.5">
                  <BatteryMediumIcon />
                  Send to dock
                </Button>
                <Button variant="outline" className="h-11 flex-col gap-0.5">
                  <CrosshairIcon />
                  Locate
                </Button>
              </div>
            </DrawerSheetSection>
            <DrawerSheetSection from={2} aria-label="Telemetry and events">
              <dl className="grid grid-cols-2 gap-2">
                {telemetry.map(([term, value]) => (
                  <div
                    key={term}
                    className="flex flex-col gap-0.5 rounded-lg bg-muted/50 px-3 py-2"
                  >
                    <dt className="text-muted-foreground">{term}</dt>
                    <dd className="font-mono text-sm tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
              <h3 className="font-medium">Events</h3>
              <ol className="flex flex-col divide-y rounded-xl border">
                {events.map(([time, text]) => (
                  <li key={time} className="flex gap-3 px-3 py-2">
                    <span className="font-mono text-muted-foreground tabular-nums">{time}</span>
                    <span>{text}</span>
                  </li>
                ))}
              </ol>
            </DrawerSheetSection>
          </DrawerSheetBody>
        </DrawerContent>
      </Drawer>
    </>
  );
}
