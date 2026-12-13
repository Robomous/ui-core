import { AsciiLoader, Button } from "@robomous/ui-core";
import { PlayIcon } from "@robomous/ui-core/icons";
import { useEffect, useRef, useState } from "react";

const STEPS = [0, 12, 38, 74, 100];
const BATCH = [6, 14, 27, 33, 52, 61, 74, 81, 93, 100];

/** A determinate bar. Its leading cell climbs a ramp of partial glyphs, so a new value rolls in. */
export default function Progress() {
  const [value, setValue] = useState(38);
  const [running, setRunning] = useState(false);
  const timers = useRef<number[]>([]);

  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setRunning(false);
  };
  useEffect(() => stop, []);

  const run = () => {
    stop();
    setRunning(true);
    setValue(0);
    let at = 400;
    BATCH.forEach((next, i) => {
      timers.current.push(window.setTimeout(() => setValue(next), at));
      at += 300 + ((i * 271) % 500);
    });
    timers.current.push(window.setTimeout(() => setRunning(false), at));
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <AsciiLoader variant="bar" value={value} className="text-xs">
        Inspection B-0412
      </AsciiLoader>
      <div className="flex flex-wrap items-center gap-2">
        {STEPS.map((step) => (
          <Button
            key={step}
            size="sm"
            variant={value === step ? "secondary" : "outline"}
            aria-pressed={value === step}
            className="tabular-nums"
            onClick={() => {
              stop();
              setValue(step);
            }}
          >
            {step}
          </Button>
        ))}
        <Button size="sm" disabled={running} onClick={run}>
          <PlayIcon data-icon="inline-start" />
          {running ? "Running batch…" : "Run batch"}
        </Button>
      </div>
    </div>
  );
}
