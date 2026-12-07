import { Badge, Button, Progress } from "@robomous/ui-core";
import { CircleCheckIcon } from "@robomous/ui-core/icons";
import { useEffect, useState } from "react";

/** The bar is for the wait; once the work is done, a status takes its place. */
export default function Upload() {
  const [value, setValue] = useState(0);
  const [started, setStarted] = useState(false);
  const done = value >= 100;

  useEffect(() => {
    if (!started || done) return;
    const timer = setTimeout(() => setValue((current) => Math.min(100, current + 8)), 250);
    return () => clearTimeout(timer);
  }, [started, done, value]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <span id="upload-label">Upload</span>
        {done ? (
          <Badge variant="success">
            <CircleCheckIcon data-icon="inline-start" />
            Done
          </Badge>
        ) : (
          <span className="text-muted-foreground tabular-nums">{value}%</span>
        )}
      </div>
      <Progress value={value} aria-labelledby="upload-label" />
      <Button
        size="sm"
        className="self-start"
        disabled={started && !done}
        onClick={() => {
          setValue(0);
          setStarted(true);
        }}
      >
        {done ? "Start again" : started ? "Uploading" : "Start"}
      </Button>
    </div>
  );
}
