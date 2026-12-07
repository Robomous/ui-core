import { Progress } from "@robomous/ui-core";

/** The track is 4px by default; a `className` height thickens it where the bar is the main thing on screen. */
export default function Thickness() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Progress value={64} aria-label="Default thickness" />
      <Progress value={64} className="h-2" aria-label="Medium thickness" />
      <Progress value={64} className="h-3" aria-label="Large thickness" />
    </div>
  );
}
