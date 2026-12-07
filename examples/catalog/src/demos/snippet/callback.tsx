import { Snippet } from "@robomous/ui-core";
import { useState } from "react";

/** `onCopy` runs after the clipboard accepted the text. */
export default function Callback() {
  const [count, setCount] = useState(0);

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Snippet className="w-full" text="npm install" onCopy={() => setCount((n) => n + 1)} />
      <p className="text-muted-foreground tabular-nums">Copied {count} times</p>
    </div>
  );
}
