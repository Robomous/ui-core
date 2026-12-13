import { Badge, Button, Progress } from "@robomous/ui-core";
import { CircleCheckIcon } from "@robomous/ui-core/icons";
import { useEffect, useRef, useState } from "react";

const STAGES = ["Upload", "Scan", "Index"];
const STEPS = [8, 19, 23, 41, 57, 58, 74, 88, 96, 100];
/** Six values in 250ms, the way a sync reports when it catches up after a stall. */
const BURST = [6, 11, 19, 24, 33, 41];

/**
 * Driven by state: the bar starts indeterminate, then follows each value on a spring that keeps
 * up when several arrive at once. Stage changes are announced, once each, and so is completion;
 * a status beside the actions says it in words too.
 */
export default function Upload() {
  const [value, setValue] = useState<number | null>(0);
  const [running, setRunning] = useState(false);
  const timers = useRef<number[]>([]);
  const done = value !== null && value >= 100;

  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => stop, []);

  const start = () => {
    stop();
    setRunning(true);
    setValue(null);
    let at = 900;
    for (const step of STEPS) {
      timers.current.push(window.setTimeout(() => setValue(step), at));
      at += 450;
    }
    timers.current.push(window.setTimeout(() => setRunning(false), at));
  };

  const burst = () => {
    stop();
    const from = value ?? 0;
    BURST.forEach((step, i) => {
      timers.current.push(window.setTimeout(() => setValue(Math.min(100, from + step)), i * 50));
    });
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Progress label="Dataset upload" value={value} stages={STAGES} announce />
      <div className="flex items-center gap-2">
        <Button size="sm" disabled={running} onClick={start}>
          {done ? "Start again" : running ? "Uploading" : "Start"}
        </Button>
        <Button size="sm" variant="outline" disabled={running || done} onClick={burst}>
          Burst of updates
        </Button>
        {done ? (
          <Badge variant="success" className="ml-auto">
            <CircleCheckIcon data-icon="inline-start" />
            Done
          </Badge>
        ) : null}
      </div>
    </div>
  );
}
