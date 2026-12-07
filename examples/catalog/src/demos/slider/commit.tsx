import { Label, Slider } from "@robomous/ui-core";
import { useState } from "react";

/** `onValueChange` fires on every step of a drag; `onValueCommit` fires once, on release, for work that is costly. */
export default function Commit() {
  const [draft, setDraft] = useState([70]);
  const [committed, setCommitted] = useState(70);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label id="slider-commit-label">Threshold</Label>
        <span className="font-medium tabular-nums">{draft[0]}%</span>
      </div>
      <Slider
        aria-labelledby="slider-commit-label"
        value={draft}
        onValueChange={setDraft}
        onValueCommit={([value]) => setCommitted(value)}
        step={5}
      />
      <p className="text-muted-foreground tabular-nums">Committed on release: {committed}%</p>
    </div>
  );
}
